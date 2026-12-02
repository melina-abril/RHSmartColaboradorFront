/** Publicación destinada al colaborador autenticado. Las fechas son cadenas ISO 8601. */
export interface Communication {
  id: string;
  title: string;
  publishedAt: string;
  sender: string;
  recipients: string;
  text: string;
}
