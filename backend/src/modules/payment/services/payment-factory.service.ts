import { Injectable, BadRequestException, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod } from '../../../prisma/generated/marketplace';
import {
  PaymentGateway,
  PaymentRequest,
  PaymentResponse,
  PaymentStatusResponse,
  RefundRequest,
  RefundResponse,
  WebhookPayload,
} from '../interfaces/payment-gateway.interface';
import { ClictopayGateway } from '../gateways/clictopay.gateway';
import { FlouciGateway } from '../gateways/flouci.gateway';
import { ManualPaymentGateway } from '../gateways/manual.gateway';

/**
 * Payment Factory Service
 * Orchestrates payment processing across multiple Tunisian payment gateways
 * 
 * Supported Methods:
 * 1. Clictopay (Visa/MasterCard) - SMT
 * 2. Flouci (Mobile Money) - Wallet-to-wallet
 * 3. Manual/USSD (Telephone confirmation) - D17/USSD
 */
@Injectable()
export class PaymentFactoryService {
  private readonly logger = new Logger(PaymentFactoryService.name);
  private gateways: Map<PaymentMethod, PaymentGateway>;

  constructor(
    private clictopay: ClictopayGateway,
    private flouci: FlouciGateway,
    private manual: ManualPaymentGateway,
    private configService: ConfigService,
  ) {
    this.initializeGateways();
  }

  /**
   * Initialize and register payment gateways
   */
  private initializeGateways(): void {
    this.gateways = new Map([
      ['CLICTOPAY_CARD', this.clictopay],
      ['FLOUCI_WALLET', this.flouci],
      ['MANUAL_USSD', this.manual],
      ['MANUAL_BANK_TRANSFER', this.manual],
    ]);

    this.logger.log(`Payment Factory initialized with ${this.gateways.size} gateways`);
  }

  /**
   * Get available payment methods
   */
  getAvailablePaymentMethods(): PaymentMethod[] {
    const methods: PaymentMethod[] = [];

    if (this.configService.get('CLICTOPAY_ENABLED') !== 'false') {
      methods.push('CLICTOPAY_CARD');
    }
    if (this.configService.get('FLOUCI_ENABLED') !== 'false') {
      methods.push('FLOUCI_WALLET');
    }

    // Manual methods always available
    methods.push('MANUAL_USSD');
    methods.push('MANUAL_BANK_TRANSFER');

    return methods as PaymentMethod[];
  }

  /**
   * Initialize payment with selected gateway
   */
  async initializePayment(
    method: PaymentMethod,
    request: PaymentRequest,
  ): Promise<PaymentResponse> {
    const gateway = this.getGateway(method);

    this.logger.debug(`Processing payment via ${method} for order ${request.orderId}`);

    try {
      const response = await gateway.initializePayment(request);

      if (!response.transactionId) {
        throw new InternalServerErrorException('Failed to get transaction ID from gateway');
      }

      return response;
    } catch (error) {
      this.logger.error(`Payment initialization failed for ${method}: ${error.message}`);
      throw new BadRequestException(`Payment initialization failed: ${error.message}`);
    }
  }

  /**
   * Check payment status
   */
  async getPaymentStatus(
    method: PaymentMethod,
    transactionId: string,
  ): Promise<PaymentStatusResponse> {
    const gateway = this.getGateway(method);

    this.logger.debug(`Checking status for transaction ${transactionId}`);

    return gateway.getPaymentStatus(transactionId);
  }

  /**
   * Refund payment
   */
  async refundPayment(
    method: PaymentMethod,
    request: RefundRequest,
  ): Promise<RefundResponse> {
    const gateway = this.getGateway(method);

    this.logger.debug(`Processing refund for transaction ${request.transactionId}`);

    return gateway.refundPayment(request);
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(
    method: PaymentMethod,
    payload: any,
    signature: string,
  ): boolean {
    const gateway = this.getGateway(method);
    return gateway.verifyWebhookSignature(payload, signature);
  }

  /**
   * Parse webhook payload
   */
  parseWebhookPayload(method: PaymentMethod, payload: any): WebhookPayload {
    const gateway = this.getGateway(method);
    return gateway.parseWebhookPayload(payload);
  }

  /**
   * Get gateway by method
   */
  private getGateway(method: PaymentMethod): PaymentGateway {
    const gateway = this.gateways.get(method);

    if (!gateway) {
      throw new BadRequestException(`Unsupported payment method: ${method}`);
    }

    return gateway;
  }

  /**
   * Get gateway name for logging/display
   */
  getGatewayName(method: PaymentMethod): string {
    const gateway = this.getGateway(method);
    return gateway.name;
  }

  /**
   * Validate payment amount (business rules)
   */
  validatePaymentAmount(amount: number): boolean {
    const minAmount = 1; // 1 TND minimum
    const maxAmount = 999999; // 999,999 TND maximum

    if (amount < minAmount || amount > maxAmount) {
      this.logger.warn(`Invalid payment amount: ${amount}`);
      return false;
    }

    return true;
  }

  /**
   * Check if payment method is enabled
   */
  isMethodEnabled(method: PaymentMethod): boolean {
    if (method === 'CLICTOPAY_CARD') {
      return this.configService.get('CLICTOPAY_ENABLED') !== 'false';
    }
    if (method === 'FLOUCI_WALLET') {
      return this.configService.get('FLOUCI_ENABLED') !== 'false';
    }

    // Manual methods always available
    return true;
  }

  /**
   * Get payment method description for user display
   */
  getMethodDescription(method: PaymentMethod): string {
    const descriptions = {
      CLICTOPAY_CARD: 'Credit/Debit Card (Visa, MasterCard)',
      FLOUCI_WALLET: 'Flouci Wallet (Mobile Money)',
      MANUAL_USSD: 'USSD/Telephone Payment (D17)',
      MANUAL_BANK_TRANSFER: 'Bank Transfer (Manual Verification)',
    };

    return descriptions[method] || 'Unknown payment method';
  }

  /**
   * Estimate processing time for payment method
   */
  getEstimatedProcessingTime(method: PaymentMethod): string {
    const times = {
      CLICTOPAY_CARD: 'Instant',
      FLOUCI_WALLET: '1-5 minutes',
      MANUAL_USSD: '5-15 minutes',
      MANUAL_BANK_TRANSFER: '24-48 hours',
    };

    return times[method] || 'Unknown';
  }

  /**
   * Get payment fees for method (if applicable)
   */
  getPaymentFee(method: PaymentMethod, amount: number): number {
    // Fees are typically a percentage + fixed amount
    const feeRates = {
      CLICTOPAY_CARD: 0.02, // 2% + 0.500 TND
      CLICTOPAY_CARD_FIXED: 0.5,
      FLOUCI_WALLET: 0.01, // 1% + 0.250 TND
      FLOUCI_WALLET_FIXED: 0.25,
      MANUAL_USSD: 0, // Free for USSD
      MANUAL_BANK_TRANSFER: 0, // No fee
    };

    let fee = 0;

    if (method === 'CLICTOPAY_CARD') {
      fee = amount * (feeRates.CLICTOPAY_CARD || 0) + (feeRates.CLICTOPAY_CARD_FIXED || 0);
    } else if (method === 'FLOUCI_WALLET') {
      fee = amount * (feeRates.FLOUCI_WALLET || 0) + (feeRates.FLOUCI_WALLET_FIXED || 0);
    }

    return Math.round(fee * 100) / 100; // Round to 2 decimal places
  }
}
