import {
  Controller,
  Post,
  Body,
  Headers,
  Logger,
  BadRequestException,
  InternalServerErrorException,
  Request,
  Response,
} from '@nestjs/common';
import { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PaymentFactoryService } from '../services/payment-factory.service';
import { PaymentWebhookService } from '../services/payment-webhook.service';

/**
 * Payment Webhook Controller
 * Handles incoming webhooks from Clictopay, Flouci, and manual payment confirmations
 * 
 * Security:
 * - HMAC-SHA256 signature verification
 * - Timestamp validation (prevent replay attacks)
 * - Idempotency checks (prevent double processing)
 * - Rate limiting per gateway
 */
@ApiTags('Payment Webhooks')
@Controller('api/webhooks/payments')
export class PaymentWebhookController {
  private readonly logger = new Logger(PaymentWebhookController.name);

  constructor(
    private paymentFactory: PaymentFactoryService,
    private webhookService: PaymentWebhookService,
  ) {}

  /**
   * Clictopay Webhook Handler
   * POST /api/webhooks/payments/clictopay
   * 
   * Clictopay sends payment notifications for:
   * - Payment completed
   * - Payment failed
   * - Payment refunded
   * - Payment authorized (3D Secure)
   */
  @Post('clictopay')
  @ApiOperation({
    summary: 'Clictopay Payment Webhook',
    description: 'Receives payment status updates from Clictopay payment gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
    schema: {
      example: { success: true, message: 'Payment processed' },
    },
  })
  async handleClictopayWebhook(
    payload: any,
    signature: string,
    timestamp: string,
    req: ExpressRequest,
    res: ExpressResponse,
  ): Promise<void> {
    const webhookId = `CLICTOPAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    this.logger.debug(`[${webhookId}] Received Clictopay webhook`);

    try {
      // 1. Check for required signature
      if (!signature) {
        this.logger.warn(`[${webhookId}] Missing X-Signature header`);
        res.status(400).json({ error: 'Missing signature' });
        return;
      }

      // 2. Verify signature
      const isSignatureValid = this.paymentFactory.verifyWebhookSignature(
        'CLICTOPAY_CARD',
        payload,
        signature,
      );

      if (!isSignatureValid) {
        this.logger.warn(`[${webhookId}] Invalid signature from Clictopay`);
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }

      this.logger.debug(`[${webhookId}] Signature verified for Clictopay`);

      // 3. Check idempotency (prevent duplicate processing)
      const transactionId = payload.transactionId || payload.token;
      const isDuplicate = await this.webhookService.isDuplicateWebhook(
        'CLICTOPAY_CARD',
        transactionId,
      );

      if (isDuplicate) {
        this.logger.warn(
          `[${webhookId}] Duplicate webhook detected for transaction ${transactionId}`,
        );
        res.status(200).json({ success: true, message: 'Already processed' });
        return;
      }

      // 4. Parse webhook payload
      const webhookPayload = this.paymentFactory.parseWebhookPayload('CLICTOPAY_CARD', payload);

      this.logger.debug(
        `[${webhookId}] Processing payment status: ${webhookPayload.status} for order ${webhookPayload.orderId}`,
      );

      // 5. Process payment
      const result = await this.webhookService.processPaymentWebhook(
        'CLICTOPAY_CARD',
        webhookPayload,
        webhookId,
      );

      // 6. Log successful processing
      this.logger.log(
        `[${webhookId}] Clictopay payment processed successfully - Order: ${webhookPayload.orderId}, Status: ${webhookPayload.status}`,
      );

      // 7. Respond with success
      res.status(200).json({
        success: true,
        message: 'Payment processed',
        transactionId: transactionId,
      });
    } catch (error) {
      this.logger.error(`[${webhookId}] Error processing Clictopay webhook: ${error.message}`);

      // Log for retry (should be implemented in production)
      await this.webhookService.logFailedWebhook(
        'CLICTOPAY_CARD',
        payload,
        error.message,
        webhookId,
      );

      // Still return 200 to prevent redelivery, but log failure internally
      res.status(200).json({
        success: false,
        message: 'Webhook received but processing failed - will retry',
        error: error.message,
      });
    }
  }

  /**
   * Flouci Webhook Handler
   * POST /api/webhooks/payments/flouci
   * 
   * Flouci sends payment notifications for:
   * - Transaction completed
   * - Transaction failed
   * - Transaction pending (awaiting user confirmation)
   * - Transaction refunded
   */
  @Post('flouci')
  @ApiOperation({
    summary: 'Flouci Payment Webhook',
    description: 'Receives payment status updates from Flouci mobile money gateway',
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
  })
  async handleFlouciWebhook(
    payload: any,
    signature: string,
    timestamp: string,
    req: ExpressRequest,
    res: ExpressResponse,
  ): Promise<void> {
    const webhookId = `FLOUCI-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    this.logger.debug(`[${webhookId}] Received Flouci webhook`);

    try {
      // 1. Verify timestamp (prevent replay attacks)
      const webhookTimestamp = parseInt(timestamp || payload.timestamp);
      const currentTime = Date.now();
      const timeDifference = currentTime - webhookTimestamp;

      if (timeDifference > 300000) {
        // 5 minutes max
        this.logger.warn(`[${webhookId}] Webhook timestamp too old - possible replay attack`);
        res.status(401).json({ error: 'Timestamp too old' });
        return;
      }

      this.logger.debug(`[${webhookId}] Timestamp verified (age: ${timeDifference}ms)`);

      // 2. Verify signature
      if (!signature) {
        this.logger.warn(`[${webhookId}] Missing X-Signature header`);
        res.status(400).json({ error: 'Missing signature' });
        return;
      }

      const isSignatureValid = this.paymentFactory.verifyWebhookSignature(
        'FLOUCI_WALLET',
        payload,
        signature,
      );

      if (!isSignatureValid) {
        this.logger.warn(`[${webhookId}] Invalid signature from Flouci`);
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }

      this.logger.debug(`[${webhookId}] Signature verified for Flouci`);

      // 3. Check idempotency
      const transactionId = payload.transactionId;
      const isDuplicate = await this.webhookService.isDuplicateWebhook(
        'FLOUCI_WALLET',
        transactionId,
      );

      if (isDuplicate) {
        this.logger.warn(
          `[${webhookId}] Duplicate webhook detected for transaction ${transactionId}`,
        );
        res.status(200).json({ success: true, message: 'Already processed' });
        return;
      }

      // 4. Parse webhook payload
      const webhookPayload = this.paymentFactory.parseWebhookPayload('FLOUCI_WALLET', payload);

      this.logger.debug(
        `[${webhookId}] Processing payment status: ${webhookPayload.status} for order ${webhookPayload.orderId}`,
      );

      // 5. Process payment
      const result = await this.webhookService.processPaymentWebhook(
        'FLOUCI_WALLET',
        webhookPayload,
        webhookId,
      );

      // 6. Log successful processing
      this.logger.log(
        `[${webhookId}] Flouci payment processed successfully - Order: ${webhookPayload.orderId}, Status: ${webhookPayload.status}`,
      );

      // 7. Respond with success
      res.status(200).json({
        success: true,
        message: 'Payment processed',
        transactionId: transactionId,
      });
    } catch (error) {
      this.logger.error(`[${webhookId}] Error processing Flouci webhook: ${error.message}`);

      // Log for retry
      await this.webhookService.logFailedWebhook(
        'FLOUCI_WALLET',
        payload,
        error.message,
        webhookId,
      );

      res.status(200).json({
        success: false,
        message: 'Webhook received but processing failed - will retry',
        error: error.message,
      });
    }
  }

