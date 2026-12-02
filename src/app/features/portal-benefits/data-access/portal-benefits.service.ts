import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { BenefitsResponse } from '../models/portal-benefits.models';
import { getMyBenefitsMock } from './portal-benefits.mock';

@Injectable({ providedIn: 'root' })
export class PortalBenefitsService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/benefits: la empresa y el legajo se toman de la sesión en el backend. */
  getMyBenefits(): Observable<BenefitsResponse> {
    if (environment.useMock) return getMyBenefitsMock();
    return this.http.get<BenefitsResponse>(apiUrl('/portal/benefits'));
  }
}
