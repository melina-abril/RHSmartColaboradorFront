import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalRequestDto, RequestCursorPage, RequestFormAccessDto } from '../models/portal-requests.models';
import { createRequestFormAccessMock, getMyRequestMock, listMyRequestsMock } from './portal-requests.mock';

@Injectable({ providedIn: 'root' })
export class PortalRequestsService {
  private readonly http = inject(HttpClient);

  listMyRequests(limit: number, cursor: string | null = null): Observable<RequestCursorPage> {
    if (environment.useMock) return listMyRequestsMock(limit, cursor);
    let params = new HttpParams().set('limit', limit);
    if (cursor !== null) params = params.set('cursor', cursor);
    return this.http.get<RequestCursorPage>(apiUrl('/portal/requests'), { params });
  }

  getMyRequest(id: string): Observable<PortalRequestDto> {
    if (environment.useMock) return getMyRequestMock(id);
    return this.http.get<PortalRequestDto>(apiUrl(`/portal/requests/${encodeURIComponent(id)}`));
  }

  createRequestFormAccess(): Observable<RequestFormAccessDto> {
    if (environment.useMock) return createRequestFormAccessMock();
    return this.http.post<RequestFormAccessDto>(apiUrl('/portal/requests/form-access'), {});
  }
}
