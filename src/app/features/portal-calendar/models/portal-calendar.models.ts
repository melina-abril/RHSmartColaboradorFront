/** Mismos campos que CalendarDto y sus eventos en el backend. */
export interface CalendarAbsenceDto {
  kind: 'ABSENCE';
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'APPROVED';
  requestId: string;
}

export interface CalendarHolidayDto {
  kind: 'HOLIDAY';
  id: string;
  name: string;
  date: string;
}

export type CalendarEventDto = CalendarAbsenceDto | CalendarHolidayDto;

export interface CalendarDto {
  employeeName: string;
  year: number;
  month: number;
  events: CalendarEventDto[];
}

export interface CalendarPeriod {
  year: number;
  month: number;
}
