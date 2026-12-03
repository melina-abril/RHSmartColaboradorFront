import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { CalendarDto, CalendarPeriod } from '../models/portal-calendar.models';
import { getMyCalendarMock } from './portal-calendar.mock';

@Injectable({ providedIn: 'root' })
export class PortalCalendarService {
  private readonly http = inject(HttpClient);

  /** GET /api/portal/calendar?year=…&month=…; la sesión determina el legajo y la empresa. */
  getMyCalendar(period: CalendarPeriod): Observable<CalendarDto> {
    if (environment.useMock) return getMyCalendarMock(period);
    const params = new HttpParams().set('year', period.year).set('month', period.month);
    return this.http.get<CalendarDto>(apiUrl('/portal/calendar'), { params });
  }
}
