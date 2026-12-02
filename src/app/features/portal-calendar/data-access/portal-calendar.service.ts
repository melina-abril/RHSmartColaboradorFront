import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../../core/http/api-url';
import { CalendarPeriod, CalendarResponse } from '../models/portal-calendar.models';
import { getMyCalendarMock } from './portal-calendar.mock';

@Injectable({ providedIn: 'root' })
export class PortalCalendarService {
  private readonly http = inject(HttpClient);

  getMyCalendar(period: CalendarPeriod): Observable<CalendarResponse> {
    if (environment.useMock) return getMyCalendarMock(period);
    const params = new HttpParams().set('year', period.year).set('month', period.month);
    return this.http.get<CalendarResponse>(apiUrl('/portal/calendar'), { params });
  }
}
