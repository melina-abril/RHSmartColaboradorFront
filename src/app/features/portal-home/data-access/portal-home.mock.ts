import { Observable } from 'rxjs';
import { mockResponse } from '../../../core/http/mock-response';
import { HomeSummary } from '../models/portal-home.models';

/** Datos de demostración; el servicio no consulta estos datos cuando useMock es false. */
export function getHomeSummaryMock(): Observable<HomeSummary> {
  const summary: HomeSummary = {
    employeeName: 'Sofía Álvarez',
    asOf: '2026-10-09',
    balances: [
      { category: 'VACATION', assigned: 20, used: 8, available: 12 },
      { category: 'STUDY', assigned: 10, used: 3, available: 7 },
      { category: 'MOVING', assigned: 2, used: 0, available: 2 },
    ],
    vacationExpiry: { days: 5, month: 'diciembre', year: 2026 },
    latestRequest: {
      id: 'request-demo-1',
      type: 'Vacaciones',
      startDate: '2026-11-02',
      endDate: '2026-11-06',
      submittedAt: '2026-10-07',
      status: 'Pendiente',
    },
    upcomingCalendarEvent: {
      date: '2026-10-12',
      name: 'Día del Respeto a la Diversidad Cultural',
      type: 'Feriado',
    },
    latestCommunication: {
      id: 'communication-demo-1',
      publishedAt: '2026-10-08',
      title: 'Calendario de feriados actualizado',
      summary: 'Ya puedes consultar las próximas fechas en tu calendario.',
    },
  };
  return mockResponse(summary);
}
