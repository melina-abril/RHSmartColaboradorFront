import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { Communication } from '../models/portal-communications.models';
import { getMyCommunicationMock, listMyCommunicationsMock } from './portal-communications.mock';

@Injectable({ providedIn: 'root' })
export class PortalCommunicationsService {
  private readonly http = inject(HttpClient);

  listMyCommunications(): Observable<Communication[]> {
    if (environment.useMock) return listMyCommunicationsMock();
    return this.http.get<Communication[]>(apiUrl('/portal/communications'));
  }

  getMyCommunication(id: string): Observable<Communication> {
    if (environment.useMock) return getMyCommunicationMock(id);
    return this.http.get<Communication>(apiUrl(`/portal/communications/${encodeURIComponent(id)}`));
  }
}
