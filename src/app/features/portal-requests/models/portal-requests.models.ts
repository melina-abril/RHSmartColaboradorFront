import { BadgeTone } from '../../../shared/components/status-badge';

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PortalRequest {
  id: string;
  number: string;
  type: string;
  submittedAt: string;
  startDate: string;
  endDate: string;
  status: RequestStatus;
  resolvedAt: string | null;
  resolution: string | null;
  rejectionReason: string | null;
}

export interface RequestsResponse {
  items: PortalRequest[];
  nextCursor: string | null;
}

export interface RequestFormAccess {
  url: string;
}

export const REQUEST_STATUS: Record<RequestStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pendiente', tone: 'warning' },
  APPROVED: { label: 'Aprobada', tone: 'success' },
  REJECTED: { label: 'Rechazada', tone: 'danger' },
};
