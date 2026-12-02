import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalRequest, RequestFormAccess, RequestsResponse } from '../models/portal-requests.models';

const requests: PortalRequest[] = [
  { id: 'SOL-2026-048', number: 'SOL-2026-048', type: 'Vacaciones', submittedAt: '2026-03-18', startDate: '2026-04-13', endDate: '2026-04-17', status: 'PENDING', resolvedAt: null, resolution: null, rejectionReason: null },
  { id: 'SOL-2026-041', number: 'SOL-2026-041', type: 'Licencia por estudio', submittedAt: '2026-03-12', startDate: '2026-03-27', endDate: '2026-03-27', status: 'PENDING', resolvedAt: null, resolution: null, rejectionReason: null },
  { id: 'SOL-2026-026', number: 'SOL-2026-026', type: 'Vacaciones', submittedAt: '2026-02-24', startDate: '2026-03-09', endDate: '2026-03-13', status: 'APPROVED', resolvedAt: '2026-02-26', resolution: 'Aprobada por Recursos Humanos.', rejectionReason: null },
  { id: 'SOL-2026-019', number: 'SOL-2026-019', type: 'Licencia por mudanza', submittedAt: '2026-02-10', startDate: '2026-02-20', endDate: '2026-02-20', status: 'APPROVED', resolvedAt: '2026-02-12', resolution: 'Aprobada por Recursos Humanos.', rejectionReason: null },
  { id: 'SOL-2026-012', number: 'SOL-2026-012', type: 'Vacaciones', submittedAt: '2026-01-29', startDate: '2026-02-16', endDate: '2026-02-20', status: 'REJECTED', resolvedAt: '2026-02-02', resolution: 'Solicitud rechazada.', rejectionReason: 'Las fechas coinciden con el cierre del proyecto.' },
  { id: 'SOL-2025-184', number: 'SOL-2025-184', type: 'Licencia por estudio', submittedAt: '2025-12-03', startDate: '2025-12-12', endDate: '2025-12-12', status: 'APPROVED', resolvedAt: '2025-12-05', resolution: 'Aprobada por Recursos Humanos.', rejectionReason: null },
  { id: 'SOL-2025-163', number: 'SOL-2025-163', type: 'Vacaciones', submittedAt: '2025-11-14', startDate: '2025-12-22', endDate: '2025-12-26', status: 'APPROVED', resolvedAt: '2025-11-18', resolution: 'Aprobada por Recursos Humanos.', rejectionReason: null },
];

export function listMyRequestsMock(cursor?: string): Observable<RequestsResponse> {
  const start = cursor === undefined ? 0 : Number(cursor);
  if (!Number.isSafeInteger(start) || start < 0 || start > requests.length) {
    return mockError(422, 'No se pudo consultar la página solicitada.');
  }
  const end = Math.min(start + 4, requests.length);
  return mockResponse({ items: requests.slice(start, end), nextCursor: end < requests.length ? String(end) : null });
}

export function getMyRequestMock(id: string): Observable<PortalRequest> {
  const request = requests.find((item) => item.id === id);
  return request ? mockResponse(request) : mockError(404, 'La solicitud no está disponible');
}

export function createRequestFormAccessMock(): Observable<RequestFormAccess> {
  // Destino de ejemplo reservado: sustituido por el enlace autorizado que entrega RH en modo backend.
  return mockResponse({ url: 'https://example.invalid/rh/requests/new' });
}
