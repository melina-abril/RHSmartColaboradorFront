export interface PortalCommunicationDto {
  id: string;
  title: string;
  publishedAt: string;
  sender: string;
  recipients: string;
  text: string;
}

/** Respuesta de la consulta paginada de comunicados. */
export interface PortalCommunicationsPage {
  items: PortalCommunicationDto[];
  nextCursor: string | null;
}
