/** Respuestas de GET /api/portal/benefits. Los importes monetarios llegan como strings. */
export interface PortalDayBenefitDto {
  id: string;
  name: string;
  unit: 'DAYS';
  bagCode: string | null;
  assigned: number;
  used: number;
  available: number;
  expiresOn: string | null;
}

export interface PortalMoneyBenefitDto {
  id: string;
  name: string;
  unit: 'MONEY';
  bagCode: null;
  assigned: string;
  used: string;
  available: string;
  currency: string;
  originMonth: string;
  expiresOn: null;
}

export type PortalBenefitDto = PortalDayBenefitDto | PortalMoneyBenefitDto;

export interface PortalBenefitSummaryDto {
  category: 'VACATION' | 'STUDY' | 'MOVING';
  name: string;
  assigned: number;
  used: number;
  available: number;
  usedPercentage: number;
  expiresOn: string | null;
}

export interface PortalBenefitsDto {
  asOf: string;
  summary: PortalBenefitSummaryDto[];
  items: PortalBenefitDto[];
}
