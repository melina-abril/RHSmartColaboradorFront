import { BadgeTone } from '../../../shared/components/status-badge';

/** Estados que expone el servicio de solicitudes para el colaborador. */
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PortalRequestDto {
  id: string;
  type: string;
  submittedAt: string;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
  reviewedAt: string | null;
  decisionReason: string | null;
}

export interface RequestFormAccessDto {
  id: string;
  status: string;
  expiresAt: string;
  url: string;
}

/** Respuesta de la paginación por cursor del backend. */
export interface PortalRequestPage {
  items: PortalRequestDto[];
  nextCursor: string | null;
}

export const REQUEST_STATUS: Record<LeaveStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pendiente', tone: 'warning' },
  APPROVED: { label: 'Aprobada', tone: 'success' },
  REJECTED: { label: 'Rechazada', tone: 'danger' },
};
