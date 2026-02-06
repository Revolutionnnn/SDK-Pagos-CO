// ============================================================================
// BaseGateway — Clase base abstracta para todas las pasarelas
// ============================================================================
// Cada adaptador de pasarela (Wompi, ePayco, etc.) extiende esta clase.
// Provee implementaciones por defecto y lanza UnsupportedOperationError
// para operaciones no implementadas.
// ============================================================================

import type {
  PaymentGateway,
  GatewayConfig,
  GatewayCapabilities,
  Logger,
} from '../core/gateway.interface';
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
} from '../core/types';
import { HttpClient } from '../utils/http-client';
import { DefaultLogger } from '../utils/logger';
import { UnsupportedOperationError } from '../errors';
import { failFromError } from '../utils/helpers';

export abstract class BaseGateway implements PaymentGateway {
  abstract readonly name: string;

  protected readonly config: GatewayConfig;
  protected readonly logger: Logger;
  protected readonly http: HttpClient;

  constructor(config: GatewayConfig) {
    this.config = config;
    this.logger = config.logger ?? new DefaultLogger('warn', `[sdk-pagos:${this.name}]`);

    // Cada subclase configura su baseUrl en getBaseUrl()
    this.http = new HttpClient({
      baseUrl: this.getBaseUrl(),
      headers: this.getDefaultHeaders(),
      timeout: config.timeout,
      retries: config.retries,
      logger: this.logger,
    });
  }

  /** URL base de la API de la pasarela (sandbox o production) */
  protected abstract getBaseUrl(): string;

  /** Headers por defecto para las peticiones HTTP (autenticación, etc.) */
  protected abstract getDefaultHeaders(): Record<string, string>;

  /** Devuelve las capacidades de la pasarela */
  abstract getCapabilities(): GatewayCapabilities;

  // -------------------------------------------------------------------------
  // Implementaciones por defecto (lanzan UnsupportedOperationError)
  // Las subclases sobreescriben los métodos que soportan.
  // -------------------------------------------------------------------------

  async createPayment(_input: CreatePaymentInput): Promise<Result<Transaction>> {
    return failFromError(new UnsupportedOperationError(this.name, 'createPayment'));
  }

  async getTransaction(_transactionId: string): Promise<Result<Transaction>> {
    return failFromError(new UnsupportedOperationError(this.name, 'getTransaction'));
  }

  async voidTransaction(_transactionId: string): Promise<Result<Transaction>> {
    return failFromError(new UnsupportedOperationError(this.name, 'voidTransaction'));
  }

  async createRefund(_input: RefundInput): Promise<Result<Refund>> {
    return failFromError(new UnsupportedOperationError(this.name, 'createRefund'));
  }

  async getRefund(_refundId: string): Promise<Result<Refund>> {
    return failFromError(new UnsupportedOperationError(this.name, 'getRefund'));
  }

  async tokenizeCard(_input: TokenizeCardInput): Promise<Result<CardToken>> {
    return failFromError(new UnsupportedOperationError(this.name, 'tokenizeCard'));
  }

  async createSubscription(_input: CreateSubscriptionInput): Promise<Result<Subscription>> {
    return failFromError(new UnsupportedOperationError(this.name, 'createSubscription'));
  }

  async cancelSubscription(_subscriptionId: string): Promise<Result<Subscription>> {
    return failFromError(new UnsupportedOperationError(this.name, 'cancelSubscription'));
  }

  async getSubscription(_subscriptionId: string): Promise<Result<Subscription>> {
    return failFromError(new UnsupportedOperationError(this.name, 'getSubscription'));
  }

  async listBanks(): Promise<Result<Bank[]>> {
    return failFromError(new UnsupportedOperationError(this.name, 'listBanks'));
  }

  async createPaymentLink(_input: CreatePaymentLinkInput): Promise<Result<PaymentLink>> {
    return failFromError(new UnsupportedOperationError(this.name, 'createPaymentLink'));
  }

  async parseWebhook(
    _rawBody: string | Buffer,
    _headers: Record<string, string>,
    _signature?: string,
  ): Promise<Result<WebhookEvent>> {
    return failFromError(new UnsupportedOperationError(this.name, 'parseWebhook'));
  }

  // -------------------------------------------------------------------------
  // Helpers protegidos para las subclases
  // -------------------------------------------------------------------------

  /** Verifica si estamos en sandbox */
  protected isSandbox(): boolean {
    return this.config.environment === 'sandbox';
  }
}
