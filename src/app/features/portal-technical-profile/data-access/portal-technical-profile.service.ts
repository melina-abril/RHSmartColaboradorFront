import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { TrainingDto, TrainingInput, TrainingPage } from '../models/portal-technical-profile.models';
import { createMyTrainingMock, getMyTrainingDocumentMock, listMyTrainingMock } from './portal-technical-profile.mock';

@Injectable({ providedIn: 'root' })
export class PortalTechnicalProfileService {
  private readonly http = inject(HttpClient);

  listMyTraining(cursor: string | null = null): Observable<TrainingPage> {
    if (environment.useMock) return listMyTrainingMock(cursor);
    const params = cursor === null ? new HttpParams() : new HttpParams().set('cursor', cursor);
    return this.http.get<TrainingPage>(apiUrl('/portal/technical-profile'), { params });
  }

  createMyTraining(input: TrainingInput, file: File): Observable<TrainingDto> {
    if (environment.useMock) return createMyTrainingMock(input, file);
    const body = new FormData();
    body.append('type', input.type);
    body.append('name', input.name);
    body.append('issuer', input.issuer);
    body.append('obtainedAt', input.obtainedAt);
    body.append('file', file);
    return this.http.post<TrainingDto>(apiUrl('/portal/technical-profile'), body);
  }

  openMyTrainingDocument(id: string): Observable<Blob> {
    if (environment.useMock) return getMyTrainingDocumentMock(id);
    return this.http.get(apiUrl(`/portal/technical-profile/${encodeURIComponent(id)}/document`), { responseType: 'blob' });
  }

  downloadMyTrainingDocument(id: string): Observable<Blob> {
    if (environment.useMock) return getMyTrainingDocumentMock(id);
    return this.http.get(apiUrl(`/portal/technical-profile/${encodeURIComponent(id)}/document/download`), { responseType: 'blob' });
  }
}
