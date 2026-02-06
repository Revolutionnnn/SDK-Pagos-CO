// ============================================================================
// Helpers — Funciones utilitarias genéricas
// ============================================================================

import type { Result, SDKError } from '../core/types';
import { PaymentSDKError } from '../errors';

/**
 * Crea un Result exitoso
 */
export function ok<T>(data: T): Result<T> {
  return { success: true, data };
}

/**
 * Crea un Result con error
 */
export function fail<T>(error: SDKError): Result<T> {
  return { success: false, error };
}

/**
 * Crea un Result con error a partir de un PaymentSDKError
 */
export function failFromError<T>(error: PaymentSDKError): Result<T> {
  return { success: false, error: error.toJSON() };
}

/**
 * Genera un ID único simple (no criptográfico)
 */
export function generateId(prefix = 'sdk'): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Convierte un monto de centavos a formato de moneda legible
 */
export function formatCurrency(amountInCents: number, currency: string): string {
  const amount = amountInCents / 100;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'COP' ? 0 : 2,
  }).format(amount);
}

/**
 * Deep merge de dos objetos (útil para configs)
 */
export function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target };

  for (const key of Object.keys(source) as Array<keyof T>) {
    const sourceValue = source[key];
    const targetValue = target[key];

    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue) &&
      targetValue &&
      typeof targetValue === 'object' &&
      !Array.isArray(targetValue)
    ) {
      result[key] = deepMerge(
        targetValue as Record<string, unknown>,
        sourceValue as Record<string, unknown>,
      ) as T[keyof T];
    } else if (sourceValue !== undefined) {
      result[key] = sourceValue as T[keyof T];
    }
  }

  return result;
}
