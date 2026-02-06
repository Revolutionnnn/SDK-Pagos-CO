// ============================================================================
// Bold — Gateway Adapter
// ============================================================================
// Adaptador para la pasarela de pagos Bold.
// Docs: https://developers.bold.co/
// ============================================================================

import { BaseGateway } from '../base.gateway';
import type { GatewayConfig, GatewayCapabilities } from '../../core/gateway.interface';

const BOLD_SANDBOX_URL = 'https://api.sandbox.bold.co';
const BOLD_PRODUCTION_URL = 'https://api.bold.co';

export class BoldGateway extends BaseGateway {
  readonly name = 'bold';

  constructor(config: GatewayConfig) {
    super(config);
  }

  protected getBaseUrl(): string {
    return this.isSandbox() ? BOLD_SANDBOX_URL : BOLD_PRODUCTION_URL;
  }

  protected getDefaultHeaders(): Record<string, string> {
    return {
      Authorization: `x-api-key ${this.config.privateKey ?? this.config.publicKey}`,
    };
  }

  getCapabilities(): GatewayCapabilities {
    return {
      cardPayments: true,
      pse: true,
      nequi: true,
      cashPayments: false,
      bankTransfers: true,
      tokenization: false,
      subscriptions: false,
      refunds: true,
      partialRefunds: false,
      paymentLinks: true,
      webhooks: true,
      voidPayments: false,
    };
  }

  // -------------------------------------------------------------------------
  // TODO: Implementar métodos
  // Ver wompi.gateway.ts para un ejemplo de implementación.
  // -------------------------------------------------------------------------
}
