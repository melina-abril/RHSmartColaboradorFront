import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { HomeSummaryDto } from '../models/portal-home.models';
import { getHomeSummaryMock } from './portal-home.mock';

@Injectable({ providedIn: 'root' })
export class PortalHomeService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/home; la identidad proviene exclusivamente de la sesión. */
  getHomeSummary(): Observable<HomeSummaryDto> {
    if (environment.useMock) return getHomeSummaryMock();
    return this.http.get<HomeSummaryDto>(apiUrl('/portal/home'));
  }
}
