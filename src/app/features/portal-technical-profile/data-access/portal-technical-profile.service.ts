import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { TrainingDto, TrainingInput, TrainingListResponse } from '../models/portal-technical-profile.models';
import { createTrainingMock, getTrainingDocumentMock, listTrainingMock } from './portal-technical-profile.mock';

@Injectable({ providedIn: 'root' })
export class PortalTechnicalProfileService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/technical-profile */
  listMyTraining(cursor: string | null = null): Observable<TrainingListResponse> {
    if (environment.useMock) return listTrainingMock(cursor);
    const params = cursor ? new HttpParams().set('cursor', cursor) : new HttpParams();
    return this.http.get<TrainingListResponse>(apiUrl('/portal/technical-profile'), { params });
  }

  /** POST multipart /api/portal/technical-profile; el legajo se obtiene de la sesión en el backend. */
  createMyTraining(input: TrainingInput, file: File): Observable<TrainingDto> {
    if (environment.useMock) return createTrainingMock(input, file);
    const body = new FormData();
    body.set('type', input.type);
    body.set('name', input.name);
    body.set('issuer', input.issuer);
    body.set('obtainedAt', input.obtainedAt);
    body.set('file', file);
    return this.http.post<TrainingDto>(apiUrl('/portal/technical-profile'), body);
  }

  /** GET /api/portal/technical-profile/:id/document */
  openMyTrainingDocument(id: string): Observable<Blob> {
    if (environment.useMock) return getTrainingDocumentMock(id);
    return this.http.get(apiUrl(`/portal/technical-profile/${encodeURIComponent(id)}/document`), { responseType: 'blob' });
  }

  /** GET /api/portal/technical-profile/:id/document/download */
  downloadMyTrainingDocument(id: string): Observable<Blob> {
    if (environment.useMock) return getTrainingDocumentMock(id);
    return this.http.get(apiUrl(`/portal/technical-profile/${encodeURIComponent(id)}/document/download`), { responseType: 'blob' });
  }
}
