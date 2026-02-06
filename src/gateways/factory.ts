// ============================================================================
// Gateway Factory — Crea instancias de pasarelas de pago
// ============================================================================
// Patrón Factory que permite instanciar cualquier pasarela soportada
// con una sola función y configuración unificada.
// ============================================================================

import type { PaymentGateway, GatewayConfig } from '../core/gateway.interface';
import { WompiGateway } from './wompi';
import { EpaycoGateway } from './epayco';
import { PayuGateway } from './payu';
import { MercadoPagoGateway } from './mercadopago';
import { BoldGateway } from './bold';

/** Nombres de pasarelas soportadas */
export type GatewayName = 'wompi' | 'epayco' | 'payu' | 'mercadopago' | 'bold';

/** Registry interno de constructores de gateways */
type GatewayConstructor = new (config: GatewayConfig) => PaymentGateway;

const GATEWAY_REGISTRY: Record<GatewayName, GatewayConstructor> = {
  wompi: WompiGateway,
  epayco: EpaycoGateway,
  payu: PayuGateway,
  mercadopago: MercadoPagoGateway,
  bold: BoldGateway,
};

/**
 * Crea una instancia de una pasarela de pago.
 *
 * @param name - Nombre de la pasarela ('wompi' | 'epayco' | 'payu' | 'mercadopago' | 'bold')
 * @param config - Configuración de la pasarela
 * @returns Instancia de PaymentGateway
 *
 * @example
 * ```typescript
 * import { createGateway } from 'sdk-pagos-colombia';
 *
 * // Crear gateway de Wompi
 * const wompi = createGateway('wompi', {
 *   publicKey: 'pub_test_...',
 *   privateKey: 'prv_test_...',
 *   environment: 'sandbox',
 * });
 *
 * // Crear gateway de ePayco
 * const epayco = createGateway('epayco', {
 *   publicKey: 'tu_public_key',
 *   privateKey: 'tu_private_key',
 *   environment: 'production',
 *   options: { customerId: '12345' },
 * });
 * ```
 */
export function createGateway(name: GatewayName, config: GatewayConfig): PaymentGateway {
  const Constructor = GATEWAY_REGISTRY[name];

  if (!Constructor) {
    const supported = Object.keys(GATEWAY_REGISTRY).join(', ');
    throw new Error(
      `Pasarela "${name}" no soportada. Pasarelas disponibles: ${supported}`,
    );
  }

  return new Constructor(config);
}

/**
 * Registra una pasarela personalizada en el SDK.
 * Útil para agregar pasarelas que no están incluidas por defecto.
 *
 * @example
 * ```typescript
 * import { registerGateway, BaseGateway } from 'sdk-pagos-colombia';
 *
 * class MyCustomGateway extends BaseGateway {
 *   readonly name = 'custom';
 *   // ... implementar métodos
 * }
 *
 * registerGateway('custom', MyCustomGateway);
 * const gateway = createGateway('custom', config);
 * ```
 */
export function registerGateway(name: string, constructor: GatewayConstructor): void {
  (GATEWAY_REGISTRY as Record<string, GatewayConstructor>)[name] = constructor;
}

/**
 * Lista las pasarelas disponibles (incluyendo las registradas manualmente).
 */
export function listAvailableGateways(): string[] {
  return Object.keys(GATEWAY_REGISTRY);
}
