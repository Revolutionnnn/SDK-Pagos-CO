// ============================================================================
// ePayco — Mapper
// ============================================================================

import type { Transaction, TransactionStatus, Bank, CardToken } from '../../core/types';
import type { EpaycoTransactionResponse, EpaycoBankListResponse, EpaycoTokenResponse } from './epayco.types';

const STATUS_MAP: Record<string, TransactionStatus> = {
  Aceptada: 'APPROVED',
  Rechazada: 'DECLINED',
  Pendiente: 'PENDING',
  Fallida: 'ERROR',
  Reversada: 'REFUNDED',
  Abandonada: 'EXPIRED',
};

export function mapEpaycoTransaction(response: EpaycoTransactionResponse): Transaction {
  const data = response.data;

  return {
    id: data.ref_payco,
    gatewayTransactionId: data.ref_payco,
    gateway: 'epayco',
    status: STATUS_MAP[data.respuesta] ?? 'ERROR',
    amount: {
      amount: Math.round(parseFloat(data.valor) * 100),
      currency: data.moneda === 'COP' ? 'COP' : 'USD',
    },
    paymentMethod: data.franquicia ? 'CARD' : 'CUSTOM',
    reference: data.factura,
    description: data.descripcion,
    customer: {
      email: data.email_buyer,
      fullName: '',
    },
    createdAt: new Date(data.fecha),
    updatedAt: new Date(data.fecha),
    authorizationCode: data.autorizacion,
    statusMessage: data.respuesta,
  };
}

export function mapEpaycoBanks(response: EpaycoBankListResponse): Bank[] {
  return response.data.map((bank) => ({
    code: bank.bankCode,
    name: bank.bankName,
  }));
}

export function mapEpaycoToken(response: EpaycoTokenResponse): CardToken {
  return {
    token: response.data.id,
    lastFourDigits: response.data.mask.slice(-4),
    brand: response.data.franchise,
  };
}
