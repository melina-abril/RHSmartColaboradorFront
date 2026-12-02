import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalRequest, RequestFormAccess, RequestsResponse } from '../models/portal-requests.models';
import { createRequestFormAccessMock, getMyRequestMock, listMyRequestsMock } from './portal-requests.mock';

@Injectable({ providedIn: 'root' })
export class PortalRequestsService {
  private readonly http = inject(HttpClient);

  listMyRequests(cursor?: string): Observable<RequestsResponse> {
    if (environment.useMock) return listMyRequestsMock(cursor);
    const params = cursor === undefined ? undefined : new HttpParams().set('cursor', cursor);
    return this.http.get<RequestsResponse>(apiUrl('/portal/requests'), { params });
  }

  getMyRequest(id: string): Observable<PortalRequest> {
    if (environment.useMock) return getMyRequestMock(id);
    return this.http.get<PortalRequest>(apiUrl(`/portal/requests/${encodeURIComponent(id)}`));
  }

  createRequestFormAccess(): Observable<RequestFormAccess> {
    if (environment.useMock) return createRequestFormAccessMock();
    return this.http.post<RequestFormAccess>(apiUrl('/portal/requests/form-access'), null);
  }
}
