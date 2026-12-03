import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { TrainingDto, TrainingInput, TrainingListResponse } from '../models/portal-technical-profile.models';

let training: TrainingDto[] = [
  { id: 'training-1', name: 'Licenciatura en Sistemas', issuer: 'Universidad de Buenos Aires', type: 'DEGREE', obtainedAt: '2020-12-15', document: { id: 'document-1', name: 'Título_Sistemas.pdf' } },
  { id: 'training-2', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', type: 'CERTIFICATION', obtainedAt: '2024-03-12', document: { id: 'document-2', name: 'Certificado_AWS.pdf' } },
  { id: 'training-3', name: 'Análisis de datos con Python', issuer: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2023-11-08', document: { id: 'document-3', name: 'Curso_Python.pdf' } },
  { id: 'training-4', name: 'Professional Scrum Master I', issuer: 'Scrum.org', type: 'CERTIFICATION', obtainedAt: '2022-08-18', document: { id: 'document-4', name: 'Certificado_PSMI.pdf' } },
  { id: 'training-5', name: 'Diseño de APIs REST', issuer: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2022-05-10', document: { id: 'document-5', name: 'Curso_APIs.pdf' } },
];

const documents = new Map<string, Blob>();
const PAGE_SIZE = 10;

/** Archivo PDF de demostración, sin datos personales. */
function examplePdf(): Blob {
  const header = '%PDF-1.4\n';
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 150] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Length 66 >>\nstream\nBT /F1 14 Tf 30 90 Td (Documento de formacion de demostracion) Tj ET\nendstream\nendobj\n',
  ];
  let content = header;
  const offsets = [0];
  for (const object of objects) {
    offsets.push(content.length);
    content += object;
  }
  const xref = content.length;
  content += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) content += `${String(offset).padStart(10, '0')} 00000 n \n`;
  content += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([content], { type: 'application/pdf' });
}

for (const item of training) documents.set(item.id, examplePdf());

export function listTrainingMock(cursor: string | null): Observable<TrainingListResponse> {
  const start = cursor === null ? 0 : Number(cursor);
  if (!Number.isInteger(start) || start < 0 || start > training.length) {
    return mockError(422, 'El cursor de la lista no es válido.');
  }
  const items = training.slice(start, start + PAGE_SIZE);
  const next = start + PAGE_SIZE;
  return mockResponse({ items, nextCursor: next < training.length ? String(next) : null });
}

export function createTrainingMock(input: TrainingInput, file: File): Observable<TrainingDto> {
  const errors: Record<string, string[]> = {};
  if (!['COURSE', 'CERTIFICATION', 'DEGREE'].includes(input.type)) errors['type'] = ['Selecciona un tipo de formación válido'];
  if (!input.name.trim()) errors['name'] = ['Completa este campo'];
  if (!input.issuer.trim()) errors['issuer'] = ['Completa este campo'];
  const date = new Date(`${input.obtainedAt}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.obtainedAt) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== input.obtainedAt || input.obtainedAt > new Date().toISOString().slice(0, 10)) {
    errors['obtainedAt'] = ['Ingresa una fecha de obtención válida'];
  }
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) errors['file'] = ['Adjunta un archivo PDF, JPG o PNG'];
  if (Object.keys(errors).length) return mockError(422, 'Revisa los campos de la formación.', errors);

  const id = `training-${Date.now()}`;
  const item: TrainingDto = {
    id,
    type: input.type,
    name: input.name.trim(),
    issuer: input.issuer.trim(),
    obtainedAt: input.obtainedAt,
    document: { id: `document-${id}`, name: file.name },
  };
  documents.set(id, file);
  training = [item, ...training];
  return mockResponse(item);
}

export function getTrainingDocumentMock(id: string): Observable<Blob> {
  const item = training.find((entry) => entry.id === id);
  const document = item?.document ? documents.get(id) : undefined;
  return document ? mockResponse(document) : mockError(404, 'El documento no está disponible');
}
