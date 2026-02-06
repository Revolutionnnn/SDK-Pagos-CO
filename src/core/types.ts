// ============================================================================
// sdk-pagos-colombia — Core Types
// ============================================================================
// Tipos fundamentales compartidos por todas las pasarelas de pago.
// Estos tipos representan los conceptos unificados del SDK.
// ============================================================================

// ---------------------------------------------------------------------------
// Moneda y dinero
// ---------------------------------------------------------------------------

/** Monedas soportadas (ISO 4217) */
export type Currency = 'COP' | 'USD';

/** Representa un monto monetario */
export interface Money {
  /** Monto en la menor unidad de la moneda (centavos para COP/USD) */
  amount: number;
  /** Código de moneda ISO 4217 */
  currency: Currency;
}

// ---------------------------------------------------------------------------
// Cliente / Comprador
// ---------------------------------------------------------------------------

export interface Customer {
  /** Identificador del cliente en tu sistema */
  id?: string;
  /** Correo electrónico */
  email: string;
  /** Nombre completo */
  fullName: string;
  /** Número de teléfono */
  phone?: string;
  /** Tipo de documento de identidad */
  documentType?: DocumentType;
  /** Número de documento de identidad */
  documentNumber?: string;
  /** Dirección del cliente */
  address?: Address;
}

export type DocumentType = 'CC' | 'CE' | 'NIT' | 'TI' | 'PP' | 'DNI' | 'RG';

export interface Address {
  street: string;
  city: string;
  state?: string;
  country: string;
  zipCode?: string;
}

// ---------------------------------------------------------------------------
// Métodos de pago
// ---------------------------------------------------------------------------

export type PaymentMethodType =
  | 'CARD'
  | 'PSE'
  | 'NEQUI'
  | 'DAVIPLATA'
  | 'BANCOLOMBIA_TRANSFER'
  | 'BANCOLOMBIA_QR'
  | 'EFECTY'
  | 'BALOTO'
  | 'SU_RED'
  | 'BANK_TRANSFER'
  | 'CASH'
  | 'CUSTOM';

export interface CardDetails {
  /** Número de la tarjeta (solo para tokenización, NUNCA se almacena) */
  number?: string;
  /** Token previamente generado */
  token?: string;
  /** Nombre del titular */
  holderName: string;
  /** Mes de expiración (MM) */
  expirationMonth: string;
  /** Año de expiración (YY o YYYY) */
  expirationYear: string;
  /** CVV/CVC (solo para procesamiento, NUNCA se almacena) */
  cvv?: string;
  /** Número de cuotas */
  installments?: number;
}

export interface PSEDetails {
  /** Código del banco del cliente */
  bankCode: string;
  /** Tipo de persona: natural o jurídica */
  personType: 'natural' | 'juridical';
  /** URL de retorno después del pago */
  returnUrl: string;
}

export interface NequiDetails {
  /** Número de teléfono asociado a Nequi */
  phoneNumber: string;
}

export interface CashDetails {
  /** Tipo de pago en efectivo */
  type: 'EFECTY' | 'BALOTO' | 'SU_RED';
  /** Fecha de expiración del pago */
  expirationDate?: Date;
}

export interface BankTransferDetails {
  /** Tipo de transferencia */
  type: 'BANCOLOMBIA_TRANSFER' | 'BANCOLOMBIA_QR' | 'BANK_TRANSFER';
  /** URL de retorno */
  returnUrl?: string;
}

export type PaymentMethodDetails =
  | { type: 'CARD'; card: CardDetails }
  | { type: 'PSE'; pse: PSEDetails }
  | { type: 'NEQUI'; nequi: NequiDetails }
  | { type: 'CASH'; cash: CashDetails }
  | { type: 'BANK_TRANSFER'; bankTransfer: BankTransferDetails }
  | { type: 'CUSTOM'; data: Record<string, unknown> };

// ---------------------------------------------------------------------------
// Transacciones
// ---------------------------------------------------------------------------

