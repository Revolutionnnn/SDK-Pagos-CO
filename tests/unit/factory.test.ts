import { describe, it, expect } from 'vitest';
import { createGateway, listAvailableGateways, registerGateway } from '../../src/gateways/factory';

describe('Gateway Factory', () => {
  it('debe crear una instancia de WompiGateway', () => {
    const gateway = createGateway('wompi', {
      publicKey: 'pub_test_123',
      privateKey: 'prv_test_456',
      environment: 'sandbox',
    });

    expect(gateway).toBeDefined();
    expect(gateway.name).toBe('wompi');
  });

  it('debe crear una instancia de EpaycoGateway', () => {
    const gateway = createGateway('epayco', {
      publicKey: 'pk_test_123',
      environment: 'sandbox',
    });

    expect(gateway).toBeDefined();
    expect(gateway.name).toBe('epayco');
  });

  it('debe crear una instancia de PayuGateway', () => {
    const gateway = createGateway('payu', {
      publicKey: 'api_key_test',
      environment: 'sandbox',
    });

    expect(gateway).toBeDefined();
    expect(gateway.name).toBe('payu');
  });

  it('debe crear una instancia de MercadoPagoGateway', () => {
    const gateway = createGateway('mercadopago', {
      publicKey: 'pk_test_123',
      privateKey: 'access_token_test',
      environment: 'sandbox',
    });

    expect(gateway).toBeDefined();
    expect(gateway.name).toBe('mercadopago');
  });

  it('debe crear una instancia de BoldGateway', () => {
    const gateway = createGateway('bold', {
      publicKey: 'api_key_test',
      environment: 'sandbox',
    });

    expect(gateway).toBeDefined();
    expect(gateway.name).toBe('bold');
  });

  it('debe lanzar error con pasarela no soportada', () => {
    expect(() =>
      createGateway('noexiste' as any, {
        publicKey: 'test',
        environment: 'sandbox',
      }),
    ).toThrow('no soportada');
  });

  it('debe listar todas las pasarelas disponibles', () => {
    const gateways = listAvailableGateways();

    expect(gateways).toContain('wompi');
    expect(gateways).toContain('epayco');
    expect(gateways).toContain('payu');
    expect(gateways).toContain('mercadopago');
    expect(gateways).toContain('bold');
  });

  it('debe retornar capacidades del gateway', () => {
    const gateway = createGateway('wompi', {
      publicKey: 'pub_test_123',
      environment: 'sandbox',
    });

    const capabilities = gateway.getCapabilities();

    expect(capabilities.cardPayments).toBe(true);
    expect(capabilities.pse).toBe(true);
    expect(capabilities.nequi).toBe(true);
    expect(typeof capabilities.subscriptions).toBe('boolean');
  });
});
