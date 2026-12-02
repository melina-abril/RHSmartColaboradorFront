import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { HomeSummary } from '../models/portal-home.models';
import { getHomeSummaryMock } from './portal-home.mock';

@Injectable({ providedIn: 'root' })
export class PortalHomeService {
  private readonly http = inject(HttpClient);

  getHomeSummary(): Observable<HomeSummary> {
    if (environment.useMock) return getHomeSummaryMock();
    return this.http.get<HomeSummary>(apiUrl('/portal/home'));
  }
}
