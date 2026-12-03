import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalOvertimeItemDto, PortalOvertimeListDto, PortalOvertimeRequest, PortalRealHoursRequest } from '../models/portal-overtime.models';

let records: PortalOvertimeItemDto[] = [
  { id: 'ot-101', workDate: '2026-06-18', startTime: '18:00', endTime: '20:00', entryType: 'PLANNED', durationHours: 2, status: 'PLANNED', availableHours: 0, decisionReason: null },
  { id: 'ot-102', workDate: '2026-06-10', startTime: '18:00', endTime: '20:00', entryType: 'WORKED', durationHours: 2, status: 'PENDING_REVIEW', availableHours: 0, decisionReason: null },
  { id: 'ot-103', workDate: '2026-06-05', startTime: '17:00', endTime: '20:00', entryType: 'WORKED', durationHours: 3, status: 'APPROVED', availableHours: 3, decisionReason: null },
  { id: 'ot-104', workDate: '2026-05-28', startTime: '18:00', endTime: '19:30', entryType: 'WORKED', durationHours: 1.5, status: 'REJECTED', availableHours: 0, decisionReason: 'No se registró autorización previa para la jornada extendida.' },
  { id: 'ot-105', workDate: '2026-05-21', startTime: '18:00', endTime: '20:00', entryType: 'WORKED', durationHours: 2, status: 'APPROVED', availableHours: 2, decisionReason: null },
  { id: 'ot-106', workDate: '2026-05-13', startTime: '18:00', endTime: '19:00', entryType: 'WORKED', durationHours: 1, status: 'PENDING_REVIEW', availableHours: 0, decisionReason: null },
];

function duration(startTime: string, endTime: string): number {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  return ((endHour ?? 0) * 60 + (endMinute ?? 0) - (startHour ?? 0) * 60 - (startMinute ?? 0)) / 60;
}

function validRange(startTime: string, endTime: string): boolean {
  const time = /^([01]\d|2[0-3]):[0-5]\d$/;
  return time.test(startTime) && time.test(endTime) && startTime < endTime;
}

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function listMyOvertimeMock(cursor: string | null): Observable<PortalOvertimeListDto> {
  const offset = cursor === null ? 0 : Number(cursor);
  if (!Number.isInteger(offset) || offset < 0) return mockError(422, 'El cursor no es válido.');
  const sorted = [...records].sort((a, b) => b.workDate.localeCompare(a.workDate) || b.id.localeCompare(a.id));
  const pageSize = 20;
  return mockResponse({
    items: sorted.slice(offset, offset + pageSize),
    nextCursor: offset + pageSize < sorted.length ? String(offset + pageSize) : null,
    count: records.length,
    availableHours: records.reduce((total, item) => total + (item.status === 'APPROVED' ? item.availableHours : 0), 0),
    pendingReviewHours: records.reduce((total, item) => total + (item.status === 'PENDING_REVIEW' ? item.durationHours : 0), 0),
    plannedHours: records.reduce((total, item) => total + (item.status === 'PLANNED' ? item.durationHours : 0), 0),
  });
}

export function createMyOvertimeMock(request: PortalOvertimeRequest): Observable<PortalOvertimeItemDto> {
  const date = new Date(`${request.workDate}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(request.workDate) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== request.workDate || !validRange(request.startTime, request.endTime) || !request.reason.trim() || !request.requestedBy.trim()) {
    return mockError(422, 'Revisa los datos de la carga.');
  }
  if (request.entryType === 'WORKED' && request.workDate > today()) return mockError(422, 'Las horas trabajadas no pueden tener una fecha futura.', { workDate: ['Las horas trabajadas no pueden tener una fecha futura.'] });
  const item: PortalOvertimeItemDto = {
    id: `ot-${Date.now()}`,
    workDate: request.workDate,
    startTime: request.startTime,
    endTime: request.endTime,
    entryType: request.entryType,
    durationHours: duration(request.startTime, request.endTime),
    status: request.entryType === 'PLANNED' ? 'PLANNED' : 'PENDING_REVIEW',
    availableHours: 0,
    decisionReason: null,
  };
  records = [item, ...records];
  return mockResponse(item);
}

export function completeMyPlannedOvertimeMock(id: string, request: PortalRealHoursRequest): Observable<PortalOvertimeItemDto> {
  const item = records.find((record) => record.id === id && record.status === 'PLANNED');
  if (!item) return mockError(404, 'El registro no está disponible.');
  if (item.workDate > today()) return mockError(422, 'Puedes completar las horas reales a partir de la fecha prevista.');
  if (!validRange(request.startTime, request.endTime)) return mockError(422, 'Ingresa una fecha y un horario válidos.');
  const updated: PortalOvertimeItemDto = {
    ...item,
    startTime: request.startTime,
    endTime: request.endTime,
    entryType: 'WORKED',
    durationHours: duration(request.startTime, request.endTime),
    status: 'PENDING_REVIEW',
  };
  records = records.map((record) => record.id === id ? updated : record);
  return mockResponse(updated);
}
