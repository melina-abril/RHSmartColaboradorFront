export interface PortalContractDto {
  id: string;
  fileName: string;
  contentType: string | null;
  size: number | null;
  createdAt: string | null;
}

export interface PortalProfileDto {
  firstName: string;
  lastName: string;
  employeeNumber: string;
  position: string | null;
  status: string;
  documentType: string | null;
  documentNumber: string | null;
  birthDate: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  company: string;
  department: string | null;
  hireDate: string | null;
  modality: string | null;
  client: string | null;
  project: string | null;
  contract: PortalContractDto | null;
}

/** Los códigos no definidos por el contrato se muestran como datos no informados. */
export const EMPLOYMENT_STATUS: Readonly<Record<string, string>> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  ON_LEAVE: 'De licencia',
  TERMINATED: 'Desvinculado',
};

export const WORK_MODALITY: Readonly<Record<string, string>> = {
  PRESENCIAL: 'Presencial',
  REMOTO: 'Remoto',
  HIBRIDO: 'Híbrido',
  ONSITE: 'Presencial',
  REMOTE: 'Remoto',
  HYBRID: 'Híbrido',
};
