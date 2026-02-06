// ============================================================================
// sdk-pagos-colombia — Gateway Interface (Contrato principal)
// ============================================================================
// Esta interfaz define el contrato que toda pasarela de pago debe implementar.
// Cada pasarela (Wompi, ePayco, PayU, etc.) implementa este contrato,
// permitiendo que el código del desarrollador sea agnóstico a la pasarela.
// ============================================================================

import type {
  Bank,
  CardToken,
  CreatePaymentInput,
  CreatePaymentLinkInput,
  CreateSubscriptionInput,
  PaymentLink,
  Refund,
  RefundInput,
  Result,
  Subscription,
  TokenizeCardInput,
  Transaction,
  WebhookEvent,
} from './types';

// ---------------------------------------------------------------------------
// Configuración base de cualquier gateway
// ---------------------------------------------------------------------------

export interface GatewayConfig {
  /** Clave pública del comercio */
  publicKey: string;
  /** Clave privada/secreta del comercio */
  privateKey?: string;
  /** Entorno: sandbox para desarrollo, production para producción */
  environment: 'sandbox' | 'production';
  /** Tiempo máximo de espera en ms (default: 30000) */
  timeout?: number;
  /** Configuración de reintentos */
  retries?: RetryConfig;
  /** Logger personalizado */
  logger?: Logger;
  /** Datos adicionales específicos de la pasarela */
  options?: Record<string, unknown>;
}

export interface RetryConfig {
  /** Número máximo de reintentos */
  maxRetries: number;
  /** Delay base en ms entre reintentos (se aplica backoff exponencial) */
  baseDelay: number;
}

export interface Logger {
  debug(message: string, data?: unknown): void;
  info(message: string, data?: unknown): void;
  warn(message: string, data?: unknown): void;
  error(message: string, data?: unknown): void;
}

// ---------------------------------------------------------------------------
// Capacidades de la pasarela
// ---------------------------------------------------------------------------

/**
 * Describe qué capacidades soporta una pasarela específica.
 * Esto permite al SDK informar al desarrollador si una feature está disponible.
 */
export interface GatewayCapabilities {
  /** Soporta pagos con tarjeta */
  cardPayments: boolean;
  /** Soporta PSE */
  pse: boolean;
  /** Soporta Nequi */
  nequi: boolean;
  /** Soporta pagos en efectivo (Efecty, Baloto, etc.) */
  cashPayments: boolean;
  /** Soporta transferencias bancarias */
  bankTransfers: boolean;
  /** Soporta tokenización de tarjetas */
  tokenization: boolean;
  /** Soporta suscripciones/pagos recurrentes */
  subscriptions: boolean;
  /** Soporta reembolsos */
  refunds: boolean;
  /** Soporta reembolsos parciales */
  partialRefunds: boolean;
  /** Soporta links de pago */
  paymentLinks: boolean;
  /** Soporta webhooks */
  webhooks: boolean;
  /** Soporta void/anulación */
  voidPayments: boolean;
}

// ---------------------------------------------------------------------------
// Interfaz principal: PaymentGateway
// ---------------------------------------------------------------------------

/**
 * Contrato principal que toda pasarela de pago debe implementar.
 *
 * No todas las pasarelas soportan todas las operaciones. Usa `getCapabilities()`
 * para verificar qué operaciones están disponibles antes de invocarlas.
 *
 * @example
 * ```typescript
 * import { createGateway } from 'sdk-pagos-colombia';
 *
 * const gateway = createGateway('wompi', {
 *   publicKey: 'pub_test_...',
 *   privateKey: 'prv_test_...',
 *   environment: 'sandbox',
 * });
 *
 * const result = await gateway.createPayment({
 *   amount: { amount: 50000_00, currency: 'COP' },
 *   paymentMethod: { type: 'CARD', card: { ... } },
 *   reference: 'order-123',
 *   customer: { email: 'test@test.com', fullName: 'Test' },
 * });
 * ```
 */
export interface PaymentGateway {
  /** Nombre identificador de la pasarela */
  readonly name: string;

  /** Devuelve las capacidades soportadas por esta pasarela */
  getCapabilities(): GatewayCapabilities;

  // -------------------------------------------------------------------------
  // Pagos
  // -------------------------------------------------------------------------

  /** Crear un pago / transacción */
  createPayment(input: CreatePaymentInput): Promise<Result<Transaction>>;

  /** Consultar el estado de una transacción */
  getTransaction(transactionId: string): Promise<Result<Transaction>>;

  /** Anular/void una transacción pendiente o reciente */
  voidTransaction(transactionId: string): Promise<Result<Transaction>>;

  // -------------------------------------------------------------------------
  // Reembolsos
  // -------------------------------------------------------------------------

  /** Crear un reembolso (total o parcial) */
  createRefund(input: RefundInput): Promise<Result<Refund>>;

  /** Consultar el estado de un reembolso */
  getRefund(refundId: string): Promise<Result<Refund>>;

  // -------------------------------------------------------------------------
  // Tokenización
  // -------------------------------------------------------------------------

  /** Tokenizar una tarjeta para cobros futuros */
  tokenizeCard(input: TokenizeCardInput): Promise<Result<CardToken>>;

  // -------------------------------------------------------------------------
  // Suscripciones
  // -------------------------------------------------------------------------

  /** Crear una suscripción / pago recurrente */
  createSubscription(input: CreateSubscriptionInput): Promise<Result<Subscription>>;

  /** Cancelar una suscripción */
  cancelSubscription(subscriptionId: string): Promise<Result<Subscription>>;

  /** Consultar una suscripción */
  getSubscription(subscriptionId: string): Promise<Result<Subscription>>;

  // -------------------------------------------------------------------------
  // Bancos (PSE)
  // -------------------------------------------------------------------------

  /** Listar bancos disponibles para PSE */
  listBanks(): Promise<Result<Bank[]>>;

  // -------------------------------------------------------------------------
  // Links de pago
  // -------------------------------------------------------------------------

  /** Crear un link de pago */
  createPaymentLink(input: CreatePaymentLinkInput): Promise<Result<PaymentLink>>;

  // -------------------------------------------------------------------------
  // Webhooks
  // -------------------------------------------------------------------------

  /**
   * Parsear y validar un webhook entrante de la pasarela.
   * Convierte el payload crudo al formato unificado del SDK.
   *
   * @param rawBody - Body crudo del request HTTP (string o Buffer)
   * @param headers - Headers del request HTTP
   * @param signature - Firma del webhook para validación (si aplica)
   */
  parseWebhook(
    rawBody: string | Buffer,
    headers: Record<string, string>,
    signature?: string,
  ): Promise<Result<WebhookEvent>>;
}
