export type CalendarEventType = 'ABSENCE' | 'HOLIDAY';

export interface CalendarEvent {
  id: string;
  name: string;
  type: CalendarEventType;
  startDate: string;
  endDate: string;
  status?: 'APPROVED';
  days?: number;
  requestId?: string;
  requestNumber?: string;
}

export interface CalendarResponse {
  year: number;
  month: number;
  employeeName: string;
  events: CalendarEvent[];
}

export interface CalendarPeriod {
  year: number;
  month: number;
}

export interface CalendarDay {
  date: string;
  day: number;
  inMonth: boolean;
  events: CalendarEvent[];
}
