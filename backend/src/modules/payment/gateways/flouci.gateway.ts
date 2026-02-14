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
 * Flouci Gateway Implementation
 * Tunisian Mobile Money Payment Gateway
 * Supports: Wallet-to-wallet transactions, Orange Money, Tunisie Télécom
 * 
 * API Documentation: https://developer.flouci.tn/docs
 */
@Injectable()
export class FlouciGateway implements PaymentGateway {
  name = 'Flouci';
  private readonly logger = new Logger(FlouciGateway.name);
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly appId: string;
  private readonly timeout = 30000;

  constructor(private configService: ConfigService) {
    this.apiUrl = this.configService.get<string>('FLOUCI_API_URL') || 'https://api.flouci.tn/v1';
    this.apiKey = this.configService.get<string>('FLOUCI_API_KEY') || '';
    this.apiSecret = this.configService.get<string>('FLOUCI_API_SECRET') || '';
    this.appId = this.configService.get<string>('FLOUCI_APP_ID') || '';

    if (!this.apiKey || !this.apiSecret) {
      this.logger.warn('Flouci credentials not configured - gateway will be disabled');
    }
  }

  /**
   * Initialize payment on Flouci
   * Creates a wallet-to-wallet transaction request
   */
  async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      this.logger.debug(`Initializing Flouci payment for order ${request.orderId}`);

      // Get sender's Flouci wallet from vault (in real implementation)
      // For now, we'll create a payment request that requires the user's wallet number

      const payload = {
        appId: this.appId,
        amount: request.amount,
        currency: 'TND',
        orderId: request.orderId,
        description: request.description,
        returnUrl: request.returnUrl,
        notificationUrl: request.webhookUrl,
        metadata: {
          userId: request.userId,
          ...request.metadata,
        },
      };

      // Generate signature
      const signature = this.generateSignature(payload);

      this.logger.debug(`Calling Flouci API: ${this.apiUrl}/transaction/create`);

      const response = await axios.post(
        `${this.apiUrl}/transaction/create`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiKey}`,
            'X-Signature': signature,
          },
          timeout: this.timeout,
        },
      );

      if (response.data.success || response.data.status === 'PENDING') {
        this.logger.debug(`Flouci payment initialized: ${response.data.transactionId}`);

        return {
          transactionId: response.data.transactionId,
          status: 'pending',
          redirectUrl: response.data.paymentUrl || undefined,
          metadata: {
            flouciTransactionId: response.data.transactionId,
            expiresAt: response.data.expiresAt,
          },
        };
      } else {
        this.logger.error(`Flouci error: ${response.data.message}`);
        return {
          transactionId: '',
          status: 'failed',
          message: response.data.message || 'Payment initialization failed',
        };
      }
    } catch (error) {
      this.logger.error(`Flouci initialization error: ${error.message}`);
      throw new Error(`Flouci payment initialization failed: ${error.message}`);
    }
  }

  /**
   * Check payment status on Flouci
   */
  async getPaymentStatus(transactionId: string): Promise<PaymentStatusResponse> {
    try {
      this.logger.debug(`Checking Flouci payment status: ${transactionId}`);

      const timestamp = Date.now().toString();
      const signature = this.generateSignature({
        transactionId,
        timestamp,
      });

      const response = await axios.get(
        `${this.apiUrl}/transaction/status/${transactionId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'X-Signature': signature,
            'X-Timestamp': timestamp,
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
        'CANCELED': 'failed',
      };

      return {
        transactionId: transactionId,
        status: statusMap[response.data.status] || 'pending',
        amount: response.data.amount,
        currency: 'TND',
        timestamp: response.data.timestamp || Date.now(),
      };
    } catch (error) {
      this.logger.error(`Failed to get Flouci status: ${error.message}`);
      throw new Error(`Failed to check payment status: ${error.message}`);
    }
  }

  /**
   * Refund payment on Flouci
   * Initiates a reverse transaction
   */
  async refundPayment(request: RefundRequest): Promise<RefundResponse> {
    try {
      this.logger.debug(`Refunding Flouci payment: ${request.transactionId}`);

      const payload = {
        originalTransactionId: request.transactionId,
        amount: request.amount,
        reason: request.reason,
        appId: this.appId,
      };

      const signature = this.generateSignature(payload);

      const response = await axios.post(
        `${this.apiUrl}/transaction/refund`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'X-Signature': signature,
          },
          timeout: this.timeout,
        },
      );

      return {
        refundId: response.data.refundId,
        transactionId: request.transactionId,
        status: response.data.success ? 'completed' : 'pending',
        amount: response.data.amount || request.amount || 0,
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.error(`Flouci refund failed: ${error.message}`);
      throw new Error(`Refund failed: ${error.message}`);
    }
  }

  /**
   * Verify webhook signature from Flouci
   * Flouci uses HMAC-SHA256 with timestamp validation
   */
  verifyWebhookSignature(payload: any, signature: string): boolean {
    try {
      // Verify timestamp is recent (prevent replay attacks)
      const webhookTimestamp = payload.timestamp || payload.createdAt;
      const currentTime = Date.now();
      const timeDifference = currentTime - parseInt(webhookTimestamp);

      if (timeDifference > 300000) {
        // 5 minutes max age
        this.logger.warn('Webhook timestamp too old - possible replay attack');
        return false;
      }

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
   * Parse Flouci webhook payload
   */
  parseWebhookPayload(payload: any): WebhookPayload {
    const statusMap = {
      'COMPLETED': 'completed',
      'PENDING': 'pending',
      'FAILED': 'failed',
      'REFUNDED': 'refunded',
      'CANCELED': 'failed',
    };

    return {
      transactionId: payload.transactionId,
      orderId: payload.orderId,
      status: statusMap[payload.status] || 'pending',
      amount: payload.amount,
      timestamp: payload.timestamp ? parseInt(payload.timestamp) : Date.now(),
      signature: payload.signature,
      rawPayload: payload,
    };
  }

  /**
   * Generate HMAC-SHA256 signature for Flouci requests
   * Signature = HMAC-SHA256(JSON.stringify(payload), API_SECRET)
   */
  private generateSignature(payload: any): string {
    // Sort keys alphabetically for consistent signing
    const sortedPayload = Object.keys(payload)
      .sort()
      .reduce((result, key) => {
        if (payload[key] !== undefined && payload[key] !== null) {
          result[key] = payload[key];
        }
        return result;
      }, {});

    const message = JSON.stringify(sortedPayload);
    const signature = crypto.createHmac('sha256', this.apiSecret).update(message).digest('hex');

    return signature;
  }
}
