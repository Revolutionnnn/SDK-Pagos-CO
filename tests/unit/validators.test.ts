import { describe, it, expect } from 'vitest';
import {
  validatePaymentInput,
  validateMoney,
  validateCustomer,
  isValidEmail,
  isValidLuhn,
} from '../../src/utils/validators';
import { ValidationError } from '../../src/errors';
import type { CreatePaymentInput, Money, Customer } from '../../src/core/types';

describe('Validators', () => {
  describe('validateMoney', () => {
    it('debe aceptar un monto válido en COP', () => {
      const money: Money = { amount: 50000_00, currency: 'COP' };
      expect(() => validateMoney(money)).not.toThrow();
    });

    it('debe rechazar un monto negativo', () => {
      const money: Money = { amount: -100, currency: 'COP' };
      expect(() => validateMoney(money)).toThrow(ValidationError);
    });

    it('debe rechazar un monto decimal (no en centavos)', () => {
      const money: Money = { amount: 100.50, currency: 'COP' };
      expect(() => validateMoney(money)).toThrow(ValidationError);
    });

    it('debe rechazar una moneda no soportada', () => {
      const money = { amount: 100, currency: 'EUR' } as Money;
      expect(() => validateMoney(money)).toThrow(ValidationError);
    });
  });

  describe('validateCustomer', () => {
    it('debe aceptar un cliente válido', () => {
      const customer: Customer = {
        email: 'test@example.com',
        fullName: 'Juan Pérez',
      };
      expect(() => validateCustomer(customer)).not.toThrow();
    });

    it('debe rechazar un email inválido', () => {
      const customer: Customer = {
        email: 'invalid-email',
        fullName: 'Juan Pérez',
      };
      expect(() => validateCustomer(customer)).toThrow(ValidationError);
    });

    it('debe rechazar un nombre vacío', () => {
      const customer: Customer = {
        email: 'test@example.com',
        fullName: '',
      };
      expect(() => validateCustomer(customer)).toThrow(ValidationError);
    });
  });

  describe('isValidEmail', () => {
    it('debe validar emails correctos', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co')).toBe(true);
    });

    it('debe rechazar emails inválidos', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
    });
  });

  describe('isValidLuhn', () => {
    it('debe validar números de tarjeta válidos', () => {
      // Visa test card
      expect(isValidLuhn('4242424242424242')).toBe(true);
      // Mastercard test card
      expect(isValidLuhn('5500000000000004')).toBe(true);
    });

    it('debe rechazar números de tarjeta inválidos', () => {
      expect(isValidLuhn('1234567890123456')).toBe(false);
      expect(isValidLuhn('0000000000000000')).toBe(true); // Luhn válido
      expect(isValidLuhn('123')).toBe(false); // Muy corto
    });
  });

  describe('validatePaymentInput', () => {
    const validInput: CreatePaymentInput = {
      amount: { amount: 50000_00, currency: 'COP' },
      paymentMethod: {
        type: 'CARD',
        card: {
          token: 'tok_test_123',
          holderName: 'Juan Pérez',
          expirationMonth: '12',
          expirationYear: '2028',
          installments: 1,
        },
      },
      reference: 'order-001',
      description: 'Compra de prueba',
      customer: {
        email: 'juan@example.com',
        fullName: 'Juan Pérez',
      },
    };

    it('debe aceptar un input válido', () => {
      expect(() => validatePaymentInput(validInput)).not.toThrow();
    });

    it('debe rechazar sin referencia', () => {
      expect(() =>
        validatePaymentInput({ ...validInput, reference: '' }),
      ).toThrow(ValidationError);
    });
  });
});
