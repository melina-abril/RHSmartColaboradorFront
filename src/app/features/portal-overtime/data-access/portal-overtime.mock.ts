import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import {
  PortalOvertimeItemDto,
  PortalOvertimeListDto,
  PortalOvertimeRequest,
  PortalRealHoursRequest,
} from '../models/portal-overtime.models';

let records: PortalOvertimeItemDto[] = [
  { id: 'ot-106', workDate: '2026-06-18', startTime: '18:00', endTime: '20:00', entryType: 'PLANNED', durationHours: 2, status: 'PLANNED', availableHours: 0, decisionReason: null },
  { id: 'ot-105', workDate: '2026-06-10', startTime: '18:00', endTime: '20:00', entryType: 'WORKED', durationHours: 2, status: 'PENDING_REVIEW', availableHours: 0, decisionReason: null },
  { id: 'ot-104', workDate: '2026-06-05', startTime: '17:00', endTime: '20:00', entryType: 'WORKED', durationHours: 3, status: 'APPROVED', availableHours: 3, decisionReason: null },
  { id: 'ot-103', workDate: '2026-05-28', startTime: '18:00', endTime: '19:30', entryType: 'WORKED', durationHours: 1.5, status: 'REJECTED', availableHours: 0, decisionReason: 'No se registró autorización previa para la jornada extendida.' },
  { id: 'ot-102', workDate: '2026-05-21', startTime: '18:00', endTime: '20:00', entryType: 'WORKED', durationHours: 2, status: 'APPROVED', availableHours: 2, decisionReason: null },
  { id: 'ot-101', workDate: '2026-05-13', startTime: '18:00', endTime: '19:00', entryType: 'WORKED', durationHours: 1, status: 'PENDING_REVIEW', availableHours: 0, decisionReason: null },
];

function validHours(startTime: string, endTime: string): number | null {
  const pattern = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!pattern.test(startTime) || !pattern.test(endTime) || startTime >= endTime) return null;
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  return ((endHour * 60 + endMinute) - (startHour * 60 + startMinute)) / 60;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function listMyOvertimeMock(cursor: string | null): Observable<PortalOvertimeListDto> {
  const offset = cursor === null ? 0 : Number(cursor);
  if (!Number.isInteger(offset) || offset < 0 || offset > records.length) {
    return mockError(422, 'El cursor de consulta no es válido.');
  }
  const sorted = [...records].sort((a, b) => b.workDate.localeCompare(a.workDate) || b.id.localeCompare(a.id));
  const pageSize = 10;
  const end = offset + pageSize;
  return mockResponse({
    items: sorted.slice(offset, end),
    nextCursor: end < sorted.length ? String(end) : null,
    count: sorted.length,
    availableHours: sorted.reduce((total, item) => total + item.availableHours, 0),
    pendingReviewHours: sorted.reduce((total, item) => total + (item.status === 'PENDING_REVIEW' ? item.durationHours : 0), 0),
    plannedHours: sorted.reduce((total, item) => total + (item.status === 'PLANNED' ? item.durationHours : 0), 0),
  });
}

export function createMyOvertimeMock(request: PortalOvertimeRequest): Observable<PortalOvertimeItemDto> {
  const hours = validHours(request.startTime, request.endTime);
  if (!validDate(request.workDate) || hours === null) {
    return mockError(422, 'Ingresa una fecha y un horario válidos.', { endTime: ['Ingresa una fecha y un horario válidos.'] });
  }
  if (!request.reason.trim() || !request.requestedBy.trim()) {
    return mockError(422, 'Completa los campos obligatorios.', {
      ...(!request.reason.trim() ? { reason: ['Completa este campo.'] } : {}),
      ...(!request.requestedBy.trim() ? { requestedBy: ['Completa este campo.'] } : {}),
    });
  }
  const item: PortalOvertimeItemDto = {
    id: `ot-${Date.now()}`,
    workDate: request.workDate,
    startTime: request.startTime,
    endTime: request.endTime,
    entryType: request.entryType,
    durationHours: hours,
    status: request.entryType === 'PLANNED' ? 'PLANNED' : 'PENDING_REVIEW',
    availableHours: 0,
    decisionReason: null,
  };
  records = [item, ...records];
  return mockResponse(item);
}

export function completeMyPlannedOvertimeMock(id: string, request: PortalRealHoursRequest): Observable<PortalOvertimeItemDto> {
  const item = records.find((record) => record.id === id);
  if (!item || item.status !== 'PLANNED') return mockError(404, 'El registro no está disponible.');
  const hours = validHours(request.startTime, request.endTime);
  if (hours === null) {
    return mockError(422, 'Ingresa una fecha y un horario válidos.', { endTime: ['Ingresa una fecha y un horario válidos.'] });
  }
  const updated: PortalOvertimeItemDto = {
    ...item,
    startTime: request.startTime,
    endTime: request.endTime,
    durationHours: hours,
    entryType: 'WORKED',
    status: 'PENDING_REVIEW',
  };
  records = records.map((record) => record.id === id ? updated : record);
  return mockResponse(updated);
}
