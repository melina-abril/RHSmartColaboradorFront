import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import {
  PortalOvertimeItemDto,
  PortalOvertimeListDto,
  PortalOvertimeRequest,
  PortalRealHoursRequest,
} from '../models/portal-overtime.models';
import {
  completeMyPlannedOvertimeMock,
  createMyOvertimeMock,
  listMyOvertimeMock,
} from './portal-overtime.mock';

@Injectable({ providedIn: 'root' })
export class PortalOvertimeService {
  private readonly http = inject(HttpClient);

  listMyOvertime(cursor: string | null = null): Observable<PortalOvertimeListDto> {
    if (environment.useMock) return listMyOvertimeMock(cursor);
    const params = cursor === null ? new HttpParams() : new HttpParams().set('cursor', cursor);
    return this.http.get<PortalOvertimeListDto>(apiUrl('/portal/overtime'), { params });
  }

  createMyOvertime(request: PortalOvertimeRequest): Observable<PortalOvertimeItemDto> {
    if (environment.useMock) return createMyOvertimeMock(request);
    return this.http.post<PortalOvertimeItemDto>(apiUrl('/portal/overtime'), request);
  }

  completeMyPlannedOvertime(id: string, request: PortalRealHoursRequest): Observable<PortalOvertimeItemDto> {
    if (environment.useMock) return completeMyPlannedOvertimeMock(id, request);
    return this.http.patch<PortalOvertimeItemDto>(
      apiUrl(`/portal/overtime/${encodeURIComponent(id)}/real-hours`),
      request,
    );
  }
}
