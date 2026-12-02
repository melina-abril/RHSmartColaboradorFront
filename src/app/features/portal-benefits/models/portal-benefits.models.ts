/** Beneficio asignado al colaborador autenticado. */
export interface Benefit {
  name: string;
  unit: 'DAYS' | 'MONEY';
  assigned: number;
  used: number;
  available: number;
  expiresAt: string | null;
}

/** Respuesta de GET /api/portal/benefits. */
export interface BenefitsResponse {
  referenceDate: string;
  benefits: Benefit[];
}