export type TransactionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR'
  | 'EXPIRED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export interface Transaction {
  /** ID único de la transacción en el SDK */
  id: string;
  /** ID de la transacción en la pasarela original */
  gatewayTransactionId: string;
  /** Nombre de la pasarela que procesó el pago */
  gateway: string;
  /** Estado de la transacción */
  status: TransactionStatus;
  /** Monto de la transacción */
  amount: Money;
  /** Método de pago utilizado */
  paymentMethod: PaymentMethodType;
  /** Referencia del comercio */
  reference: string;
  /** Descripción del pago */
  description?: string;
  /** Información del cliente */
  customer?: Customer;
  /** Fecha de creación */
  createdAt: Date;
  /** Fecha de última actualización */
  updatedAt: Date;
  /** Datos adicionales de la pasarela (raw response) */
  metadata?: Record<string, unknown>;
  /** Código de autorización (si aplica) */
  authorizationCode?: string;
  /** Mensaje de respuesta de la pasarela */
  statusMessage?: string;
}

// ---------------------------------------------------------------------------
// Intención de pago (Payment Intent)
// ---------------------------------------------------------------------------

export interface CreatePaymentInput {
  /** Monto a cobrar */
  amount: Money;
  /** Método de pago con sus detalles */
  paymentMethod: PaymentMethodDetails;
  /** Referencia única de la transacción en tu sistema */
  reference: string;
  /** Descripción del pago */
  description?: string;
  /** Información del comprador */
  customer: Customer;
  /** URL de redirección después del pago (para métodos redirect) */
  redirectUrl?: string;
  /** URL de notificación (webhook) */
  notifyUrl?: string;
  /** Datos adicionales que la pasarela pueda necesitar */
  metadata?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Reembolsos
// ---------------------------------------------------------------------------

export type RefundStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';

export interface RefundInput {
  /** ID de la transacción original a reembolsar */
  transactionId: string;
  /** Monto a reembolsar (si no se envía, se reembolsa el total) */
  amount?: Money;
  /** Razón del reembolso */
  reason?: string;
}

export interface Refund {
  /** ID único del reembolso */
  id: string;
  /** ID del reembolso en la pasarela */
  gatewayRefundId: string;
  /** ID de la transacción original */
  transactionId: string;
  /** Estado del reembolso */
  status: RefundStatus;
  /** Monto reembolsado */
  amount: Money;
  /** Razón del reembolso */
  reason?: string;
  /** Fecha de creación */
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Tokenización
// ---------------------------------------------------------------------------

export interface TokenizeCardInput {
  /** Datos de la tarjeta a tokenizar */
  card: Omit<CardDetails, 'token' | 'installments'>;
  /** Información del titular */
  customer: Pick<Customer, 'email' | 'fullName' | 'documentType' | 'documentNumber'>;
}

export interface CardToken {
  /** Token generado */
  token: string;
  /** Últimos 4 dígitos de la tarjeta */
  lastFourDigits: string;
  /** Marca de la tarjeta */
  brand: string;
  /** Fecha de expiración del token (si aplica) */
  expiresAt?: Date;
  /** Datos adicionales del token */
  metadata?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Suscripciones / Pagos recurrentes
// ---------------------------------------------------------------------------

export type SubscriptionStatus = 'ACTIVE' | 'PAUSED' | 'CANCELLED' | 'EXPIRED' | 'PAST_DUE';

export type BillingInterval = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface CreateSubscriptionInput {
  /** Nombre o descripción del plan */
  planName: string;
  /** Monto recurrente */
  amount: Money;
  /** Intervalo de facturación */
  interval: BillingInterval;
  /** Cantidad de intervalos entre cobros (ej: cada 2 meses) */
  intervalCount?: number;
  /** Token de la tarjeta para cobro recurrente */
  cardToken: string;
  /** Información del cliente */
  customer: Customer;
  /** Número máximo de cobros (si aplica) */
  maxCharges?: number;
  /** Fecha de inicio */
  startDate?: Date;
  /** Días de prueba gratuita */
  trialDays?: number;
  /** Datos adicionales */
  metadata?: Record<string, unknown>;
}

export interface Subscription {
  /** ID de la suscripción en el SDK */
  id: string;
  /** ID en la pasarela */
  gatewaySubscriptionId: string;
  /** Estado de la suscripción */
  status: SubscriptionStatus;
  /** Nombre del plan */
  planName: string;
  /** Monto recurrente */
  amount: Money;
  /** Intervalo de facturación */
  interval: BillingInterval;
  /** Fecha del próximo cobro */
  nextBillingDate?: Date;
  /** Fecha de creación */
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Bancos (para PSE)
// ---------------------------------------------------------------------------

export interface Bank {
  /** Código del banco */
  code: string;
  /** Nombre del banco */
  name: string;
}

// ---------------------------------------------------------------------------
// Link de pago
// ---------------------------------------------------------------------------

export interface CreatePaymentLinkInput {
  /** Monto del pago */
  amount: Money;
  /** Descripción del producto o servicio */
  description: string;
  /** Referencia del comercio */
  reference: string;
  /** Fecha de expiración del link */
  expirationDate?: Date;
  /** Si el monto es editable por el comprador */
  amountEditable?: boolean;
  /** URL de redirección después del pago */
  redirectUrl?: string;
  /** Información del cliente (opcional) */
  customer?: Partial<Customer>;
  /** Datos adicionales */
  metadata?: Record<string, unknown>;
}

export interface PaymentLink {
  /** ID del link de pago */
  id: string;
  /** URL del link de pago */
  url: string;
  /** Estado del link */
  status: 'ACTIVE' | 'EXPIRED' | 'PAID' | 'DISABLED';
  /** Fecha de creación */
  createdAt: Date;
  /** Fecha de expiración */
  expiresAt?: Date;
}

// ---------------------------------------------------------------------------
// Webhooks
// ---------------------------------------------------------------------------

export type WebhookEventType =
  | 'payment.approved'
  | 'payment.declined'
  | 'payment.voided'
  | 'payment.expired'
  | 'refund.approved'
  | 'refund.declined'
  | 'subscription.created'
  | 'subscription.cancelled'
  | 'subscription.charged'
  | 'subscription.charge_failed';

export interface WebhookEvent {
  /** Tipo de evento */
  type: WebhookEventType;
  /** Timestamp del evento */
  timestamp: Date;
  /** Datos del evento (transacción, reembolso, etc.) */
  data: Transaction | Refund | Subscription;
  /** Nombre de la pasarela de origen */
  gateway: string;
  /** Datos crudos del webhook original */
  rawPayload: unknown;
}

// ---------------------------------------------------------------------------
// Resultado de operaciones (Result pattern)
// ---------------------------------------------------------------------------

export type Result<T> =
  | { success: true; data: T }
  | { success: false; error: SDKError };

export interface SDKError {
  /** Código de error unificado del SDK */
  code: ErrorCode;
  /** Mensaje legible para el desarrollador */
  message: string;
  /** Código de error original de la pasarela */
  gatewayErrorCode?: string;
  /** Mensaje original de la pasarela */
  gatewayErrorMessage?: string;
  /** Detalles adicionales */
  details?: Record<string, unknown>;
}

export type ErrorCode =
  | 'INVALID_CARD'
  | 'INSUFFICIENT_FUNDS'
  | 'CARD_DECLINED'
  | 'EXPIRED_CARD'
  | 'INVALID_CVV'
  | 'FRAUD_DETECTED'
  | 'TRANSACTION_NOT_FOUND'
  | 'INVALID_AMOUNT'
  | 'DUPLICATE_TRANSACTION'
  | 'GATEWAY_ERROR'
  | 'GATEWAY_TIMEOUT'
  | 'GATEWAY_UNAVAILABLE'
  | 'AUTHENTICATION_ERROR'
  | 'VALIDATION_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';
