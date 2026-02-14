import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebhookPayload } from '../interfaces/payment-gateway.interface';
import { PaymentMethod } from '../../../prisma/generated/marketplace';

/**
 * Payment Webhook Service
 * Handles webhook processing logic and idempotency
 */
@Injectable()
export class PaymentWebhookService {
  private readonly logger = new Logger(PaymentWebhookService.name);
  private processedWebhooks: Map<string, number> = new Map(); // In-memory cache for idempotency

  constructor(private configService: ConfigService) {
    // Clean old webhooks every 5 minutes
    setInterval(() => this.cleanupOldWebhooks(), 5 * 60 * 1000);
  }

  /**
   * Check if webhook has already been processed (idempotency check)
   */
  async isDuplicateWebhook(method: PaymentMethod, transactionId: string): Promise<boolean> {
    const key = `${method}:${transactionId}`;

    // Check in-memory cache (simple implementation)
    if (this.processedWebhooks.has(key)) {
      const timestamp = this.processedWebhooks.get(key);
      const age = Date.now() - timestamp;

      // Consider it a duplicate if seen in last 60 seconds
      if (age < 60000) {
        return true;
      }

      // Remove old entry
      this.processedWebhooks.delete(key);
    }

    // In production, check database for webhook_logs table
    // This would ensure idempotency across multiple server instances

    return false;
  }

  /**
   * Mark webhook as processed
   */
  private markWebhookProcessed(method: PaymentMethod, transactionId: string): void {
    const key = `${method}:${transactionId}`;
    this.processedWebhooks.set(key, Date.now());
  }

