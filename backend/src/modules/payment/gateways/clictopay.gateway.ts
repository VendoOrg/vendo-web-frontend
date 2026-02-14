import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import axios from 'axios';
import {
  PaymentGateway,
  PaymentRequest,
  PaymentResponse,
  PaymentStatusResponse,
  RefundRequest,
  RefundResponse,
  WebhookPayload,
} from '../interfaces/payment-gateway.interface';

/**
 * Clictopay Gateway Implementation
 * SMT (Société Marocaine de Télésérvices) Payment Gateway
 * Supports: Visa, MasterCard, and other card payments
 * 
 * API Documentation: https://www.clictopay.com/docs
 */
@Injectable()
export class ClictopayGateway implements PaymentGateway {
  name = 'Clictopay';
  private readonly logger = new Logger(ClictopayGateway.name);
  private readonly apiUrl: string;
  private readonly merchantId: string;
  private readonly merchantKey: string;
  private readonly apiKey: string;
  private readonly timeout = 30000;

  constructor(private configService: ConfigService) {
    this.apiUrl = this.configService.get<string>('CLICTOPAY_API_URL') || 'https://api.clictopay.com/v1';
    this.merchantId = this.configService.get<string>('CLICTOPAY_MERCHANT_ID') || '';
    this.merchantKey = this.configService.get<string>('CLICTOPAY_MERCHANT_KEY') || '';
    this.apiKey = this.configService.get<string>('CLICTOPAY_API_KEY') || '';

    if (!this.merchantId || !this.merchantKey) {
      this.logger.warn('Clictopay credentials not configured - gateway will be disabled');
    }
  }

  /**
   * Initialize payment on Clictopay
   * Returns payment page URL or token for redirection
   */
  async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      this.logger.debug(`Initializing Clictopay payment for order ${request.orderId}`);

      const payload = {
        merchantId: this.merchantId,
        orderId: request.orderId,
        amount: Math.round(request.amount * 1000), // Convert to cents
        currency: '788', // TND currency code
        description: request.description,
        firstName: 'Customer', // Should come from user data
        lastName: request.userId,
        email: '', // Should come from vault
        phone: '', // Should come from vault
        successUrl: `${request.returnUrl}?status=success`,
        failureUrl: `${request.returnUrl}?status=failure`,
        cancelUrl: `${request.returnUrl}?status=cancel`,
        notificationUrl: request.webhookUrl,
        ipnUrl: request.webhookUrl,
      };

      // Generate signature
      const signature = this.generateSignature(payload);
      payload['signature'] = signature;

      this.logger.debug(`Calling Clictopay API: ${this.apiUrl}/payment/create`);

      const response = await axios.post(
        `${this.apiUrl}/payment/create`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
          },
          timeout: this.timeout,
        },
      );

      if (response.data.status === 'success' || response.data.status === 'SUCCESS') {
        this.logger.debug(`Clictopay payment initialized: ${response.data.token}`);

        return {
          transactionId: response.data.token || response.data.id,
          status: 'pending',
          redirectUrl: `${this.apiUrl}/payment/redirect?token=${response.data.token}`,
          metadata: {
            clictopayToken: response.data.token,
            clictopayId: response.data.id,
          },
        };
      } else {
        this.logger.error(`Clictopay error: ${response.data.message}`);
        return {
          transactionId: '',
          status: 'failed',
          message: response.data.message || 'Payment initialization failed',
        };
      }
    } catch (error) {
      this.logger.error(`Clictopay initialization error: ${error.message}`);
      throw new Error(`Clictopay payment initialization failed: ${error.message}`);
    }
  }

  /**
   * Check payment status on Clictopay
   */
  async getPaymentStatus(transactionId: string): Promise<PaymentStatusResponse> {
    try {
      this.logger.debug(`Checking Clictopay payment status: ${transactionId}`);

      const response = await axios.get(
        `${this.apiUrl}/payment/status/${transactionId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
          timeout: this.timeout,
        },
      );

      const statusMap = {
        'COMPLETED': 'completed',
        'PENDING': 'pending',
        'AUTHORIZED': 'authorized',
        'FAILED': 'failed',
        'REFUNDED': 'refunded',
      };

      return {
        transactionId: transactionId,
        status: statusMap[response.data.status] || 'pending',
        amount: response.data.amount / 1000, // Convert from cents
        currency: 'TND',
        timestamp: response.data.timestamp || Date.now(),
      };
    } catch (error) {
      this.logger.error(`Failed to get Clictopay status: ${error.message}`);
      throw new Error(`Failed to check payment status: ${error.message}`);
    }
  }

  /**
   * Refund payment on Clictopay
   */
  async refundPayment(request: RefundRequest): Promise<RefundResponse> {
    try {
      this.logger.debug(`Refunding Clictopay payment: ${request.transactionId}`);

      const payload = {
        transactionId: request.transactionId,
        amount: request.amount ? Math.round(request.amount * 1000) : undefined,
        reason: request.reason,
        merchantId: this.merchantId,
      };

      const signature = this.generateSignature(payload);
      payload['signature'] = signature;

      const response = await axios.post(
        `${this.apiUrl}/payment/refund`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
          timeout: this.timeout,
        },
      );

      return {
        refundId: response.data.refundId,
        transactionId: request.transactionId,
        status: response.data.status === 'SUCCESS' ? 'completed' : 'pending',
        amount: response.data.amount / 1000,
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.error(`Clictopay refund failed: ${error.message}`);
      throw new Error(`Refund failed: ${error.message}`);
    }
  }

  /**
   * Verify webhook signature from Clictopay
   * Clictopay uses HMAC-SHA256 signature verification
   */
  verifyWebhookSignature(payload: any, signature: string): boolean {
    try {
      const expectedSignature = this.generateSignature(payload);
      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(signature),
      );
    } catch (error) {
      this.logger.error(`Signature verification failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Parse Clictopay webhook payload
   */
  parseWebhookPayload(payload: any): WebhookPayload {
    const statusMap = {
      'COMPLETED': 'completed',
      'PENDING': 'pending',
      'FAILED': 'failed',
      'REFUNDED': 'refunded',
    };

    return {
      transactionId: payload.transactionId || payload.token,
      orderId: payload.orderId || payload.merchantReference,
      status: statusMap[payload.status] || 'pending',
      amount: payload.amount ? payload.amount / 1000 : 0,
      timestamp: payload.timestamp ? parseInt(payload.timestamp) : Date.now(),
      signature: payload.signature,
      rawPayload: payload,
    };
  }

  /**
   * Generate HMAC-SHA256 signature for Clictopay requests
   */
  private generateSignature(payload: any): string {
    // Create a canonical string from payload (specific order matters for Clictopay)
    const signatureFields = [
      this.merchantId,
      payload.orderId,
      payload.amount,
      this.merchantKey,
    ].filter((v) => v !== undefined);

    const message = signatureFields.join('|');
    const signature = crypto.createHmac('sha256', this.merchantKey).update(message).digest('hex');

    return signature;
  }
}
