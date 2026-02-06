// ============================================================================
// MercadoPago — Mapper
// ============================================================================

import type { Transaction, TransactionStatus, Refund, CardToken } from '../../core/types';
import type {
  MercadoPagoPaymentResponse,
  MercadoPagoStatus,
  MercadoPagoRefundResponse,
  MercadoPagoCardTokenResponse,
} from './mercadopago.types';

const STATUS_MAP: Record<MercadoPagoStatus, TransactionStatus> = {
  pending: 'PENDING',
  approved: 'APPROVED',
  authorized: 'PENDING',
  in_process: 'PENDING',
  in_mediation: 'PENDING',
  rejected: 'DECLINED',
  cancelled: 'VOIDED',
  refunded: 'REFUNDED',
  charged_back: 'REFUNDED',
};

export function mapMercadoPagoPayment(response: MercadoPagoPaymentResponse): Transaction {
  return {
    id: String(response.id),
    gatewayTransactionId: String(response.id),
    gateway: 'mercadopago',
    status: STATUS_MAP[response.status] ?? 'ERROR',
    amount: {
      amount: Math.round(response.transaction_amount * 100),
      currency: response.currency_id === 'COP' ? 'COP' : 'USD',
    },
    paymentMethod: response.payment_type_id === 'credit_card' ? 'CARD' : 'CUSTOM',
    reference: response.external_reference,
    description: response.description,
    customer: {
      email: response.payer.email,
      fullName: '',
      documentType: response.payer.identification?.type as 'CC' | undefined,
      documentNumber: response.payer.identification?.number,
    },
    createdAt: new Date(response.date_created),
    updatedAt: new Date(response.date_last_updated),
    authorizationCode: response.authorization_code ?? undefined,
    statusMessage: response.status_detail,
  };
}

export function mapMercadoPagoRefund(response: MercadoPagoRefundResponse): Refund {
  return {
    id: String(response.id),
    gatewayRefundId: String(response.id),
    transactionId: String(response.payment_id),
    status: response.status === 'approved' ? 'APPROVED' : 'PENDING',
    amount: {
      amount: Math.round(response.amount * 100),
      currency: 'COP',
    },
    createdAt: new Date(response.date_created),
  };
}

export function mapMercadoPagoToken(response: MercadoPagoCardTokenResponse): CardToken {
  return {
    token: response.id,
    lastFourDigits: response.last_four_digits,
    brand: response.payment_method.name,
    expiresAt: new Date(response.date_due),
  };
}
