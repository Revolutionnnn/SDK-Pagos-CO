// ============================================================================
// Logger por defecto del SDK
// ============================================================================

import type { Logger } from '../core/gateway.interface';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'silent';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4,
};

/**
 * Logger por defecto del SDK.
 * Usa console.log con prefijos, pero se puede reemplazar con cualquier
 * logger que implemente la interfaz Logger (winston, pino, etc.)
 */
export class DefaultLogger implements Logger {
  private readonly level: number;
  private readonly prefix: string;

  constructor(level: LogLevel = 'warn', prefix = '[sdk-pagos]') {
    this.level = LOG_LEVELS[level];
    this.prefix = prefix;
  }

  debug(message: string, data?: unknown): void {
    if (this.level <= LOG_LEVELS.debug) {
      console.debug(`${this.prefix} [DEBUG] ${message}`, data ?? '');
    }
  }

  info(message: string, data?: unknown): void {
    if (this.level <= LOG_LEVELS.info) {
      console.info(`${this.prefix} [INFO] ${message}`, data ?? '');
    }
  }

  warn(message: string, data?: unknown): void {
    if (this.level <= LOG_LEVELS.warn) {
      console.warn(`${this.prefix} [WARN] ${message}`, data ?? '');
    }
  }

  error(message: string, data?: unknown): void {
    if (this.level <= LOG_LEVELS.error) {
      console.error(`${this.prefix} [ERROR] ${message}`, data ?? '');
    }
  }
}

/** Logger nulo — no imprime nada (útil para tests) */
export class NullLogger implements Logger {
  debug(): void { /* noop */ }
  info(): void { /* noop */ }
  warn(): void { /* noop */ }
  error(): void { /* noop */ }
}
