// ============================================================================
// PayU — Tipos específicos de la pasarela
// ============================================================================
// Docs: https://developers.payulatam.com/latam/es/docs.html
// ============================================================================

export interface PayuConfig {
  /** API Key de PayU */
  apiKey: string;
  /** API Login de PayU */
  apiLogin: string;
  /** Merchant ID de PayU */
  merchantId: string;
  /** Account ID de PayU */
  accountId: string;
}

export interface PayuTransactionResponse {
  code: string;
  error: string | null;
  transactionResponse: {
    orderId: number;
    transactionId: string;
    state: PayuTransactionState;
    paymentNetworkResponseCode: string;
    paymentNetworkResponseErrorMessage: string | null;
    trazabilityCode: string;
    authorizationCode: string;
    responseCode: string;
    responseMessage: string;
    operationDate: string;
    extraParameters: Record<string, unknown>;
  };
}

export type PayuTransactionState =
  | 'APPROVED'
  | 'DECLINED'
  | 'ERROR'
  | 'EXPIRED'
  | 'PENDING'
  | 'SUBMITTED';

export interface PayuBankListResponse {
  code: string;
  bankListInformation: Array<{
    id: string;
    description: string;
    pseCode: string;
  }>;
}

export interface PayuTokenResponse {
  code: string;
  creditCardToken: {
    creditCardTokenId: string;
    maskedNumber: string;
    paymentMethod: string;
    name: string;
  };
}
