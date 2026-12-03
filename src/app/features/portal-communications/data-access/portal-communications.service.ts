import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalCommunicationDto, PortalCommunicationsPage } from '../models/portal-communications.models';
import { getMyCommunicationMock, listMyCommunicationsMock } from './portal-communications.mock';

@Injectable({ providedIn: 'root' })
export class PortalCommunicationsService {
  private readonly http = inject(HttpClient);

  listMyCommunications(cursor?: string): Observable<PortalCommunicationsPage> {
    if (environment.useMock) return listMyCommunicationsMock(cursor);
    const options = cursor === undefined ? {} : { params: new HttpParams().set('cursor', cursor) };
    return this.http.get<PortalCommunicationsPage>(apiUrl('/portal/communications'), options);
  }

  getMyCommunication(id: string): Observable<PortalCommunicationDto> {
    if (environment.useMock) return getMyCommunicationMock(id);
    return this.http.get<PortalCommunicationDto>(apiUrl(`/portal/communications/${encodeURIComponent(id)}`));
  }
}
