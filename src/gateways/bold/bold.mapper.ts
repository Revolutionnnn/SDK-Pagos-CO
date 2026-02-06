// ============================================================================
// Bold — Mapper
// ============================================================================

import type { Transaction, TransactionStatus, PaymentLink } from '../../core/types';
import type { BoldPaymentResponse, BoldPaymentStatus, BoldPaymentLinkResponse } from './bold.types';

const STATUS_MAP: Record<BoldPaymentStatus, TransactionStatus> = {
  created: 'PENDING',
  pending: 'PENDING',
  approved: 'APPROVED',
  rejected: 'DECLINED',
  cancelled: 'VOIDED',
  refunded: 'REFUNDED',
};

export function mapBoldPayment(response: BoldPaymentResponse): Transaction {
  return {
    id: response.payment_id,
    gatewayTransactionId: response.payment_id,
    gateway: 'bold',
    status: STATUS_MAP[response.status] ?? 'ERROR',
    amount: {
      amount: Math.round(response.amount.total * 100),
      currency: response.amount.currency === 'COP' ? 'COP' : 'USD',
    },
    paymentMethod: 'CUSTOM',
    reference: response.reference,
    description: response.description,
    createdAt: new Date(response.created_at),
    updatedAt: new Date(response.updated_at),
  };
}

export function mapBoldPaymentLink(response: BoldPaymentLinkResponse): PaymentLink {
  return {
    id: response.payment_link_id,
    url: response.url,
    status: response.status === 'active' ? 'ACTIVE' : 'EXPIRED',
    createdAt: new Date(response.created_at),
    expiresAt: new Date(response.expires_at),
  };
}
