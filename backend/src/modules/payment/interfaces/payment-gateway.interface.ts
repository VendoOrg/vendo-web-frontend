/**
 * Payment Gateway Interface - Defines contract for all payment providers
 * All payment gateways must implement this interface
 */

export interface PaymentRequest {
  userId: string;
  orderId: string;
  amount: number; // Amount in TND
  currency: string;
  description: string;
  returnUrl: string; // URL to redirect after payment
  webhookUrl: string; // URL for webhook notifications
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  transactionId: string;
  status: 'pending' | 'processing' | 'authorized' | 'completed' | 'failed';
  redirectUrl?: string; // For 3D Secure or payment page
  message?: string;
  metadata?: Record<string, any>;
}

export interface WebhookPayload {
  transactionId: string;
  orderId: string;
  status: 'completed' | 'failed' | 'pending' | 'refunded';
  amount: number;
  timestamp: number;
  signature?: string; // For signature verification
  rawPayload: any; // Original provider payload
}

export interface PaymentStatusResponse {
  transactionId: string;
  status: 'pending' | 'processing' | 'authorized' | 'completed' | 'failed' | 'refunded';
  amount: number;
  currency: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface RefundRequest {
  transactionId: string;
  amount?: number; // Partial refund
  reason: string;
}

export interface RefundResponse {
  refundId: string;
  transactionId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  amount: number;
  timestamp: number;
}

/**
 * Abstract Payment Gateway Class
 * All payment providers extend this class
 */
export abstract class PaymentGateway {
  abstract name: string;

  abstract initializePayment(request: PaymentRequest): Promise<PaymentResponse>;

  abstract getPaymentStatus(transactionId: string): Promise<PaymentStatusResponse>;

  abstract refundPayment(request: RefundRequest): Promise<RefundResponse>;

  abstract verifyWebhookSignature(payload: any, signature: string): boolean;

  abstract parseWebhookPayload(payload: any): WebhookPayload;
}
