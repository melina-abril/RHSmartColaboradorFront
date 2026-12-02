import { Observable } from 'rxjs';
import { mockError, mockResponse } from '../../../core/http/mock-response';
import { Communication } from '../models/portal-communications.models';

/** Publicaciones de demostración, ordenadas de la más reciente a la más antigua. */
const communications: Communication[] = [
  {
    id: 'communication-1',
    title: 'Inscripción a las capacitaciones de julio',
    publishedAt: '2026-06-17T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'Ya está disponible la inscripción a las capacitaciones internas de julio. Este mes se ofrecerán talleres de comunicación efectiva, seguridad de la información y herramientas de trabajo colaborativo.\n\nPuedes consultar los horarios y solicitar tu lugar hasta el 30 de junio a través de Recursos Humanos. Las plazas son limitadas y la confirmación se enviará por correo institucional.\n\nSi tienes alguna consulta, escribe a Recursos Humanos.',
  },
  {
    id: 'communication-2',
    title: 'Actualización de la cobertura médica',
    publishedAt: '2026-06-03T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'A partir de julio se actualizarán los canales de atención de la cobertura médica. Encontrarás los datos vigentes en la sección de beneficios de Mi perfil. Si necesitas asistencia para acceder, comunícate con Recursos Humanos.',
  },
  {
    id: 'communication-3',
    title: 'Jornada de bienestar: actividades de junio',
    publishedAt: '2026-05-22T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'Durante junio realizaremos una jornada de bienestar con actividades presenciales y virtuales. Recursos Humanos compartirá los horarios y las indicaciones para participar por correo institucional.',
  },
  {
    id: 'communication-4',
    title: 'Recordatorio para actualizar tu perfil técnico',
    publishedAt: '2026-05-08T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'Te invitamos a revisar tu perfil técnico en Mi perfil. Puedes actualizar tus conocimientos y adjuntar los títulos o certificados recientes para que Recursos Humanos los incorpore a tu legajo.',
  },
  {
    id: 'communication-5',
    title: 'Consulta de feriados en el calendario personal',
    publishedAt: '2026-04-17T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'Recuerda que en el calendario personal puedes consultar los feriados que te corresponden y tus ausencias aprobadas. Antes de planificar una licencia, revisa allí las fechas disponibles.',
  },
  {
    id: 'communication-6',
    title: 'Cómo consultar el estado de tus solicitudes',
    publishedAt: '2026-04-02T12:00:00Z',
    sender: 'Recursos Humanos',
    recipients: 'Todos los colaboradores',
    text: 'En Mis solicitudes puedes consultar los trámites pendientes y revisar el historial de solicitudes resueltas. Si tienes dudas sobre una solicitud, contacta a Recursos Humanos e indica el tipo de trámite y la fecha en que lo presentaste.',
  },
];

export function listMyCommunicationsMock(): Observable<Communication[]> {
  return mockResponse(communications);
}

export function getMyCommunicationMock(id: string): Observable<Communication> {
  const communication = communications.find((item) => item.id === id);
  return communication ? mockResponse(communication) : mockError(404, 'El comunicado no está disponible');
}
