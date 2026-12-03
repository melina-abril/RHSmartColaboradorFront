import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { PortalProfileDto } from '../models/portal-profile.models';

const profile: PortalProfileDto = {
  firstName: 'Sofía',
  lastName: 'Álvarez',
  employeeNumber: '00482',
  position: 'Analista funcional',
  status: 'ACTIVE',
  documentType: 'DNI',
  documentNumber: '35.482.916',
  birthDate: '1991-03-14',
  email: 'sofia.alvarez@example.com',
  phone: null,
  address: null,
  company: 'Techforb',
  department: 'Consultoría tecnológica',
  hireDate: '2023-04-03',
  modality: 'HIBRIDO',
  client: null,
  project: null,
  contract: {
    id: 'contract-demo-482',
    fileName: 'Contrato laboral - Sofía Álvarez.pdf',
    contentType: 'application/pdf',
    size: null,
    createdAt: '2023-04-03T12:00:00Z',
  },
};

/** PDF pequeño y válido para probar Abrir y Descargar sin consultar otro legajo. */
function demoContract(): Blob {
  const stream = 'BT /F1 16 Tf 72 740 Td (Contrato laboral de demostracion) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return new Blob([pdf], { type: 'application/pdf' });
}

export function getMyProfileMock(): Observable<PortalProfileDto> {
  return mockResponse(profile);
}

export function openMyContractMock(documentId: string): Observable<Blob> {
  if (documentId !== profile.contract?.id) return mockError(404, 'No hay un contrato disponible en tu legajo.');
  return mockResponse(demoContract());
}

export function downloadMyContractMock(documentId: string): Observable<Blob> {
  if (documentId !== profile.contract?.id) return mockError(404, 'No hay un contrato disponible en tu legajo.');
  return mockResponse(demoContract());
}
