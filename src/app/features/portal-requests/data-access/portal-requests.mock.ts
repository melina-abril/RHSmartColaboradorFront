import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalRequestDto, RequestCursorPage, RequestFormAccessDto } from '../models/portal-requests.models';

const requests: PortalRequestDto[] = [
  { id: 'SOL-2026-048', type: 'Vacaciones', submittedAt: '2026-03-18', startDate: '2026-04-13', endDate: '2026-04-17', days: 5, status: 'PENDING', reviewedAt: null, decisionReason: null },
  { id: 'SOL-2026-041', type: 'Licencia por estudio', submittedAt: '2026-03-12', startDate: '2026-03-27', endDate: '2026-03-27', days: 1, status: 'PENDING', reviewedAt: null, decisionReason: null },
  { id: 'SOL-2026-026', type: 'Vacaciones', submittedAt: '2026-02-24', startDate: '2026-03-09', endDate: '2026-03-13', days: 5, status: 'APPROVED', reviewedAt: '2026-02-26', decisionReason: null },
  { id: 'SOL-2026-019', type: 'Licencia por mudanza', submittedAt: '2026-02-10', startDate: '2026-02-20', endDate: '2026-02-20', days: 1, status: 'APPROVED', reviewedAt: '2026-02-12', decisionReason: null },
  { id: 'SOL-2026-012', type: 'Vacaciones', submittedAt: '2026-01-29', startDate: '2026-02-16', endDate: '2026-02-20', days: 5, status: 'REJECTED', reviewedAt: '2026-02-02', decisionReason: 'Las fechas coinciden con una cobertura ya programada. Consulta otras fechas con RH.' },
  { id: 'SOL-2025-184', type: 'Licencia por estudio', submittedAt: '2025-12-03', startDate: '2025-12-12', endDate: '2025-12-12', days: 1, status: 'APPROVED', reviewedAt: '2025-12-05', decisionReason: null },
  { id: 'SOL-2025-163', type: 'Vacaciones', submittedAt: '2025-11-14', startDate: '2025-12-22', endDate: '2025-12-26', days: 5, status: 'APPROVED', reviewedAt: '2025-11-18', decisionReason: null },
];

export function listMyRequestsMock(limit: number, cursor: string | null): Observable<RequestCursorPage> {
  const offset = cursor === null ? 0 : Number(cursor);
  if (!Number.isSafeInteger(offset) || offset < 0 || limit < 1) return mockError(422, 'El cursor de solicitudes no es válido.');
  const items = requests.slice(offset, offset + limit);
  const next = offset + limit;
  return mockResponse({ items, nextCursor: next < requests.length ? String(next) : null });
}

export function getMyRequestMock(id: string): Observable<PortalRequestDto> {
  const request = requests.find((item) => item.id === id);
  return request ? mockResponse(request) : mockError(404, 'La solicitud no está disponible');
}

export function createRequestFormAccessMock(): Observable<RequestFormAccessDto> {
  return mockResponse({
    id: 'demo-form-access',
    status: 'AUTHORIZED',
    expiresAt: '2027-12-31T23:59:59Z',
    url: 'https://example.com/formulario-rh',
  });
}
