// ============================================================================
// Wompi — Gateway Adapter
// ============================================================================
// Adaptador para la pasarela de pagos Wompi (Bancolombia).
// Docs: https://docs.wompi.co/
// ============================================================================

import { BaseGateway } from '../base.gateway';
import type { GatewayConfig, GatewayCapabilities } from '../../core/gateway.interface';
import type {
  CreatePaymentInput,
  Transaction,
  Result,
  RefundInput,
  Refund,
  TokenizeCardInput,
  CardToken,
  Bank,
  WebhookEvent,
} from '../../core/types';
import type {
  WompiTransactionResponse,
  WompiTokenResponse,
  WompiBankListResponse,
  WompiWebhookPayload,
} from './wompi.types';
import {
  mapWompiTransaction,
  mapWompiBanks,
  mapWompiToken,
  mapWompiWebhook,
} from './wompi.mapper';
import { ok, fail, validatePaymentInput } from '../../utils';
import { ValidationError, GatewayError } from '../../errors';

const WOMPI_SANDBOX_URL = 'https://sandbox.wompi.co/v1';
const WOMPI_PRODUCTION_URL = 'https://production.wompi.co/v1';

export class WompiGateway extends BaseGateway {
  readonly name = 'wompi';

  constructor(config: GatewayConfig) {
    super(config);
  }

  protected getBaseUrl(): string {
    return this.isSandbox() ? WOMPI_SANDBOX_URL : WOMPI_PRODUCTION_URL;
  }

  protected getDefaultHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.privateKey ?? this.config.publicKey}`,
    };
  }

  getCapabilities(): GatewayCapabilities {
    return {
      cardPayments: true,
      pse: true,
      nequi: true,
      cashPayments: false,
      bankTransfers: true,
      tokenization: true,
      subscriptions: false,
      refunds: true,
      partialRefunds: false,
      paymentLinks: true,
      webhooks: true,
      voidPayments: true,
    };
  }

  // -------------------------------------------------------------------------
  // Pagos
  // -------------------------------------------------------------------------

  override async createPayment(input: CreatePaymentInput): Promise<Result<Transaction>> {
    try {
      validatePaymentInput(input);

      // TODO: Construir el body según la documentación de Wompi
      // Esto es un scaffold — la implementación real mapeará los datos
      // de CreatePaymentInput al formato que espera la API de Wompi.
      const body = this.buildTransactionBody(input);

      const response = await this.http.post<WompiTransactionResponse>('/transactions', body);

      if (response.status >= 400) {
        return fail({
          code: 'GATEWAY_ERROR',
          message: `Wompi respondió con status ${response.status}`,
          gatewayErrorCode: String(response.status),
          gatewayErrorMessage: JSON.stringify(response.data),
        });
      }

      return ok(mapWompiTransaction(response.data));
    } catch (error) {
      if (error instanceof ValidationError) {
        return fail(error.toJSON());
      }
      throw error;
    }
  }

  override async getTransaction(transactionId: string): Promise<Result<Transaction>> {
    const response = await this.http.get<WompiTransactionResponse>(
      `/transactions/${transactionId}`,
    );
    return ok(mapWompiTransaction(response.data));
  }

  override async voidTransaction(transactionId: string): Promise<Result<Transaction>> {
    const response = await this.http.post<WompiTransactionResponse>(
      `/transactions/${transactionId}/void`,
    );
    return ok(mapWompiTransaction(response.data));
  }

  // -------------------------------------------------------------------------
  // Reembolsos
  // -------------------------------------------------------------------------

  override async createRefund(input: RefundInput): Promise<Result<Refund>> {
    // TODO: Implementar con la API de Wompi
    // POST /transactions/{id}/refund
    this.logger.info('createRefund llamado', { input });
    return super.createRefund(input);
  }

  // -------------------------------------------------------------------------
  // Tokenización
  // -------------------------------------------------------------------------

  override async tokenizeCard(input: TokenizeCardInput): Promise<Result<CardToken>> {
    const body = {
      number: input.card.number,
      cvc: input.card.cvv,
      exp_month: input.card.expirationMonth,
      exp_year: input.card.expirationYear,
      card_holder: input.card.holderName,
    };

    const response = await this.http.post<WompiTokenResponse>('/tokens/cards', body, {
      Authorization: `Bearer ${this.config.publicKey}`,
    });

    return ok(mapWompiToken(response.data));
  }

  // -------------------------------------------------------------------------
  // Bancos (PSE)
  // -------------------------------------------------------------------------

  override async listBanks(): Promise<Result<Bank[]>> {
    const response = await this.http.get<WompiBankListResponse>(
      '/pse/financial_institutions',
      { Authorization: `Bearer ${this.config.publicKey}` },
    );

    return ok(mapWompiBanks(response.data));
  }

  // -------------------------------------------------------------------------
  // Webhooks
  // -------------------------------------------------------------------------

  override async parseWebhook(
    rawBody: string | Buffer,
    _headers: Record<string, string>,
    _signature?: string,
  ): Promise<Result<WebhookEvent>> {
    try {
      const payload: WompiWebhookPayload = JSON.parse(
        typeof rawBody === 'string' ? rawBody : rawBody.toString('utf-8'),
      ) as WompiWebhookPayload;

      // TODO: Validar la firma del webhook con el events_secret
      // usando SHA-256 HMAC

      return ok(mapWompiWebhook(payload));
    } catch (error) {
      return fail({
        code: 'VALIDATION_ERROR',
        message: 'Error al parsear el webhook de Wompi',
        details: { error: String(error) },
      });
    }
  }

  // -------------------------------------------------------------------------
  // Helpers privados
  // -------------------------------------------------------------------------

  private buildTransactionBody(input: CreatePaymentInput): Record<string, unknown> {
    // TODO: Mapear según tipo de método de pago
    return {
      amount_in_cents: input.amount.amount,
      currency: input.amount.currency,
      customer_email: input.customer.email,
      reference: input.reference,
      payment_method: this.buildPaymentMethod(input),
      redirect_url: input.redirectUrl,
    };
  }

  private buildPaymentMethod(input: CreatePaymentInput): Record<string, unknown> {
    switch (input.paymentMethod.type) {
      case 'CARD':
        return {
          type: 'CARD',
          token: input.paymentMethod.card.token,
          installments: input.paymentMethod.card.installments ?? 1,
        };
      case 'PSE':
        return {
          type: 'PSE',
          user_type: input.paymentMethod.pse.personType === 'natural' ? 0 : 1,
          user_legal_id_type: input.customer.documentType,
          user_legal_id: input.customer.documentNumber,
          financial_institution_code: input.paymentMethod.pse.bankCode,
          payment_description: input.description,
        };
      case 'NEQUI':
        return {
          type: 'NEQUI',
          phone_number: input.paymentMethod.nequi.phoneNumber,
        };
      default:
        return { type: input.paymentMethod.type };
    }
  }
}
