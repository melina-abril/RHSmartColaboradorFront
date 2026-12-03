import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalRequestDto, PortalRequestPage, RequestFormAccessDto } from '../models/portal-requests.models';

const requests: readonly PortalRequestDto[] = [
  { id: 'SOL-2026-048', type: 'Vacaciones', submittedAt: '2026-03-18T11:00:00Z', startDate: '2026-04-13', endDate: '2026-04-17', days: 5, status: 'PENDING', reviewedAt: null, decisionReason: null },
  { id: 'SOL-2026-041', type: 'Licencia por estudio', submittedAt: '2026-03-12T09:15:00Z', startDate: '2026-03-27', endDate: '2026-03-27', days: 1, status: 'PENDING', reviewedAt: null, decisionReason: null },
  { id: 'SOL-2026-026', type: 'Vacaciones', submittedAt: '2026-02-24T10:00:00Z', startDate: '2026-03-09', endDate: '2026-03-13', days: 5, status: 'APPROVED', reviewedAt: '2026-02-26T15:00:00Z', decisionReason: null },
  { id: 'SOL-2026-019', type: 'Licencia por mudanza', submittedAt: '2026-02-10T12:00:00Z', startDate: '2026-02-20', endDate: '2026-02-20', days: 1, status: 'APPROVED', reviewedAt: '2026-02-12T14:00:00Z', decisionReason: null },
  { id: 'SOL-2026-012', type: 'Vacaciones', submittedAt: '2026-01-29T09:00:00Z', startDate: '2026-02-16', endDate: '2026-02-20', days: 5, status: 'REJECTED', reviewedAt: '2026-02-02T13:00:00Z', decisionReason: 'Las fechas coinciden con una actividad programada del equipo.' },
  { id: 'SOL-2025-184', type: 'Licencia por estudio', submittedAt: '2025-12-03T11:00:00Z', startDate: '2025-12-12', endDate: '2025-12-12', days: 1, status: 'APPROVED', reviewedAt: '2025-12-05T10:00:00Z', decisionReason: null },
  { id: 'SOL-2025-163', type: 'Vacaciones', submittedAt: '2025-11-14T10:00:00Z', startDate: '2025-12-22', endDate: '2025-12-26', days: 5, status: 'APPROVED', reviewedAt: '2025-11-18T14:00:00Z', decisionReason: null },
];

export function listMyRequestsMock(cursor: string | null): Observable<PortalRequestPage> {
  const start = cursor === null ? 0 : Number(cursor);
  if (!Number.isInteger(start) || start < 0 || start > requests.length) {
    return mockError(422, 'El cursor de solicitudes no es válido.');
  }
  const end = Math.min(start + 3, requests.length);
  return mockResponse({ items: requests.slice(start, end), nextCursor: end < requests.length ? String(end) : null });
}

export function getMyRequestMock(id: string): Observable<PortalRequestDto> {
  const request = requests.find((item) => item.id === id);
  return request ? mockResponse(request) : mockError(404, 'La solicitud no está disponible.');
}

export function createRequestFormAccessMock(): Observable<RequestFormAccessDto> {
  return mockResponse({
    id: 'demo-form-access',
    status: 'ACTIVE',
    expiresAt: '2027-01-01T00:00:00Z',
    url: '/forms/leave-request',
  });
}
