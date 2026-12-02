import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { CompleteOvertimeRequest, CreateOvertimeRequest, OvertimeList, OvertimeRecord } from '../models/portal-overtime.models';
import { completeMyPlannedOvertimeMock, createMyOvertimeMock, listMyOvertimeMock } from './portal-overtime.mock';

@Injectable({ providedIn: 'root' })
export class PortalOvertimeService {
  private readonly http = inject(HttpClient);

  listMyOvertime(): Observable<OvertimeList> {
    return environment.useMock ? listMyOvertimeMock() : this.http.get<OvertimeList>(apiUrl('/portal/overtime'));
  }

  createMyOvertime(request: CreateOvertimeRequest): Observable<OvertimeRecord> {
    return environment.useMock ? createMyOvertimeMock(request) : this.http.post<OvertimeRecord>(apiUrl('/portal/overtime'), request);
  }

  completeMyPlannedOvertime(id: string, request: CompleteOvertimeRequest): Observable<OvertimeRecord> {
    return environment.useMock
      ? completeMyPlannedOvertimeMock(id, request)
      : this.http.patch<OvertimeRecord>(apiUrl(`/portal/overtime/${encodeURIComponent(id)}/real-hours`), request);
  }
}
