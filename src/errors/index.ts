// ============================================================================
// Errores del SDK
// ============================================================================

import type { ErrorCode, SDKError } from '../core/types';

/**
 * Error base del SDK. Todos los errores del SDK extienden de esta clase.
 * Implementa la interfaz SDKError para mantener consistencia.
 */
export class PaymentSDKError extends Error implements SDKError {
  public readonly code: ErrorCode;
  public readonly gatewayErrorCode?: string;
  public readonly gatewayErrorMessage?: string;
  public readonly details?: Record<string, unknown>;

  constructor(params: SDKError) {
    super(params.message);
    this.name = 'PaymentSDKError';
    this.code = params.code;
    this.gatewayErrorCode = params.gatewayErrorCode;
    this.gatewayErrorMessage = params.gatewayErrorMessage;
    this.details = params.details;

    // Mantener el stack trace correcto en V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, PaymentSDKError);
    }
  }

  /** Convierte el error a un objeto SDKError plano */
  toJSON(): SDKError {
    return {
      code: this.code,
      message: this.message,
      gatewayErrorCode: this.gatewayErrorCode,
      gatewayErrorMessage: this.gatewayErrorMessage,
      details: this.details,
    };
  }
}

/**
 * Error de validación — datos inválidos antes de enviar a la pasarela
 */
export class ValidationError extends PaymentSDKError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({ code: 'VALIDATION_ERROR', message, details });
    this.name = 'ValidationError';
  }
}

/**
 * Error de autenticación — claves inválidas o expiradas
 */
export class AuthenticationError extends PaymentSDKError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({ code: 'AUTHENTICATION_ERROR', message, details });
    this.name = 'AuthenticationError';
  }
}

/**
 * Error de red — no se pudo comunicar con la pasarela
 */
export class NetworkError extends PaymentSDKError {
  constructor(message: string, details?: Record<string, unknown>) {
    super({ code: 'NETWORK_ERROR', message, details });
    this.name = 'NetworkError';
  }
}

/**
 * Error de la pasarela — la pasarela respondió con un error
 */
export class GatewayError extends PaymentSDKError {
  constructor(
    message: string,
    gatewayErrorCode?: string,
    gatewayErrorMessage?: string,
    details?: Record<string, unknown>,
  ) {
    super({
      code: 'GATEWAY_ERROR',
      message,
      gatewayErrorCode,
      gatewayErrorMessage,
      details,
    });
    this.name = 'GatewayError';
  }
}

/**
 * Feature no soportada por la pasarela
 */
export class UnsupportedOperationError extends PaymentSDKError {
  constructor(gateway: string, operation: string) {
    super({
      code: 'GATEWAY_ERROR',
      message: `La pasarela "${gateway}" no soporta la operación "${operation}".`,
      details: { gateway, operation },
    });
    this.name = 'UnsupportedOperationError';
  }
}
