export type TrainingType = 'COURSE' | 'CERTIFICATION' | 'DEGREE';

export interface TrainingDocument {
  name: string;
}

export interface Training {
  id: string;
  type: TrainingType;
  name: string;
  institution: string;
  obtainedAt: string;
  document: TrainingDocument | null;
}

export interface TrainingPage {
  items: Training[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface TrainingRequest {
  type: TrainingType;
  name: string;
  institution: string;
  obtainedAt: string;
  document: File;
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
