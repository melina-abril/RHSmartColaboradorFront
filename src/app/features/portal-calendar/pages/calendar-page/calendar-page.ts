import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCalendarService } from '../../data-access/portal-calendar.service';
import { CalendarDay, CalendarEvent, CalendarPeriod, CalendarResponse } from '../../models/portal-calendar.models';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] as const;
const WEEKDAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'] as const;

@Component({
  selector: 'app-calendar-page',
  imports: [DatePipe, RouterLink, ErrorAlert, LoadingState],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {
  private readonly service = inject(PortalCalendarService);
  private readonly today = new Date();

  protected readonly weekdays = WEEKDAYS;
  protected readonly period = signal<CalendarPeriod>({ year: this.today.getFullYear(), month: this.today.getMonth() + 1 });
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ period: this.period(), reload: this.reloadCount() }));
  protected readonly monthLabel = computed(() => `${MONTHS[this.period().month - 1]} de ${this.period().year}`);
  protected readonly calendarState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ period }) => toLoadState(this.service.getMyCalendar(period), () => false)),
    ),
    { initialValue: { status: 'loading' } as LoadState<CalendarResponse> },
  );
  protected readonly days = computed<CalendarDay[]>(() => {
    const state = this.calendarState();
    if (state.status !== 'ready') return [];
    const { year, month } = this.period();
    const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const lastDay = new Date(year, month, 0).getDate();
    const total = Math.ceil((offset + lastDay) / 7) * 7;
    const result: CalendarDay[] = [];
    for (let index = 0; index < total; index++) {
      const current = new Date(year, month - 1, index - offset + 1);
      const dayDate = this.isoDate(current);
      const inMonth = current.getMonth() === month - 1 && current.getFullYear() === year;
      result.push({
        date: dayDate,
        day: current.getDate(),
        inMonth,
        events: inMonth ? state.data.events.filter((event) => event.startDate <= dayDate && event.endDate >= dayDate) : [],
      });
    }
    return result;
  });

  protected changeMonth(delta: number): void {
    this.period.update(({ year, month }) => {
      const next = new Date(year, month - 1 + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() + 1 };
    });
  }

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected eventPeriod(event: CalendarEvent): string {
    return event.startDate === event.endDate ? 'Fecha' : 'Período';
  }

  private isoDate(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
