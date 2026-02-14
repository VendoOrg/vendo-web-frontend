import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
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
 * Manual Payment Gateway
 * Handles USSD (Unstructured Supplementary Service Data) and manual bank transfers
 * 
 * For Tunisian market:
 * - USSD: *111# or *140# (Orange Money, Tunisie Télécom)
 * - D17: USSD payment confirmation code
 * - Manual: Bank transfer with reference-based verification
 * - Back Office verification required
 */
@Injectable()
export class ManualPaymentGateway implements PaymentGateway {
  name = 'Manual/USSD';
  private readonly logger = new Logger(ManualPaymentGateway.name);

  constructor(private configService: ConfigService) {}

  /**
   * Initialize manual payment
   * Generates USSD code or bank transfer reference
   */
  async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      this.logger.debug(`Initializing manual payment for order ${request.orderId}`);

      // Generate unique reference code
      const referenceCode = this.generateReferenceCode(request.orderId);

      // Generate USSD code for Orange Money/Tunisie Télécom
      // Format: *140*Amount*MerchantCode*Reference#
      const ussdCode = `*140*${Math.round(request.amount)}*VENDO*${referenceCode}#`;

      // For bank transfers, generate IBAN reference
      const ibanReference = `VENDO-${request.orderId}-${referenceCode.slice(-6)}`;

      return {
        transactionId: referenceCode,
        status: 'pending',
        message: `Please dial: ${ussdCode}`,
        metadata: {
          referenceCode,
          ussdCode,
          ibanReference,
          orderId: request.orderId,
          amount: request.amount,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
          instructions: {
            ussd: `Dial ${ussdCode} from your phone`,
            bank: `Use reference: ${ibanReference} for bank transfer`,
            manualCode: referenceCode,
          },
        },
      };
    } catch (error) {
      this.logger.error(`Manual payment initialization failed: ${error.message}`);
      throw new Error(`Manual payment initialization failed: ${error.message}`);
    }
  }

  /**
   * Check payment status
   * For manual payments, status must be verified via Back Office
   */
  async getPaymentStatus(transactionId: string): Promise<PaymentStatusResponse> {
    try {
      this.logger.debug(`Checking manual payment status: ${transactionId}`);

      // In production, check against database for manual verification
      // For now, return pending status
      return {
        transactionId,
        status: 'pending',
        amount: 0, // Should be retrieved from database
        currency: 'TND',
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.error(`Failed to check payment status: ${error.message}`);
      throw new Error(`Failed to check payment status: ${error.message}`);
    }
  }

  /**
   * Refund manual payment
   * Must be processed manually by Back Office
   */
  async refundPayment(request: RefundRequest): Promise<RefundResponse> {
    try {
      this.logger.debug(`Processing manual refund: ${request.transactionId}`);

      // Mark for manual processing
      return {
        refundId: `REFUND-${request.transactionId}`,
        transactionId: request.transactionId,
        status: 'pending', // Requires manual verification
        amount: request.amount || 0,
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.error(`Manual refund failed: ${error.message}`);
      throw new Error(`Refund failed: ${error.message}`);
    }
  }

  /**
   * Verify webhook signature
   * Manual payments don't have webhooks - verified via Back Office
   */
  verifyWebhookSignature(payload: any, signature: string): boolean {
    // Manual payments are verified in Back Office, not via webhook
    // This is a placeholder for consistency
    this.logger.debug('Manual payment verification requested');
    return true; // Back Office will verify manually
  }

  /**
   * Parse webhook payload
   * Not applicable for manual payments
   */
  parseWebhookPayload(payload: any): WebhookPayload {
    return {
      transactionId: payload.referenceCode || payload.transactionId,
      orderId: payload.orderId,
      status: 'pending',
      amount: payload.amount || 0,
      timestamp: payload.timestamp || Date.now(),
      rawPayload: payload,
    };
  }

  /**
   * Verify manual payment in Back Office
   * Called when operator confirms payment via USSD or bank transfer
   */
  verifyManualPayment(
    referenceCode: string,
    amount: number,
    verifiedBy: string,
    notes?: string,
  ): { success: boolean; message: string } {
    try {
      this.logger.log(
        `Manual payment verified: ${referenceCode} - Amount: ${amount} TND - By: ${verifiedBy}`,
      );

      // In production, update payment status in database
      return {
        success: true,
        message: `Payment ${referenceCode} verified successfully`,
      };
    } catch (error) {
      this.logger.error(`Manual verification failed: ${error.message}`);
      return {
        success: false,
        message: `Verification failed: ${error.message}`,
      };
    }
  }

  /**
   * Reject manual payment in Back Office
   */
  rejectManualPayment(
    referenceCode: string,
    reason: string,
    rejectedBy: string,
  ): { success: boolean; message: string } {
    try {
      this.logger.log(
        `Manual payment rejected: ${referenceCode} - Reason: ${reason} - By: ${rejectedBy}`,
      );

      // In production, update payment status to failed and initiate refund
      return {
        success: true,
        message: `Payment ${referenceCode} rejected and refund initiated`,
      };
    } catch (error) {
      this.logger.error(`Manual rejection failed: ${error.message}`);
      return {
        success: false,
        message: `Rejection failed: ${error.message}`,
      };
    }
  }

  /**
   * Generate unique reference code for manual payments
   */
  private generateReferenceCode(orderId: string): string {
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    const checksum = crypto
      .createHash('sha256')
      .update(`${orderId}${timestamp}${random}`)
      .digest('hex')
      .slice(0, 4)
      .toUpperCase();

    return `D17${checksum}${random}`;
  }

  /**
   * Format USSD dial string for different operators
   */
  getUssdDialString(
    amount: number,
    operatorCode: string = '140',
  ): string {
    // Orange Money: *140*
    // Tunisie Télécom Wallet: *111*
    const vendorCode = 'VENDO';
    const amountInt = Math.round(amount);

    return `*${operatorCode}*${amountInt}*${vendorCode}#`;
  }

  /**
   * Get bank transfer instructions for manual payment
   */
  getBankTransferInstructions(amount: number, ibanReference: string): {
    accountHolder: string;
    bankAccount: string;
    iban: string;
    amount: number;
    reference: string;
    instructions: string[];
  } {
    return {
      accountHolder: 'Vendo SARL',
      bankAccount: '12345678901234567890', // Placeholder - should come from config
      iban: 'TN5910006009999999999999999', // Placeholder - should come from config
      amount,
      reference: ibanReference,
      instructions: [
        'Make a bank transfer to the above account',
        `Amount: ${amount} TND`,
        `Reference: ${ibanReference}`,
        'Include the reference in the transfer description',
        'Payment will be verified within 24 hours',
      ],
    };
  }
}
