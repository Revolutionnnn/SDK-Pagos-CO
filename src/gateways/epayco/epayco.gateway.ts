// ============================================================================
// ePayco — Gateway Adapter
// ============================================================================
// Adaptador para la pasarela de pagos ePayco.
// Docs: https://docs.epayco.co/
// ============================================================================

import { BaseGateway } from '../base.gateway';
import type { GatewayConfig, GatewayCapabilities } from '../../core/gateway.interface';
import type {
  CreatePaymentInput,
  Transaction,
  Result,
  TokenizeCardInput,
  CardToken,
  Bank,
} from '../../core/types';

const EPAYCO_SANDBOX_URL = 'https://apify.epayco.co';
const EPAYCO_PRODUCTION_URL = 'https://apify.epayco.co';

export class EpaycoGateway extends BaseGateway {
  readonly name = 'epayco';

  constructor(config: GatewayConfig) {
    super(config);
  }

  protected getBaseUrl(): string {
    return this.isSandbox() ? EPAYCO_SANDBOX_URL : EPAYCO_PRODUCTION_URL;
  }

  protected getDefaultHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
    };
  }

  getCapabilities(): GatewayCapabilities {
    return {
      cardPayments: true,
      pse: true,
      nequi: true,
      cashPayments: true,
      bankTransfers: false,
      tokenization: true,
      subscriptions: true,
      refunds: true,
      partialRefunds: false,
      paymentLinks: false,
      webhooks: true,
      voidPayments: false,
    };
  }

  // -------------------------------------------------------------------------
  // TODO: Implementar métodos
  // -------------------------------------------------------------------------
  // Cada método debe:
  // 1. Validar los inputs
  // 2. Construir el request para la API de ePayco
  // 3. Enviar la petición HTTP
  // 4. Mapear la respuesta con el mapper
  // 5. Retornar un Result<T>
  //
  // Ver wompi.gateway.ts para un ejemplo de implementación.
  // -------------------------------------------------------------------------
}
