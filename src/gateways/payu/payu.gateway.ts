// ============================================================================
// PayU — Gateway Adapter
// ============================================================================
// Adaptador para la pasarela de pagos PayU Latam.
// Docs: https://developers.payulatam.com/latam/es/docs.html
// ============================================================================

import { BaseGateway } from '../base.gateway';
import type { GatewayConfig, GatewayCapabilities } from '../../core/gateway.interface';

const PAYU_SANDBOX_URL = 'https://sandbox.api.payulatam.com/payments-api/4.0/service.cgi';
const PAYU_PRODUCTION_URL = 'https://api.payulatam.com/payments-api/4.0/service.cgi';

export class PayuGateway extends BaseGateway {
  readonly name = 'payu';

  constructor(config: GatewayConfig) {
    super(config);
  }

  protected getBaseUrl(): string {
    return this.isSandbox() ? PAYU_SANDBOX_URL : PAYU_PRODUCTION_URL;
  }

  protected getDefaultHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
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
      paymentLinks: false,
      webhooks: true,
      voidPayments: true,
    };
  }

  // -------------------------------------------------------------------------
  // TODO: Implementar métodos
  // Ver wompi.gateway.ts para un ejemplo de implementación.
  // PayU usa un modelo diferente basado en "commands" (SUBMIT_TRANSACTION,
  // GET_BANKS_LIST, etc.), lo cual se mapea en los métodos correspondientes.
  // -------------------------------------------------------------------------
}
