// ============================================================================
// PayU — Mapper
// ============================================================================

import type { Transaction, TransactionStatus, Bank, CardToken } from '../../core/types';
import type { PayuTransactionResponse, PayuTransactionState, PayuBankListResponse, PayuTokenResponse } from './payu.types';

const STATUS_MAP: Record<PayuTransactionState, TransactionStatus> = {
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
  ERROR: 'ERROR',
  EXPIRED: 'EXPIRED',
  PENDING: 'PENDING',
  SUBMITTED: 'PENDING',
};

export function mapPayuTransaction(response: PayuTransactionResponse): Transaction {
  const data = response.transactionResponse;

  return {
    id: data.transactionId,
    gatewayTransactionId: data.transactionId,
    gateway: 'payu',
    status: STATUS_MAP[data.state] ?? 'ERROR',
    amount: {
      amount: 0, // Se necesita del input original
      currency: 'COP',
    },
    paymentMethod: 'CARD',
    reference: String(data.orderId),
    createdAt: new Date(data.operationDate),
    updatedAt: new Date(data.operationDate),
    authorizationCode: data.authorizationCode,
    statusMessage: data.responseMessage,
    metadata: {
      trazabilityCode: data.trazabilityCode,
      responseCode: data.responseCode,
      extraParameters: data.extraParameters,
    },
  };
}

export function mapPayuBanks(response: PayuBankListResponse): Bank[] {
  return response.bankListInformation.map((bank) => ({
    code: bank.pseCode,
    name: bank.description,
  }));
}

export function mapPayuToken(response: PayuTokenResponse): CardToken {
  return {
    token: response.creditCardToken.creditCardTokenId,
    lastFourDigits: response.creditCardToken.maskedNumber.slice(-4),
    brand: response.creditCardToken.paymentMethod,
  };
}