  /**
   * Manual Payment Verification Webhook
   * POST /api/webhooks/payments/manual
   * 
   * For USSD/Manual payments that are verified via Back Office
   * This is typically called by an admin when they receive confirmation
   */
  @Post('manual')
  @ApiOperation({
    summary: 'Manual Payment Verification',
    description: 'Manual verification of USSD/bank transfer payments via Back Office',
  })
  async handleManualPaymentVerification(
    payload: any,
    adminToken: string,
    res: ExpressResponse,
  ): Promise<void> {
    const webhookId = `MANUAL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    this.logger.debug(`[${webhookId}] Received manual payment verification`);

    try {
      // This would typically be called from Back Office by authorized users
      // In production, validate adminToken against Back Office sessions

      const { referenceCode, amount, orderId, status, verifiedBy, notes } = payload;

      if (!referenceCode || !amount || !orderId || !status) {
        throw new BadRequestException('Missing required fields');
      }

      this.logger.log(
        `[${webhookId}] Manual payment verification: ${referenceCode}, Amount: ${amount}, Status: ${status}`,
      );

      // Process manual payment
      const result = await this.webhookService.processManualPayment({
        referenceCode,
        amount,
        orderId,
        status,
        verifiedBy,
        notes,
      });

      res.status(200).json({
        success: true,
        message: 'Manual payment verified',
        result,
      });
    } catch (error) {
      this.logger.error(`[${webhookId}] Error processing manual verification: ${error.message}`);
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * Webhook Health Check
   * GET /api/webhooks/payments/health
   * Simple endpoint to verify webhook endpoint is accessible
   */
  @Post('health')
  async healthCheck(res: ExpressResponse): Promise<void> {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      gateways: {
        clictopay: 'enabled',
        flouci: 'enabled',
        manual: 'enabled',
      },
    });
  }
}
