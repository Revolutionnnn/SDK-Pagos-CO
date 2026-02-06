// ============================================================================
// Core — Public exports
// ============================================================================

export type {
  // Tipos de dinero
  Currency,
  Money,

  // Cliente
  Customer,
  DocumentType,
  Address,

  // Métodos de pago
  PaymentMethodType,
  CardDetails,
  PSEDetails,
  NequiDetails,
  CashDetails,
  BankTransferDetails,
  PaymentMethodDetails,

  // Transacciones
  TransactionStatus,
  Transaction,
  CreatePaymentInput,

  // Reembolsos
  RefundStatus,
  RefundInput,
  Refund,

  // Tokenización
  TokenizeCardInput,
  CardToken,

  // Suscripciones
  SubscriptionStatus,
  BillingInterval,
  CreateSubscriptionInput,
  Subscription,

  // Bancos
  Bank,

  // Links de pago
  CreatePaymentLinkInput,
  PaymentLink,

  // Webhooks
  WebhookEventType,
  WebhookEvent,

  // Result pattern
  Result,
  SDKError,
  ErrorCode,
} from './types';

export type {
  GatewayConfig,
  RetryConfig,
  Logger,
  GatewayCapabilities,
  PaymentGateway,
} from './gateway.interface';
