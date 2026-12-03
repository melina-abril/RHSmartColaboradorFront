/** GET /api/portal/communications/:id. */
export interface PortalCommunicationDto {
  id: string;
  title: string;
  publishedAt: string;
  sender: string;
  recipients: string;
  text: string;
}

/** Respuesta paginada del listado de comunicados. */
export interface CommunicationsPageDto {
  items: PortalCommunicationDto[];
  nextCursor: string | null;
}
