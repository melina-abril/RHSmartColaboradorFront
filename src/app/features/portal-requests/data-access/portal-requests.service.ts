import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalRequestDto, PortalRequestPage, RequestFormAccessDto } from '../models/portal-requests.models';
import { createRequestFormAccessMock, getMyRequestMock, listMyRequestsMock } from './portal-requests.mock';

@Injectable({ providedIn: 'root' })
export class PortalRequestsService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/requests?cursor= — el backend identifica el legajo por la sesión. */
  listMyRequests(cursor: string | null = null): Observable<PortalRequestPage> {
    if (environment.useMock) return listMyRequestsMock(cursor);
    const params = cursor === null ? new HttpParams() : new HttpParams().set('cursor', cursor);
    return this.http.get<PortalRequestPage>(apiUrl('/portal/requests'), { params });
  }

  /** GET /api/portal/requests/:id */
  getMyRequest(id: string): Observable<PortalRequestDto> {
    if (environment.useMock) return getMyRequestMock(id);
    return this.http.get<PortalRequestDto>(apiUrl(`/portal/requests/${encodeURIComponent(id)}`));
  }

  /** POST sin cuerpo: únicamente obtiene el acceso al formulario existente de RH. */
  createRequestFormAccess(): Observable<RequestFormAccessDto> {
    if (environment.useMock) return createRequestFormAccessMock();
    return this.http.post<RequestFormAccessDto>(apiUrl('/portal/requests/form-access'), {});
  }
}
