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

/** Respuesta paginada de GET /api/portal/technical-profile. */
export interface TrainingPage {
  items: TrainingDto[];
  nextCursor: string | null;
}

export const TRAINING_TYPES: Record<TrainingType, string> = {
  COURSE: 'Curso',
  CERTIFICATION: 'Certificación',
  DEGREE: 'Título',
};
