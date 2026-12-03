/** Misma forma que PortalContractDto del backend. */
export interface PortalContractDto {
  id: string;
  fileName: string;
  contentType: string | null;
  size: number | null;
  createdAt: string | null;
}

/** Misma forma que PortalProfileDto del backend. */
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
