import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { CalendarDto, CalendarEventDto } from '../models/portal-calendar.models';

/** Datos de demostración con la misma estructura que GET /api/portal/calendar. */
export function getMyCalendarMock(year: number, month: number, employeeName: string): Observable<CalendarDto> {
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12) {
    return mockError(400, 'Selecciona un mes y un año válidos.', { period: ['Período inválido.'] });
  }

  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const events: CalendarEventDto[] = [
    {
      kind: 'HOLIDAY',
      id: `holiday-${prefix}`,
      name: 'Feriado aplicable',
      date: `${prefix}-02`,
    },
    {
      kind: 'ABSENCE',
      id: `absence-${prefix}`,
      name: 'Vacaciones',
      startDate: `${prefix}-13`,
      endDate: `${prefix}-15`,
      days: 3,
      status: 'APPROVED',
      requestId: `request-${prefix}`,
    },
  ];
  return mockResponse({ employeeName, year, month, events });
}
