// ============================================================================
// MercadoPago — Gateway Adapter
// ============================================================================
// Adaptador para la pasarela MercadoPago.
// Docs: https://www.mercadopago.com.co/developers/es/reference
// ============================================================================

import { BaseGateway } from '../base.gateway';
import type { GatewayConfig, GatewayCapabilities } from '../../core/gateway.interface';

const MP_API_URL = 'https://api.mercadopago.com';

export class MercadoPagoGateway extends BaseGateway {
  readonly name = 'mercadopago';

  constructor(config: GatewayConfig) {
    super(config);
  }

  protected getBaseUrl(): string {
    return MP_API_URL;
  }

  protected getDefaultHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.privateKey}`,
      'X-Idempotency-Key': '', // Se debe generar por request
    };
  }

  getCapabilities(): GatewayCapabilities {
    return {
      cardPayments: true,
      pse: true,
      nequi: false,
      cashPayments: true,
      bankTransfers: true,
      tokenization: true,
      subscriptions: true,
      refunds: true,
      partialRefunds: true,
      paymentLinks: true,
      webhooks: true,
      voidPayments: true,
    };
  }

  // -------------------------------------------------------------------------
  // TODO: Implementar métodos
  // Ver wompi.gateway.ts para un ejemplo de implementación.
  // -------------------------------------------------------------------------
}
