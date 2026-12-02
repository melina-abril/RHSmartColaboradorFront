import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { toPage } from '../../../shared/models/page';
import { Training, TrainingPage, TrainingRequest } from '../models/portal-technical-profile.models';

let training: Training[] = [
  { id: 'training-1', name: 'Licenciatura en Sistemas', institution: 'Universidad de Buenos Aires', type: 'DEGREE', obtainedAt: '2020-12-15', document: { name: 'Titulo_Sistemas.pdf' } },
  { id: 'training-2', name: 'AWS Certified Cloud Practitioner', institution: 'Amazon Web Services', type: 'CERTIFICATION', obtainedAt: '2024-03-12', document: { name: 'Certificado_AWS.pdf' } },
  { id: 'training-3', name: 'Análisis de datos con Python', institution: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2023-11-20', document: { name: 'Curso_Python.pdf' } },
  { id: 'training-4', name: 'Professional Scrum Master I', institution: 'Scrum.org', type: 'CERTIFICATION', obtainedAt: '2022-08-10', document: { name: 'Certificado_PSMI.pdf' } },
  { id: 'training-5', name: 'Diseño de APIs REST', institution: 'Universidad Tecnológica Nacional', type: 'COURSE', obtainedAt: '2022-05-17', document: { name: 'Curso_APIs.pdf' } },
];

const documents = new Map<string, Blob>();

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) && value <= new Date().toISOString().slice(0, 10);
}

export function listMyTrainingMock(page: number, size: number): Observable<TrainingPage> {
  return mockResponse(toPage(training, page, size));
}

export function createMyTrainingMock(request: TrainingRequest): Observable<Training> {
  const errors: Record<string, string[]> = {};
  if (!['COURSE', 'CERTIFICATION', 'DEGREE'].includes(request.type)) errors['type'] = ['Selecciona un tipo de formación válido.'];
  if (!request.name.trim()) errors['name'] = ['Completa este campo.'];
  if (!request.institution.trim()) errors['institution'] = ['Completa este campo.'];
  if (!validDate(request.obtainedAt)) errors['obtainedAt'] = ['Ingresa una fecha de obtención válida.'];
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(request.document.type)) errors['document'] = ['Adjunta un archivo PDF, JPG o PNG.'];
  if (Object.keys(errors).length) return mockError(422, 'Revisa los datos de la formación.', errors);

  const created: Training = {
    id: `training-${Date.now()}`,
    type: request.type,
    name: request.name.trim(),
    institution: request.institution.trim(),
    obtainedAt: request.obtainedAt,
    document: { name: request.document.name },
  };
  documents.set(created.id, request.document);
  training = [created, ...training];
  return mockResponse(created);
}

export function getMyTrainingDocumentMock(id: string): Observable<Blob> {
  const record = training.find((item) => item.id === id);
  if (!record?.document) return mockError(404, 'El documento no está disponible.');
  const stored = documents.get(id);
  if (stored) return mockResponse(stored);
  return mockResponse(new Blob(['Documento de demostración del perfil técnico.'], { type: 'application/pdf' }));
}
