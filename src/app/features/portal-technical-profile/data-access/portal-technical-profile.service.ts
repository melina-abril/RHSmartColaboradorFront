import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { Training, TrainingPage, TrainingRequest } from '../models/portal-technical-profile.models';
import { createMyTrainingMock, getMyTrainingDocumentMock, listMyTrainingMock } from './portal-technical-profile.mock';

@Injectable({ providedIn: 'root' })
export class PortalTechnicalProfileService {
  private readonly http = inject(HttpClient);

  listMyTraining(page: number, size: number): Observable<TrainingPage> {
    if (environment.useMock) return listMyTrainingMock(page, size);
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<TrainingPage>(apiUrl('/portal/technical-profile'), { params });
  }

  createMyTraining(request: TrainingRequest): Observable<Training> {
    if (environment.useMock) return createMyTrainingMock(request);
    const body = new FormData();
    body.append('type', request.type);
    body.append('name', request.name);
    body.append('institution', request.institution);
    body.append('obtainedAt', request.obtainedAt);
    body.append('document', request.document);
    return this.http.post<Training>(apiUrl('/portal/technical-profile'), body);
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
