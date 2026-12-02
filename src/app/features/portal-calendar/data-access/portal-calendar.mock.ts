import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { CalendarEvent, CalendarPeriod, CalendarResponse } from '../models/portal-calendar.models';

const today = new Date();
const sampleYear = today.getFullYear();
const sampleMonth = today.getMonth() + 1;
const date = (day: number): string => `${sampleYear}-${String(sampleMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const sampleEvents: CalendarEvent[] = [
  { id: 'holiday-1', name: 'Feriado nacional', type: 'HOLIDAY', startDate: date(2), endDate: date(2) },
  { id: 'absence-1', name: 'Licencia por mudanza', type: 'ABSENCE', startDate: date(6), endDate: date(6), status: 'APPROVED', days: 1, requestId: '1842', requestNumber: '1842' },
  { id: 'absence-2', name: 'Vacaciones', type: 'ABSENCE', startDate: date(13), endDate: date(17), status: 'APPROVED', days: 5, requestId: '1856', requestNumber: '1856' },
];

export function getMyCalendarMock(period: CalendarPeriod): Observable<CalendarResponse> {
  if (!Number.isInteger(period.year) || !Number.isInteger(period.month) || period.month < 1 || period.month > 12) {
    return mockError(422, 'Selecciona un mes y un año válidos.');
  }
  return mockResponse({
    year: period.year,
    month: period.month,
    employeeName: 'Sofía Álvarez',
    events: period.year === sampleYear && period.month === sampleMonth ? sampleEvents : [],
  });
}
