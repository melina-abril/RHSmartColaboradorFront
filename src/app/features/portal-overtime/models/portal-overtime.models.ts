import { BadgeTone } from '../../../shared/components/status-badge';

export type OvertimeType = 'PLANNED' | 'WORKED';
export type OvertimeStatus = 'PLANNED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface OvertimeRecord {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  type: OvertimeType;
  durationHours: number;
  status: OvertimeStatus;
  reason: string;
  requestedBy: string;
  rejectionReason: string | null;
}

export interface OvertimeList {
  items: OvertimeRecord[];
  availableHours: number;
  pendingHours: number;
  plannedHours: number;
}

export interface CreateOvertimeRequest {
  type: OvertimeType;
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
  requestedBy: string;
}

export interface CompleteOvertimeRequest {
  startTime: string;
  endTime: string;
}

export const OVERTIME_STATUS: Record<OvertimeStatus, { label: string; tone: BadgeTone }> = {
  PLANNED: { label: 'Previstas', tone: 'info' },
  PENDING: { label: 'Pendiente de revisión', tone: 'warning' },
  APPROVED: { label: 'Aprobadas', tone: 'success' },
  REJECTED: { label: 'Rechazadas', tone: 'danger' },
};
