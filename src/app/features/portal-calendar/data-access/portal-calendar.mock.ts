import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { CalendarDto, CalendarEventDto, CalendarPeriod } from '../models/portal-calendar.models';

/** Datos demostrativos; un mes sin eventos sigue siendo una consulta válida. */
export function getMyCalendarMock(period: CalendarPeriod): Observable<CalendarDto> {
  const { year, month } = period;
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12) {
    return mockError(422, 'Selecciona un mes y un año válidos.', { period: ['Selecciona un período válido.'] });
  }

  const prefix = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
  const events: CalendarEventDto[] = [];
  if (month === 4) {
    events.push(
      { kind: 'HOLIDAY', id: `malvinas-${year}`, name: 'Día del Veterano y de los Caídos en la Guerra de Malvinas', date: `${prefix}-02` },
      { kind: 'ABSENCE', id: `moving-${year}`, name: 'Licencia por mudanza', startDate: `${prefix}-06`, endDate: `${prefix}-06`, days: 1, status: 'APPROVED', requestId: '1842' },
      { kind: 'ABSENCE', id: `vacation-${year}`, name: 'Vacaciones', startDate: `${prefix}-13`, endDate: `${prefix}-17`, days: 5, status: 'APPROVED', requestId: '1856' },
      { kind: 'ABSENCE', id: `study-${year}`, name: 'Licencia por estudio', startDate: `${prefix}-24`, endDate: `${prefix}-24`, days: 1, status: 'APPROVED', requestId: '1871' },
    );
    if (year === 2026) events.splice(1, 0, { kind: 'HOLIDAY', id: 'good-friday-2026', name: 'Viernes Santo', date: `${prefix}-03` });
  }
  if (month === 1) events.push({ kind: 'HOLIDAY', id: `new-year-${year}`, name: 'Año Nuevo', date: `${prefix}-01` });
  if (month === 5) events.push({ kind: 'HOLIDAY', id: `workers-day-${year}`, name: 'Día del Trabajador', date: `${prefix}-01` });
  if (month === 12) events.push({ kind: 'HOLIDAY', id: `christmas-${year}`, name: 'Navidad', date: `${prefix}-25` });

  return mockResponse({ employeeName: 'Sofía Álvarez', year, month, events });
}
