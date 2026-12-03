import { BadgeTone } from '../../../shared/components/status-badge';

export type HomeBalanceCategory = 'VACATION' | 'STUDY' | 'MOVING';

export interface HomeBalanceDto {
  category: HomeBalanceCategory;
  label: string;
  granted: number | null;
  used: number | null;
  available: number | null;
}

export interface HomeVacationExpiryDto {
  days: number;
  expiresOn: string;
  month: string;
}

export type HomeRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface HomeRequestDto {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  submittedAt: string;
  status: HomeRequestStatus;
}

export interface HomeCalendarEventDto {
  date: string;
  name: string;
  kind: 'ABSENCE' | 'HOLIDAY';
}

export interface HomeCommunicationDto {
  id: string;
  date: string;
  title: string;
  presentation: string;
}

export interface HomeSummaryDto {
  employeeName: string;
  asOf: string;
  balances: HomeBalanceDto[];
  vacationExpiry: HomeVacationExpiryDto | null;
  latestRequest: HomeRequestDto | null;
  nextCalendarEvent: HomeCalendarEventDto | null;
  latestCommunication: HomeCommunicationDto | null;
}

export const HOME_REQUEST_STATUS: Record<HomeRequestStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pendiente', tone: 'warning' },
  APPROVED: { label: 'Aprobada', tone: 'success' },
  REJECTED: { label: 'Rechazada', tone: 'danger' },
};

export const HOME_EVENT_KIND: Record<HomeCalendarEventDto['kind'], string> = {
  ABSENCE: 'Ausencia aprobada',
  HOLIDAY: 'Feriado',
};
