import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalProfile } from '../models/portal-profile.models';
import { getMyContractMock, getMyProfileMock } from './portal-profile.mock';

@Injectable({ providedIn: 'root' })
export class PortalProfileService {
  private readonly http = inject(HttpClient);

  getMyProfile(): Observable<PortalProfile> {
    if (environment.useMock) return getMyProfileMock();
    return this.http.get<PortalProfile>(apiUrl('/portal/profile'));
  }

  openMyContract(documentId: string): Observable<Blob> {
    if (environment.useMock) return getMyContractMock(documentId);
    return this.http.get(apiUrl(`/portal/profile/contract/${encodeURIComponent(documentId)}`), { responseType: 'blob' });
  }

  downloadMyContract(documentId: string): Observable<Blob> {
    if (environment.useMock) return getMyContractMock(documentId);
    return this.http.get(apiUrl(`/portal/profile/contract/${encodeURIComponent(documentId)}/download`), { responseType: 'blob' });
  }
}
