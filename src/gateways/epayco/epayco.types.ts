// ============================================================================
// ePayco — Tipos específicos de la pasarela
// ============================================================================
// DTOs de la API de ePayco.
// Docs: https://docs.epayco.co/
// ============================================================================

export interface EpaycoConfig {
  /** Clave pública de ePayco */
  publicKey: string;
  /** Clave privada de ePayco */
  privateKey: string;
  /** Customer ID de ePayco */
  customerId: string;
  /** P_KEY de ePayco */
  pKey?: string;
}

export interface EpaycoTransactionResponse {
  success: boolean;
  data: {
    ref_payco: string;
    factura: string;
    estado: string;
    respuesta: string;
    valor: string;
    moneda: string;
    descripcion: string;
    fecha: string;
    ip: string;
    franquicia: string;
    autorizacion: string;
    email_buyer: string;
  };
}

export interface EpaycoTokenResponse {
  success: boolean;
  data: {
    id: string;
    mask: string;
    franchise: string;
    customer_id: string;
  };
}

export interface EpaycoBankListResponse {
  success: boolean;
  data: Array<{
    bankCode: string;
    bankName: string;
  }>;
}
