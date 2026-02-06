// ============================================================================
// MercadoPago — Tipos específicos de la pasarela
// ============================================================================
// Docs: https://www.mercadopago.com.co/developers/es/reference
// ============================================================================

export interface MercadoPagoConfig {
  /** Access Token de MercadoPago */
  accessToken: string;
  /** Public Key de MercadoPago */
  publicKey: string;
}

export interface MercadoPagoPaymentResponse {
  id: number;
  status: MercadoPagoStatus;
  status_detail: string;
  transaction_amount: number;
  currency_id: string;
  description: string;
  payment_method_id: string;
  payment_type_id: string;
  payer: {
    email: string;
    identification: {
      type: string;
      number: string;
    };
  };
  external_reference: string;
  date_created: string;
  date_last_updated: string;
  authorization_code: string | null;
}

export type MercadoPagoStatus =
  | 'pending'
  | 'approved'
  | 'authorized'
  | 'in_process'
  | 'in_mediation'
  | 'rejected'
  | 'cancelled'
  | 'refunded'
  | 'charged_back';

export interface MercadoPagoRefundResponse {
  id: number;
  payment_id: number;
  amount: number;
  status: string;
  date_created: string;
}

export interface MercadoPagoCardTokenResponse {
  id: string;
  last_four_digits: string;
  payment_method: {
    id: string;
    name: string;
  };
  date_due: string;
}
