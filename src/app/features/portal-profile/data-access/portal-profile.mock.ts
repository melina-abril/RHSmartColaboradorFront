import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalProfileDto } from '../models/portal-profile.models';

const profile: PortalProfileDto = {
  firstName: 'Lucía',
  lastName: 'Moreno',
  employeeNumber: '00482',
  position: 'Analista funcional',
  status: 'ACTIVE',
  documentType: 'DNI',
  documentNumber: '35.482.916',
  birthDate: '1991-03-14',
  email: 'lucia.moreno@example.com',
  phone: '+54 11 4555-0182',
  address: 'Av. Cabildo 1840, CABA',
  company: 'Techforb',
  department: 'Consultoría tecnológica',
  hireDate: '2023-04-03',
  modality: 'Híbrida',
  client: 'Banco Horizonte',
  project: 'Plataforma de atención digital',
  contract: {
    id: 'contract-demo-482',
    fileName: 'Contrato laboral - Lucia Moreno.txt',
    contentType: 'text/plain',
    size: 112,
    createdAt: '2023-04-03T12:00:00Z',
  },
};

export function getMyProfileMock(): Observable<PortalProfileDto> {
  return mockResponse(profile);
}

function contractMock(documentId: string): Observable<Blob> {
  if (documentId !== profile.contract?.id) return mockError(404, 'No hay un contrato disponible en tu legajo.');
  const content = 'Contrato laboral de demostración\nLucía Moreno · Legajo 00482\nEste archivo es un ejemplo y no tiene validez contractual.\n';
  return mockResponse(new Blob([content], { type: 'text/plain' }));
}

export function openMyContractMock(documentId: string): Observable<Blob> {
  return contractMock(documentId);
}

export function downloadMyContractMock(documentId: string): Observable<Blob> {
  return contractMock(documentId);
}
