// ============================================================================
// Validadores comunes
// ============================================================================

import type { CreatePaymentInput, Money, Customer } from '../core/types';
import { ValidationError } from '../errors';

/**
 * Valida los datos de un pago antes de enviarlo a la pasarela.
 * Cada pasarela puede agregar validaciones adicionales.
 */
export function validatePaymentInput(input: CreatePaymentInput): void {
  validateMoney(input.amount, 'amount');
  validateCustomer(input.customer);

  if (!input.reference || input.reference.trim().length === 0) {
    throw new ValidationError('La referencia del pago es requerida.', {
      field: 'reference',
    });
  }

  if (!input.paymentMethod || !input.paymentMethod.type) {
    throw new ValidationError('El método de pago es requerido.', {
      field: 'paymentMethod',
    });
  }
}

export function validateMoney(money: Money, fieldName = 'amount'): void {
  if (!money) {
    throw new ValidationError(`El campo "${fieldName}" es requerido.`, {
      field: fieldName,
    });
  }

  if (typeof money.amount !== 'number' || money.amount <= 0) {
    throw new ValidationError(`El monto debe ser un número positivo.`, {
      field: `${fieldName}.amount`,
      value: money.amount,
    });
  }

  if (!Number.isInteger(money.amount)) {
    throw new ValidationError(
      `El monto debe ser un número entero (en centavos). Recibido: ${money.amount}`,
      { field: `${fieldName}.amount`, value: money.amount },
    );
  }

  if (!money.currency || !['COP', 'USD'].includes(money.currency)) {
    throw new ValidationError(`Moneda no soportada: ${money.currency}. Use COP o USD.`, {
      field: `${fieldName}.currency`,
      value: money.currency,
    });
  }
}

export function validateCustomer(customer: Customer): void {
  if (!customer) {
    throw new ValidationError('La información del cliente es requerida.', {
      field: 'customer',
    });
  }

  if (!customer.email || !isValidEmail(customer.email)) {
    throw new ValidationError('El email del cliente no es válido.', {
      field: 'customer.email',
      value: customer.email,
    });
  }

  if (!customer.fullName || customer.fullName.trim().length === 0) {
    throw new ValidationError('El nombre del cliente es requerido.', {
      field: 'customer.fullName',
    });
  }
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/** Verifica que un valor Luhn (tarjeta de crédito) sea válido */
export function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let isEven = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i]!, 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}
