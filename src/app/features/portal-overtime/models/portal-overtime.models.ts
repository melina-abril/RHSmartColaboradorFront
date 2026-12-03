import { BadgeTone } from '../../../shared/components/status-badge';

export type PortalOvertimeStatus = 'PLANNED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
export type PortalOvertimeEntryType = 'PLANNED' | 'WORKED';

export interface PortalOvertimeItemDto {
  id: string;
  workDate: string;
  startTime: string | null;
  endTime: string | null;
  entryType: PortalOvertimeEntryType;
  durationHours: number;
  status: PortalOvertimeStatus;
  availableHours: number;
  decisionReason: string | null;
}

export interface PortalOvertimeListDto {
  items: PortalOvertimeItemDto[];
  nextCursor: string | null;
  count: number;
  availableHours: number;
  pendingReviewHours: number;
  plannedHours: number;
}

export interface PortalOvertimeRequest {
  entryType: PortalOvertimeEntryType;
  workDate: string;
  startTime: string;
  endTime: string;
  reason: string;
  requestedBy: string;
}

export interface PortalRealHoursRequest {
  startTime: string;
  endTime: string;
}

export const OVERTIME_STATUS: Record<PortalOvertimeStatus, { label: string; tone: BadgeTone }> = {
  PLANNED: { label: 'Previstas', tone: 'info' },
  PENDING_REVIEW: { label: 'Pendiente de revisión', tone: 'warning' },
  APPROVED: { label: 'Aprobadas', tone: 'success' },
  REJECTED: { label: 'Rechazadas', tone: 'danger' },
};
