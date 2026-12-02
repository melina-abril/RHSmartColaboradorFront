export type BalanceCategory = 'VACATION' | 'STUDY' | 'MOVING';

export interface HomeBalance {
  category: BalanceCategory;
  assigned: number;
  used: number;
  available: number;
}

export interface VacationExpiry {
  days: number;
  month: string;
  year: number;
}

export interface LatestRequest {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  submittedAt: string;
  status: string;
}

export interface UpcomingCalendarEvent {
  date: string;
  name: string;
  type: string;
}

export interface LatestCommunication {
  id: string;
  publishedAt: string;
  title: string;
  summary: string;
}

export interface HomeSummary {
  employeeName: string;
  asOf: string;
  balances: HomeBalance[];
  vacationExpiry: VacationExpiry | null;
  latestRequest: LatestRequest | null;
  upcomingCalendarEvent: UpcomingCalendarEvent | null;
  latestCommunication: LatestCommunication | null;
}

export const BALANCE_CATEGORIES: readonly { category: BalanceCategory; label: string }[] = [
  { category: 'VACATION', label: 'Vacaciones' },
  { category: 'STUDY', label: 'Estudio' },
  { category: 'MOVING', label: 'Mudanza' },
];
