// ============================================================================
// Bold — Tipos específicos de la pasarela
// ============================================================================
// Docs: https://developers.bold.co/
// ============================================================================

export interface BoldConfig {
  /** API Key de Bold */
  apiKey: string;
  /** Secret Key de Bold */
  secretKey: string;
  /** Identity type para Bold */
  identityType?: string;
}

export interface BoldPaymentResponse {
  payment_id: string;
  status: BoldPaymentStatus;
  amount: {
    total: number;
    currency: string;
    tip: number;
    taxes: number;
  };
  description: string;
  reference: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
}

export type BoldPaymentStatus =
  | 'created'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'refunded';

export interface BoldPaymentLinkResponse {
  payment_link_id: string;
  url: string;
  status: string;
  created_at: string;
  expires_at: string;
}
