import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { CompleteOvertimeRequest, CreateOvertimeRequest, OvertimeList, OvertimeRecord } from '../models/portal-overtime.models';

let records: OvertimeRecord[] = [
  { id: 'ot-106', date: '2026-06-18', startTime: '18:00', endTime: '20:00', type: 'PLANNED', durationHours: 2, status: 'PLANNED', reason: 'Cierre mensual de nómina', requestedBy: 'Mariana Torres', rejectionReason: null },
  { id: 'ot-105', date: '2026-06-10', startTime: '18:00', endTime: '20:00', type: 'WORKED', durationHours: 2, status: 'PENDING', reason: 'Revisión de reportes', requestedBy: 'Mariana Torres', rejectionReason: null },
  { id: 'ot-104', date: '2026-06-05', startTime: '17:00', endTime: '20:00', type: 'WORKED', durationHours: 3, status: 'APPROVED', reason: 'Entrega del proyecto', requestedBy: 'Mariana Torres', rejectionReason: null },
  { id: 'ot-103', date: '2026-05-28', startTime: '18:00', endTime: '19:30', type: 'WORKED', durationHours: 1.5, status: 'REJECTED', reason: 'Jornada extendida', requestedBy: 'Mariana Torres', rejectionReason: 'No se registró autorización previa para la jornada extendida.' },
  { id: 'ot-102', date: '2026-05-21', startTime: '18:00', endTime: '20:00', type: 'WORKED', durationHours: 2, status: 'APPROVED', reason: 'Cierre de informes', requestedBy: 'Mariana Torres', rejectionReason: null },
  { id: 'ot-101', date: '2026-05-13', startTime: '18:00', endTime: '19:00', type: 'WORKED', durationHours: 1, status: 'PENDING', reason: 'Soporte operativo', requestedBy: 'Mariana Torres', rejectionReason: null },
];

function duration(startTime: string, endTime: string): number {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  return ((endHour * 60 + endMinute) - (startHour * 60 + startMinute)) / 60;
}

function validTimes(startTime: string, endTime: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) && /^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) && duration(startTime, endTime) > 0;
}

export function listMyOvertimeMock(): Observable<OvertimeList> {
  const total = (status: OvertimeRecord['status']): number => records.filter((record) => record.status === status).reduce((sum, record) => sum + record.durationHours, 0);
  return mockResponse({
    items: [...records].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    availableHours: total('APPROVED'),
    pendingHours: total('PENDING'),
    plannedHours: total('PLANNED'),
  });
}

export function createMyOvertimeMock(request: CreateOvertimeRequest): Observable<OvertimeRecord> {
  if (!request.date || !request.reason.trim() || !request.requestedBy.trim() || !validTimes(request.startTime, request.endTime)) {
    return mockError(422, 'Revisa los datos de las horas extras.');
  }
  const record: OvertimeRecord = {
    ...request,
    id: `ot-${Date.now()}`,
    reason: request.reason.trim(),
    requestedBy: request.requestedBy.trim(),
    durationHours: duration(request.startTime, request.endTime),
    status: request.type === 'PLANNED' ? 'PLANNED' : 'PENDING',
    rejectionReason: null,
  };
  records = [record, ...records];
  return mockResponse(record);
}

export function completeMyPlannedOvertimeMock(id: string, request: CompleteOvertimeRequest): Observable<OvertimeRecord> {
  const current = records.find((record) => record.id === id);
  if (!current) return mockError(404, 'El registro no está disponible.');
  if (current.status !== 'PLANNED') return mockError(409, 'El registro ya no tiene horas previstas.');
  if (!validTimes(request.startTime, request.endTime)) return mockError(422, 'Ingresa una fecha y un horario válidos.');
  const updated: OvertimeRecord = {
    ...current,
    ...request,
    type: 'WORKED',
    status: 'PENDING',
    durationHours: duration(request.startTime, request.endTime),
  };
  records = records.map((record) => record.id === id ? updated : record);
  return mockResponse(updated);
}
