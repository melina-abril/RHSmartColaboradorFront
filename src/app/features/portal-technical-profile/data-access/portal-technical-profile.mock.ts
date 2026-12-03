import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { TrainingDto, TrainingInput, TrainingPage } from '../models/portal-technical-profile.models';

let training: TrainingDto[] = [
  { id: 'training-1', name: 'Licenciatura en Sistemas', issuer: 'Universidad de Buenos Aires', type: 'DEGREE', obtainedAt: '2020-12-15', document: { id: 'document-1', name: 'Titulo_Sistemas.pdf' } },
  { id: 'training-2', name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', type: 'CERTIFICATION', obtainedAt: '2024-03-12', document: { id: 'document-2', name: 'Certificado_AWS.pdf' } },
  { id: 'training-3', name: 'Análisis de datos con Python', issuer: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2023-11-09', document: { id: 'document-3', name: 'Curso_Python.pdf' } },
  { id: 'training-4', name: 'Professional Scrum Master I', issuer: 'Scrum.org', type: 'CERTIFICATION', obtainedAt: '2022-08-18', document: { id: 'document-4', name: 'Certificado_PSMI.pdf' } },
  { id: 'training-5', name: 'Diseño de APIs REST', issuer: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2022-05-20', document: null },
];

const documents = new Map<string, Blob>();
const samplePdf = new Blob(['%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'], { type: 'application/pdf' });

export function listMyTrainingMock(cursor: string | null): Observable<TrainingPage> {
  const start = cursor === null ? 0 : Number(cursor);
  if (!Number.isInteger(start) || start < 0 || start > training.length) return mockError(422, 'El cursor de paginación no es válido.');
  const end = Math.min(start + 10, training.length);
  return mockResponse({ items: training.slice(start, end), nextCursor: end < training.length ? String(end) : null });
}

export function createMyTrainingMock(input: TrainingInput, file: File): Observable<TrainingDto> {
  if (!input.name.trim() || !input.issuer.trim() || !input.obtainedAt || !file.name) {
    return mockError(422, 'Completa todos los campos.', { file: !file.name ? ['Completa este campo.'] : [] });
  }
  const id = `training-${Date.now()}`;
  const item: TrainingDto = {
    id,
    name: input.name.trim(),
    issuer: input.issuer.trim(),
    type: input.type,
    obtainedAt: input.obtainedAt,
    document: { id: `document-${id}`, name: file.name },
  };
  documents.set(id, file);
  training = [item, ...training];
  return mockResponse(item);
}

export function getMyTrainingDocumentMock(id: string): Observable<Blob> {
  const item = training.find((entry) => entry.id === id);
  if (!item?.document) return mockError(404, 'El documento no está disponible.');
  return mockResponse(documents.get(id) ?? samplePdf);
}
