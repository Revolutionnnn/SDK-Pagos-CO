// ============================================================================
// Wompi — Tipos específicos de la pasarela
// ============================================================================
// Estos tipos representan los DTOs de la API de Wompi.
// Se usan internamente para comunicarse con la API y luego se mapean
// a los tipos unificados del SDK.
// ============================================================================

export interface WompiConfig {
  /** Clave pública de Wompi */
  publicKey: string;
  /** Clave privada de Wompi (para operaciones del servidor) */
  privateKey?: string;
  /** Clave de eventos para validar webhooks */
  eventsSecret?: string;
  /** Clave de integridad para firmar transacciones */
  integritySecret?: string;
}

// ---------------------------------------------------------------------------
// Responses de la API de Wompi
// ---------------------------------------------------------------------------

export interface WompiTransactionResponse {
  data: {
    id: string;
    created_at: string;
    amount_in_cents: number;
    reference: string;
    currency: string;
    payment_method_type: string;
    payment_method: Record<string, unknown>;
    status: WompiTransactionStatus;
    status_message: string | null;
    customer_email: string;
    redirect_url: string | null;
    payment_link_id: string | null;
  };
}

export type WompiTransactionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR';

export interface WompiTokenResponse {
  data: {
    id: string;
    created_at: string;
    brand: string;
    name: string;
    last_four: string;
    bin: string;
    exp_year: string;
    exp_month: string;
    card_holder: string;
    expires_at: string;
  };
}

export interface WompiBankListResponse {
  data: Array<{
    financial_institution_code: string;
    financial_institution_name: string;
  }>;
}

export interface WompiWebhookPayload {
  event: string;
  data: {
    transaction: WompiTransactionResponse['data'];
  };
  signature: {
    checksum: string;
    properties: string[];
  };
  timestamp: number;
  sent_at: string;
}
