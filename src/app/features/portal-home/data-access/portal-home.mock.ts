import { Observable } from 'rxjs';
import { mockResponse } from '../../../core/http/mock-response';
import { HomeSummaryDto } from '../models/portal-home.models';

const summary: HomeSummaryDto = {
  employeeName: 'Sofía Álvarez',
  asOf: '2026-10-09',
  balances: [
    { category: 'VACATION', label: 'Vacaciones', granted: 20, used: 8, available: 12 },
    { category: 'STUDY', label: 'Estudio', granted: 10, used: 3, available: 7 },
    { category: 'MOVING', label: 'Mudanza', granted: 2, used: 0, available: 2 },
  ],
  vacationExpiry: { days: 5, expiresOn: '2026-12-31', month: 'diciembre de 2026' },
  latestRequest: {
    id: 'request-482',
    type: 'Vacaciones',
    startDate: '2026-11-02',
    endDate: '2026-11-06',
    submittedAt: '2026-10-07T14:20:00Z',
    status: 'PENDING',
  },
  nextCalendarEvent: {
    date: '2026-10-12',
    name: 'Día del Respeto a la Diversidad Cultural',
    kind: 'HOLIDAY',
  },
  latestCommunication: {
    id: 'communication-21',
    date: '2026-10-08',
    title: 'Calendario de feriados actualizado',
    presentation: 'Ya puedes consultar las próximas fechas en tu calendario.',
  },
};

export function getHomeSummaryMock(): Observable<HomeSummaryDto> {
  return mockResponse(summary);
}