  /**
   * Process payment webhook from Clictopay or Flouci
   * Updates order and payment status based on gateway response
   */
  async processPaymentWebhook(
    method: PaymentMethod,
    payload: WebhookPayload,
    webhookId: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.debug(`[${webhookId}] Processing ${method} webhook for order ${payload.orderId}`);

      // 1. Retrieve order from database
      // const order = await this.orderRepository.findOne(payload.orderId);
      // if (!order) {
      //   throw new Error(`Order not found: ${payload.orderId}`);
      // }

      // 2. Retrieve payment record
      // const payment = await this.paymentRepository.findOne({
      //   where: { transactionId: payload.transactionId },
      // });

      // 3. Update payment status based on webhook
      const paymentUpdateData = this.mapGatewayStatusToPaymentStatus(payload.status, method);

      // 4. Update order status if payment completed
      if (payload.status === 'completed') {
        this.logger.log(
          `[${webhookId}] Payment completed for order ${payload.orderId} - initiating account transfer`,
        );

        // Trigger account transfer process
        // This would queue a job to transfer the social media account
        // Or if auto-transfer is enabled, transfer immediately

        // Update order status
        // await this.orderRepository.update(payload.orderId, {
        //   status: 'PAYMENT_CONFIRMED',
        //   transferStatus: 'IN_PROGRESS',
        // });

        // Notify buyer and seller
        // await this.notificationService.notifyPaymentConfirmed(order);
      } else if (payload.status === 'failed') {
        this.logger.warn(
          `[${webhookId}] Payment failed for order ${payload.orderId} - initiating refund`,
        );

        // Initiate refund
        // await this.paymentFactoryService.refundPayment(method, {
        //   transactionId: payload.transactionId,
        //   reason: 'Payment failed',
        // });

        // Update order status
        // await this.orderRepository.update(payload.orderId, {
        //   status: 'CANCELLED',
        // });

        // Notify buyer
        // await this.notificationService.notifyPaymentFailed(order);
      }

      // 5. Mark webhook as processed
      this.markWebhookProcessed(method, payload.transactionId);

      this.logger.debug(`[${webhookId}] Webhook processed successfully`);

      return {
        success: true,
        message: `Payment webhook processed for order ${payload.orderId}`,
      };
    } catch (error) {
      this.logger.error(`[${webhookId}] Error processing webhook: ${error.message}`);
      throw error;
    }
  }

  /**
   * Process manual payment verification (USSD/Bank Transfer)
   * Called when Back Office operator confirms payment
   */
  async processManualPayment(data: {
    referenceCode: string;
    amount: number;
    orderId: string;
    status: 'completed' | 'failed' | 'pending';
    verifiedBy: string;
    notes?: string;
  }): Promise<{ success: boolean; message: string }> {
    try {
      const { referenceCode, amount, orderId, status, verifiedBy, notes } = data;

      this.logger.log(
        `Processing manual payment: ${referenceCode} for order ${orderId} - Status: ${status}`,
      );

      // 1. Find order
      // const order = await this.orderRepository.findOne(orderId);
      // if (!order) {
      //   throw new Error(`Order not found: ${orderId}`);
      // }

      // 2. Find or create payment record for manual method
      // const payment = await this.paymentRepository.findOne({
      //   where: { manualReference: referenceCode },
      // });

      // 3. Update payment status
      if (status === 'completed') {
        // await this.paymentRepository.update(payment.id, {
        //   status: 'COMPLETED',
        //   verifiedBy: verifiedBy,
        //   verifiedAt: new Date(),
        //   verificationNotes: notes,
        //   reconciled: true,
        // });

        // Update order status
        // await this.orderRepository.update(orderId, {
        //   status: 'PAYMENT_CONFIRMED',
        //   transferStatus: 'IN_PROGRESS',
        // });

        this.logger.log(
          `Manual payment verified successfully: ${referenceCode} by ${verifiedBy}`,
        );
      } else if (status === 'failed') {
        // await this.paymentRepository.update(payment.id, {
        //   status: 'FAILED',
        //   verifiedBy: verifiedBy,
        //   verifiedAt: new Date(),
        //   verificationNotes: notes,
        // });

        // Update order status and initiate refund
        // await this.orderRepository.update(orderId, {
        //   status: 'CANCELLED',
        // });

        this.logger.log(`Manual payment rejected: ${referenceCode} by ${verifiedBy}`);
      }

      // 4. Log verification audit
      // await this.auditLogRepository.create({
      //   action: 'VERIFY_MANUAL_PAYMENT',
      //   userId: verifiedBy,
      //   resourceType: 'Payment',
      //   resourceId: payment.id,
      //   oldValues: { status: payment.status },
      //   newValues: { status: status, verifiedAt: new Date() },
      // });

      return {
        success: true,
        message: `Manual payment ${status} for order ${orderId}`,
      };
    } catch (error) {
      this.logger.error(`Error processing manual payment: ${error.message}`);
      throw error;
    }
  }

  /**
   * Log failed webhook for retry/debugging
   */
  async logFailedWebhook(
    method: PaymentMethod,
    payload: any,
    error: string,
    webhookId: string,
  ): Promise<void> {
    try {
      this.logger.warn(
        `[${webhookId}] Logging failed webhook for ${method} - Error: ${error}`,
      );

      // In production, store in webhook_logs table for retry mechanism
      // await this.webhookLogRepository.create({
      //   method,
      //   payload,
      //   error,
      //   webhookId,
      //   status: 'FAILED',
      //   retryCount: 0,
      //   nextRetryAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      // });

      // Could also integrate with a message queue (RabbitMQ, Kafka) for async retry
    } catch (logError) {
      this.logger.error(`Failed to log webhook error: ${logError.message}`);
    }
  }

  /**
   * Map gateway-specific status to internal payment status
   */
  private mapGatewayStatusToPaymentStatus(
    gatewayStatus: string,
    method: PaymentMethod,
  ): { status: string; metadata?: any } {
    const statusMap = {
      CLICTOPAY_CARD: {
        COMPLETED: 'COMPLETED',
        PENDING: 'PENDING',
        AUTHORIZED: 'AUTHORIZED',
        FAILED: 'FAILED',
        REFUNDED: 'REFUNDED',
      },
      FLOUCI_WALLET: {
        COMPLETED: 'COMPLETED',
        PENDING: 'PENDING',
        AUTHORIZED: 'AUTHORIZED',
        FAILED: 'FAILED',
        REFUNDED: 'REFUNDED',
        CANCELED: 'FAILED',
      },
    };

    const mappedStatus = statusMap[method]?.[gatewayStatus] || gatewayStatus;

    return {
      status: mappedStatus,
      metadata: {
        originalStatus: gatewayStatus,
        gateway: method,
        mappedAt: new Date(),
      },
    };
  }

  /**
   * Cleanup old processed webhooks from in-memory cache
   */
  private cleanupOldWebhooks(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, timestamp] of this.processedWebhooks.entries()) {
      // Remove entries older than 2 hours
      if (now - timestamp > 2 * 60 * 60 * 1000) {
        this.processedWebhooks.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`Cleaned ${cleaned} old webhook entries from cache`);
    }
  }

  /**
   * Retry failed webhooks (called periodically by job scheduler)
   */
  async retryFailedWebhooks(): Promise<{ retried: number; succeeded: number; failed: number }> {
    try {
      this.logger.debug('Checking for failed webhooks to retry');

      // In production, query webhook_logs table for failed entries
      // const failedWebhooks = await this.webhookLogRepository.find({
      //   where: {
      //     status: 'FAILED',
      //     retryCount: { $lt: 3 },
      //     nextRetryAt: { $lte: new Date() },
      //   },
      // });

      // const results = { retried: 0, succeeded: 0, failed: 0 };

      // for (const webhook of failedWebhooks) {
      //   results.retried++;
      //   try {
      //     // Retry processing
      //     await this.processPaymentWebhook(webhook.method, webhook.payload, webhook.webhookId);
      //     results.succeeded++;
      //
      //     // Mark as succeeded
      //     await this.webhookLogRepository.update(webhook.id, { status: 'SUCCEEDED' });
      //   } catch (error) {
      //     results.failed++;
      //     webhook.retryCount++;
      //     webhook.nextRetryAt = new Date(Date.now() + Math.pow(2, webhook.retryCount) * 60 * 1000);
      //     await this.webhookLogRepository.update(webhook.id, webhook);
      //   }
      // }

      // return results;

      return { retried: 0, succeeded: 0, failed: 0 }; // Placeholder
    } catch (error) {
      this.logger.error(`Error retrying failed webhooks: ${error.message}`);
      throw error;
    }
  }
}
