import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { CurrentUser } from '../../../core/session/current-user';
import { CalendarDto } from '../models/portal-calendar.models';
import { getMyCalendarMock } from './portal-calendar.mock';

@Injectable({ providedIn: 'root' })
export class PortalCalendarService {
  private readonly http = inject(HttpClient);
  private readonly currentUser = inject(CurrentUser);

  /** GET /api/portal/calendar?year=&month=; el backend obtiene el legajo de la sesión. */
  getMyCalendar(year: number, month: number): Observable<CalendarDto> {
    if (environment.useMock) {
      return getMyCalendarMock(year, month, this.currentUser.user()?.name ?? 'Colaborador de prueba');
    }
    const params = new HttpParams().set('year', year).set('month', month);
    return this.http.get<CalendarDto>(apiUrl('/portal/calendar'), { params });
  }
}
