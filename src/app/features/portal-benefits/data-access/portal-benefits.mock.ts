import { Observable } from 'rxjs';
import { mockResponse } from '../../../core/http/mock-response';
import { BenefitsResponse } from '../models/portal-benefits.models';

/** Datos de demostración con la misma forma que la respuesta del servicio. */
export function getMyBenefitsMock(): Observable<BenefitsResponse> {
  return mockResponse<BenefitsResponse>({
    referenceDate: new Date().toISOString().slice(0, 10),
    benefits: [
      { name: 'Vacaciones', unit: 'DAYS', assigned: 20, used: 8, available: 12, expiresAt: '2027-12-31' },
      { name: 'Días de estudio', unit: 'DAYS', assigned: 10, used: 2, available: 8, expiresAt: '2027-12-31' },
      { name: 'Días por mudanza', unit: 'DAYS', assigned: 1, used: 0, available: 1, expiresAt: null },
      { name: 'Bono de bienestar', unit: 'MONEY', assigned: 120000, used: 35000, available: 85000, expiresAt: '2027-12-31' },
      { name: 'Bono de conectividad', unit: 'MONEY', assigned: 60000, used: 45000, available: 15000, expiresAt: '2027-12-31' },
    ],
  });
}
