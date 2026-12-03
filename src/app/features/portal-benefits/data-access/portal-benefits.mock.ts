import { Observable } from 'rxjs';
import { mockResponse } from '../../../core/http/mock-response';
import { PortalBenefitsDto } from '../models/portal-benefits.models';

/** Datos de demostración con la misma estructura que GET /api/portal/benefits. */
export function getMyBenefitsMock(): Observable<PortalBenefitsDto> {
  const asOf = new Date().toISOString().slice(0, 10);
  return mockResponse<PortalBenefitsDto>({
    asOf,
    summary: [
      { category: 'VACATION', name: 'Vacaciones', assigned: 20, used: 8, available: 12, usedPercentage: 40, expiresOn: '2027-12-31' },
      { category: 'STUDY', name: 'Días de estudio', assigned: 10, used: 2, available: 8, usedPercentage: 20, expiresOn: '2027-12-31' },
      { category: 'MOVING', name: 'Días por mudanza', assigned: 1, used: 0, available: 1, usedPercentage: 0, expiresOn: null },
    ],
    items: [
      { id: 'vacation', name: 'Vacaciones', unit: 'DAYS', bagCode: 'VACATION', assigned: 20, used: 8, available: 12, expiresOn: '2027-12-31' },
      { id: 'study', name: 'Días de estudio', unit: 'DAYS', bagCode: 'STUDY', assigned: 10, used: 2, available: 8, expiresOn: '2027-12-31' },
      { id: 'moving', name: 'Días por mudanza', unit: 'DAYS', bagCode: 'MOVING', assigned: 1, used: 0, available: 1, expiresOn: null },
      { id: 'wellbeing', name: 'Bono de bienestar', unit: 'MONEY', bagCode: null, assigned: '120000.00', used: '35000.00', available: '85000.00', currency: 'ARS', originMonth: '2027-01', expiresOn: null },
      { id: 'connectivity', name: 'Bono de conectividad', unit: 'MONEY', bagCode: null, assigned: '60000.00', used: '45000.00', available: '15000.00', currency: 'ARS', originMonth: '2027-01', expiresOn: null },
    ],
  });
}
