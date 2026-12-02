import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalProfile } from '../models/portal-profile.models';

const profile: PortalProfile = {
  personal: {
    fullName: 'Sofía Álvarez',
    documentType: 'DNI',
    documentNumber: '35.482.916',
    birthDate: '1991-03-14',
    email: 'sofia.alvarez@example.com',
    phone: '+54 11 4555-0182',
    address: 'Av. Cabildo 1840, CABA',
  },
  employment: {
    company: 'Techforb',
    employeeNumber: '00482',
    position: 'Analista funcional',
    department: 'Consultoría tecnológica',
    startDate: '2023-04-03',
    modality: 'Híbrida',
    client: 'Banco Horizonte',
    project: 'Plataforma de atención digital',
    status: 'Activo',
  },
  contract: {
    documentId: 'contract-demo-482',
    fileName: 'Contrato laboral - Sofía Álvarez.txt',
    mimeType: 'text/plain',
    sizeBytes: 78,
    uploadedAt: '2023-04-03T12:00:00Z',
  },
};

export function getMyProfileMock(): Observable<PortalProfile> {
  return mockResponse(profile);
}

export function getMyContractMock(documentId: string): Observable<Blob> {
  if (!profile.contract || documentId !== profile.contract.documentId) {
    return mockError(404, 'No hay un contrato disponible en tu legajo.');
  }
  const content = 'Contrato laboral de demostración. Este archivo no es un documento válido.\n';
  return mockResponse(new Blob([content], { type: profile.contract.mimeType ?? 'text/plain' }));
}
