/** Datos de solo consulta del legajo vinculado a la sesión. */
export interface PersonalData {
  fullName: string | null;
  documentType: string | null;
  documentNumber: string | null;
  birthDate: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface EmploymentData {
  company: string;
  employeeNumber: string;
  position: string | null;
  department: string | null;
  startDate: string | null;
  modality: string | null;
  client: string | null;
  project: string | null;
  status: string | null;
}

export interface ContractDocument {
  documentId: string;
  fileName: string;
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedAt: string | null;
}

export interface PortalProfile {
  personal: PersonalData;
  employment: EmploymentData;
  contract: ContractDocument | null;
}
