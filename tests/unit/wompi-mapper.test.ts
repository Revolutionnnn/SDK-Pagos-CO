import { describe, it, expect } from 'vitest';
import { mapWompiTransaction, mapWompiBanks, mapWompiToken } from '../../src/gateways/wompi/wompi.mapper';
import type { WompiTransactionResponse, WompiBankListResponse, WompiTokenResponse } from '../../src/gateways/wompi/wompi.types';

describe('Wompi Mapper', () => {
  describe('mapWompiTransaction', () => {
    it('debe mapear una transacción aprobada correctamente', () => {
      const wompiResponse: WompiTransactionResponse = {
        data: {
          id: 'tx_abc123',
          created_at: '2026-01-15T10:00:00.000Z',
          amount_in_cents: 5000000,
          reference: 'order-001',
          currency: 'COP',
          payment_method_type: 'CARD',
          payment_method: { type: 'CARD', extra: {} },
          status: 'APPROVED',
          status_message: null,
          customer_email: 'test@example.com',
          redirect_url: null,
          payment_link_id: null,
        },
      };

      const transaction = mapWompiTransaction(wompiResponse);

      expect(transaction.id).toBe('tx_abc123');
      expect(transaction.gateway).toBe('wompi');
      expect(transaction.status).toBe('APPROVED');
      expect(transaction.amount.amount).toBe(5000000);
      expect(transaction.amount.currency).toBe('COP');
      expect(transaction.paymentMethod).toBe('CARD');
      expect(transaction.reference).toBe('order-001');
      expect(transaction.customer?.email).toBe('test@example.com');
    });

    it('debe mapear una transacción pendiente', () => {
      const wompiResponse: WompiTransactionResponse = {
        data: {
          id: 'tx_pending',
          created_at: '2026-01-15T10:00:00.000Z',
          amount_in_cents: 100000,
          reference: 'order-002',
          currency: 'COP',
          payment_method_type: 'PSE',
          payment_method: { type: 'PSE' },
          status: 'PENDING',
          status_message: 'Pendiente confirmación bancaria',
          customer_email: 'user@example.com',
          redirect_url: 'https://example.com/return',
          payment_link_id: null,
        },
      };

      const transaction = mapWompiTransaction(wompiResponse);

      expect(transaction.status).toBe('PENDING');
      expect(transaction.paymentMethod).toBe('PSE');
      expect(transaction.statusMessage).toBe('Pendiente confirmación bancaria');
    });
  });

  describe('mapWompiBanks', () => {
    it('debe mapear la lista de bancos correctamente', () => {
      const response: WompiBankListResponse = {
        data: [
          { financial_institution_code: '1007', financial_institution_name: 'Bancolombia' },
          { financial_institution_code: '1051', financial_institution_name: 'Davivienda' },
          { financial_institution_code: '1001', financial_institution_name: 'Bogotá' },
        ],
      };

      const banks = mapWompiBanks(response);

      expect(banks).toHaveLength(3);
      expect(banks[0]!.code).toBe('1007');
      expect(banks[0]!.name).toBe('Bancolombia');
    });
  });

  describe('mapWompiToken', () => {
    it('debe mapear un token de tarjeta correctamente', () => {
      const response: WompiTokenResponse = {
        data: {
          id: 'tok_test_abc',
          created_at: '2026-01-15T10:00:00.000Z',
          brand: 'VISA',
          name: 'VISA-4242',
          last_four: '4242',
          bin: '424242',
          exp_year: '28',
          exp_month: '12',
          card_holder: 'Juan Pérez',
          expires_at: '2026-02-15T10:00:00.000Z',
        },
      };

      const token = mapWompiToken(response);

      expect(token.token).toBe('tok_test_abc');
      expect(token.lastFourDigits).toBe('4242');
      expect(token.brand).toBe('VISA');
    });
  });
});
