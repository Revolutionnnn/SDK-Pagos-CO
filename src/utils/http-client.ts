// ============================================================================
// HTTP Client — Abstracción del cliente HTTP
// ============================================================================
// Cliente HTTP minimalista usando fetch nativo (Node 18+).
// Incluye manejo de reintentos con backoff exponencial.
// ============================================================================

import type { RetryConfig, Logger } from '../core/gateway.interface';
import { NetworkError, GatewayError } from '../errors';

export interface HttpRequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
}

export interface HttpResponse<T = unknown> {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: T;
}

const DEFAULT_TIMEOUT = 30_000;
const DEFAULT_RETRY: RetryConfig = { maxRetries: 2, baseDelay: 1000 };

/**
 * Cliente HTTP reutilizable con reintentos y timeout.
 * Usa fetch nativo de Node 18+.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly timeout: number;
  private readonly retryConfig: RetryConfig;
  private readonly logger?: Logger;

  constructor(config: {
    baseUrl: string;
    headers?: Record<string, string>;
    timeout?: number;
    retries?: RetryConfig;
    logger?: Logger;
  }) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...config.headers,
    };
    this.timeout = config.timeout ?? DEFAULT_TIMEOUT;
    this.retryConfig = config.retries ?? DEFAULT_RETRY;
    this.logger = config.logger;
  }

  async request<T>(config: HttpRequestConfig): Promise<HttpResponse<T>> {
    const url = config.url.startsWith('http') ? config.url : `${this.baseUrl}${config.url}`;
    const headers = { ...this.defaultHeaders, ...config.headers };
    const timeout = config.timeout ?? this.timeout;

    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.retryConfig.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          const delay = this.retryConfig.baseDelay * Math.pow(2, attempt - 1);
          this.logger?.warn(`Reintento ${attempt}/${this.retryConfig.maxRetries} en ${delay}ms`);
          await this.sleep(delay);
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        this.logger?.debug(`${config.method} ${url}`, {
          headers: this.sanitizeHeaders(headers),
          body: config.body,
        });

        const response = await fetch(url, {
          method: config.method,
          headers,
          body: config.body ? JSON.stringify(config.body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
          responseHeaders[key] = value;
        });

        const contentType = response.headers.get('content-type') ?? '';
        const data = contentType.includes('application/json')
          ? ((await response.json()) as T)
          : ((await response.text()) as unknown as T);

        this.logger?.debug(`Response ${response.status}`, { data });

        return {
          status: response.status,
          statusText: response.statusText,
          headers: responseHeaders,
          data,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (lastError.name === 'AbortError') {
          throw new NetworkError(`Timeout después de ${timeout}ms al conectar con ${url}`, {
            url,
            timeout,
          });
        }

        // Solo reintentar en errores de red, no en errores de la pasarela
        if (attempt === this.retryConfig.maxRetries) {
          break;
        }
      }
    }

    throw new NetworkError(
      `Error de red al conectar con ${url}: ${lastError?.message ?? 'Unknown'}`,
      { url, originalError: lastError?.message },
    );
  }

  // Métodos de conveniencia
  async get<T>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'GET', url, headers });
  }

  async post<T>(
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
  ): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'POST', url, body, headers });
  }

  async put<T>(
    url: string,
    body?: unknown,
    headers?: Record<string, string>,
  ): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'PUT', url, body, headers });
  }

  async delete<T>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>> {
    return this.request<T>({ method: 'DELETE', url, headers });
  }

  // Helpers privados
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized = { ...headers };
    const sensitiveKeys = ['authorization', 'x-api-key', 'x-private-key'];
    for (const key of Object.keys(sanitized)) {
      if (sensitiveKeys.includes(key.toLowerCase())) {
        sanitized[key] = '***REDACTED***';
      }
    }
    return sanitized;
  }
}
