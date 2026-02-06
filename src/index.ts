// ============================================================================
// sdk-pagos-colombia — Punto de entrada principal
// ============================================================================
//
//  ██████╗  █████╗  ██████╗  ██████╗ ███████╗     ██████╗ ██████╗
//  ██╔══██╗██╔══██╗██╔════╝ ██╔═══██╗██╔════╝    ██╔════╝██╔═══██╗
//  ██████╔╝███████║██║  ███╗██║   ██║███████╗    ██║     ██║   ██║
//  ██╔═══╝ ██╔══██║██║   ██║██║   ██║╚════██║    ██║     ██║   ██║
//  ██║     ██║  ██║╚██████╔╝╚██████╔╝███████║    ╚██████╗╚██████╔╝
//  ╚═╝     ╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚══════╝     ╚═════╝ ╚═════╝
//
//  SDK unificado para pasarelas de pago en Colombia
//
// ============================================================================

// ---------------------------------------------------------------------------
// Core — Tipos e interfaces
// ---------------------------------------------------------------------------
export type {
  // Money
  Currency,
  Money,

  // Customer
  Customer,
  DocumentType,
  Address,

  // Payment methods
  PaymentMethodType,
  CardDetails,
  PSEDetails,
  NequiDetails,
  CashDetails,
  BankTransferDetails,
  PaymentMethodDetails,

  // Transactions
  TransactionStatus,
  Transaction,
  CreatePaymentInput,

  // Refunds
  RefundStatus,
  RefundInput,
  Refund,

  // Tokenization
  TokenizeCardInput,
  CardToken,

  // Subscriptions
  SubscriptionStatus,
  BillingInterval,
  CreateSubscriptionInput,
  Subscription,

  // Banks
  Bank,

  // Payment links
  CreatePaymentLinkInput,
  PaymentLink,

  // Webhooks
  WebhookEventType,
  WebhookEvent,

  // Result pattern
  Result,
  SDKError,
  ErrorCode,

  // Gateway interface
  GatewayConfig,
  RetryConfig,
  Logger,
  GatewayCapabilities,
  PaymentGateway,
} from './core';

// ---------------------------------------------------------------------------
// Factory — Creación de gateways
// ---------------------------------------------------------------------------
export { createGateway, registerGateway, listAvailableGateways } from './gateways/factory';
export type { GatewayName } from './gateways/factory';

// ---------------------------------------------------------------------------
// Base gateway (para crear gateways personalizados)
// ---------------------------------------------------------------------------
export { BaseGateway } from './gateways/base.gateway';

// ---------------------------------------------------------------------------
// Gateways específicos (importación directa)
// ---------------------------------------------------------------------------
export { WompiGateway } from './gateways/wompi';
export { EpaycoGateway } from './gateways/epayco';
export { PayuGateway } from './gateways/payu';
export { MercadoPagoGateway } from './gateways/mercadopago';
export { BoldGateway } from './gateways/bold';

// ---------------------------------------------------------------------------
// Errores
// ---------------------------------------------------------------------------
export {
  PaymentSDKError,
  ValidationError,
  AuthenticationError,
  NetworkError,
  GatewayError,
  UnsupportedOperationError,
} from './errors';

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
export { HttpClient } from './utils/http-client';
export { DefaultLogger, NullLogger } from './utils/logger';
export type { LogLevel } from './utils/logger';
export {
  validatePaymentInput,
  validateMoney,
  validateCustomer,
  isValidEmail,
  isValidLuhn,
  ok,
  fail,
  generateId,
  formatCurrency,
} from './utils';
