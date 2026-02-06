// ============================================================================
// Wompi — Mapper (DTO de la pasarela → Tipos unificados del SDK)
// ============================================================================
// Cada pasarela tiene su mapper que convierte los DTOs de su API
// a los tipos unificados del SDK. Esto mantiene la lógica de transformación
// aislada y testeable.
// ============================================================================

import type { Transaction, TransactionStatus, Bank, CardToken, WebhookEvent } from '../../core/types';
import type {
  WompiTransactionResponse,
  WompiTransactionStatus,
  WompiBankListResponse,
  WompiTokenResponse,
  WompiWebhookPayload,
} from './wompi.types';

const STATUS_MAP: Record<WompiTransactionStatus, TransactionStatus> = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
  VOIDED: 'VOIDED',
  ERROR: 'ERROR',
};

export function mapWompiTransaction(response: WompiTransactionResponse): Transaction {
  const data = response.data;

  return {
    id: data.id,
    gatewayTransactionId: data.id,
    gateway: 'wompi',
    status: STATUS_MAP[data.status] ?? 'ERROR',
    amount: {
      amount: data.amount_in_cents,
      currency: data.currency === 'COP' ? 'COP' : 'USD',
    },
    paymentMethod: mapPaymentMethodType(data.payment_method_type),
    reference: data.reference,
    customer: {
      email: data.customer_email,
      fullName: '',
    },
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.created_at),
    statusMessage: data.status_message ?? undefined,
    metadata: {
      payment_method: data.payment_method,
      payment_link_id: data.payment_link_id,
    },
  };
}

export function mapWompiBanks(response: WompiBankListResponse): Bank[] {
  return response.data.map((bank) => ({
    code: bank.financial_institution_code,
    name: bank.financial_institution_name,
  }));
}

export function mapWompiToken(response: WompiTokenResponse): CardToken {
  return {
    token: response.data.id,
    lastFourDigits: response.data.last_four,
    brand: response.data.brand,
    expiresAt: new Date(response.data.expires_at),
    metadata: {
      bin: response.data.bin,
      cardHolder: response.data.card_holder,
    },
  };
}

export function mapWompiWebhook(payload: WompiWebhookPayload): WebhookEvent {
  const transaction = mapWompiTransaction({ data: payload.data.transaction });

  return {
    type: mapWebhookEventType(payload.event, transaction.status),
    timestamp: new Date(payload.sent_at),
    data: transaction,
    gateway: 'wompi',
    rawPayload: payload,
  };
}

function mapPaymentMethodType(type: string): Transaction['paymentMethod'] {
  const map: Record<string, Transaction['paymentMethod']> = {
    CARD: 'CARD',
    PSE: 'PSE',
    NEQUI: 'NEQUI',
    BANCOLOMBIA_TRANSFER: 'BANCOLOMBIA_TRANSFER',
    BANCOLOMBIA_QR: 'BANCOLOMBIA_QR',
  };
  return map[type] ?? 'CUSTOM';
}

function mapWebhookEventType(event: string, status: TransactionStatus): WebhookEvent['type'] {
  if (event.includes('transaction')) {
    switch (status) {
      case 'APPROVED': return 'payment.approved';
      case 'DECLINED': return 'payment.declined';
      case 'VOIDED': return 'payment.voided';
      case 'EXPIRED': return 'payment.expired';
      default: return 'payment.declined';
    }
  }
  return 'payment.declined';
}
