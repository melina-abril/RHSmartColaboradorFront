import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { CommunicationsPageDto, PortalCommunicationDto } from '../models/portal-communications.models';
import { getMyCommunicationMock, listMyCommunicationsMock } from './portal-communications.mock';

@Injectable({ providedIn: 'root' })
export class PortalCommunicationsService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/communications */
  listMyCommunications(cursor?: string): Observable<CommunicationsPageDto> {
    if (environment.useMock) return listMyCommunicationsMock(cursor);
    const params = cursor ? new HttpParams().set('cursor', cursor) : new HttpParams();
    return this.http.get<CommunicationsPageDto>(apiUrl('/portal/communications'), { params });
  }

  /** GET /api/portal/communications/:id */
  getMyCommunication(id: string): Observable<PortalCommunicationDto> {
    if (environment.useMock) return getMyCommunicationMock(id);
    return this.http.get<PortalCommunicationDto>(apiUrl(`/portal/communications/${encodeURIComponent(id)}`));
  }
}
