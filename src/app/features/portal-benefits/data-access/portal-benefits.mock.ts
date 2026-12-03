import { Observable } from 'rxjs';
import { mockResponse } from '../../../core/http/mock-response';
import { PortalBenefitsDto } from '../models/portal-benefits.models';

/** Respuesta de demostración con la misma forma que GET /api/portal/benefits. */
export function getMyBenefitsMock(): Observable<PortalBenefitsDto> {
  const asOf = new Date().toISOString().slice(0, 10);
  const expiresOn = `${Number(asOf.slice(0, 4)) + 1}-12-31`;

  return mockResponse({
    asOf,
    summary: [
      { category: 'VACATION', name: 'Vacaciones', assigned: 20, used: 8, available: 12, usedPercentage: 40, expiresOn },
      { category: 'STUDY', name: 'Días de estudio', assigned: 10, used: 2, available: 8, usedPercentage: 20, expiresOn },
      { category: 'MOVING', name: 'Días por mudanza', assigned: 1, used: 0, available: 1, usedPercentage: 0, expiresOn: null },
    ],
    items: [
      { id: 'vacation', name: 'Vacaciones', unit: 'DAYS', bagCode: 'VACATION', assigned: 20, used: 8, available: 12, expiresOn },
      { id: 'study', name: 'Días de estudio', unit: 'DAYS', bagCode: 'STUDY', assigned: 10, used: 2, available: 8, expiresOn },
      { id: 'moving', name: 'Días por mudanza', unit: 'DAYS', bagCode: 'MOVING', assigned: 1, used: 0, available: 1, expiresOn: null },
      { id: 'wellbeing', name: 'Bono de bienestar', unit: 'MONEY', bagCode: null, assigned: '120000.00', used: '35000.00', available: '85000.00', currency: 'ARS', originMonth: asOf.slice(0, 7), expiresOn: null },
      { id: 'connectivity', name: 'Bono de conectividad', unit: 'MONEY', bagCode: null, assigned: '60000.00', used: '45000.00', available: '15000.00', currency: 'ARS', originMonth: asOf.slice(0, 7), expiresOn: null },
    ],
  });
}
