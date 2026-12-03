export type TrainingType = 'COURSE' | 'CERTIFICATION' | 'DEGREE';

export interface TrainingDocumentDto {
  id: string;
  name: string;
}

export interface TrainingDto {
  id: string;
  name: string;
  issuer: string;
  type: TrainingType | null;
  obtainedAt: string;
  document: TrainingDocumentDto | null;
}

export interface TrainingInput {
  type: TrainingType;
  name: string;
  issuer: string;
  obtainedAt: string;
}

/** Respuesta paginada del listado del portal. */
export interface TrainingListResponse {
  items: TrainingDto[];
  nextCursor: string | null;
}

export const TRAINING_TYPES: readonly { value: TrainingType; label: string }[] = [
  { value: 'COURSE', label: 'Curso' },
  { value: 'CERTIFICATION', label: 'Certificación' },
  { value: 'DEGREE', label: 'Título' },
];

export const TRAINING_TYPE_LABELS: Record<TrainingType, string> = {
  COURSE: 'Curso',
  CERTIFICATION: 'Certificación',
  DEGREE: 'Título',
};
