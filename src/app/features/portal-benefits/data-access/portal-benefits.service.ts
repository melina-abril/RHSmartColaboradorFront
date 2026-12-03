import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { PortalBenefitsDto } from '../models/portal-benefits.models';
import { getMyBenefitsMock } from './portal-benefits.mock';

@Injectable({ providedIn: 'root' })
export class PortalBenefitsService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/benefits. La identidad se obtiene de la sesión, nunca de parámetros del cliente. */
  getMyBenefits(): Observable<PortalBenefitsDto> {
    if (environment.useMock) return getMyBenefitsMock();
    return this.http.get<PortalBenefitsDto>(apiUrl('/portal/benefits'));
  }
}
