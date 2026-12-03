import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCalendarService } from '../../data-access/portal-calendar.service';
import { CalendarDto, CalendarEventDto, CalendarPeriod } from '../../models/portal-calendar.models';

interface CalendarDay {
  date: string;
  number: number;
  currentMonth: boolean;
  events: CalendarEventDto[];
  hasAbsence: boolean;
  hasHoliday: boolean;
}

@Component({
  selector: 'app-calendar-page',
  imports: [DatePipe, RouterLink, LoadingState, ErrorAlert, EmptyState],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {
  private readonly calendarService = inject(PortalCalendarService);
  private readonly today = new Date();
  protected readonly weekdays = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
  protected readonly period = signal<CalendarPeriod>({ year: this.today.getFullYear(), month: this.today.getMonth() + 1 });
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ period: this.period(), reload: this.reloadCount() }));

  protected readonly calendarState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ period }) => toLoadState(this.calendarService.getMyCalendar(period), () => false)),
    ),
    { initialValue: { status: 'loading' } as LoadState<CalendarDto> },
  );

  protected readonly calendarDays = computed(() => {
    const state = this.calendarState();
    return state.status === 'ready' ? this.buildDays(state.data) : [];
  });

  protected changeMonth(delta: number): void {
    const { year, month } = this.period();
    const next = month + delta;
    const nextYear = year + (next < 1 ? -1 : next > 12 ? 1 : 0);
    if (nextYear < 1 || nextYear > 9999) return;
    this.period.set({ year: nextYear, month: next < 1 ? 12 : next > 12 ? 1 : next });
  }

  protected canChangeMonth(delta: number): boolean {
    const { year, month } = this.period();
    return !(delta < 0 && year === 1 && month === 1) && !(delta > 0 && year === 9999 && month === 12);
  }

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected monthDate(calendar: CalendarDto): Date {
    return new Date(calendar.year, calendar.month - 1, 1);
  }

  protected eventDate(event: CalendarEventDto): string {
    return event.kind === 'HOLIDAY' ? event.date : event.startDate;
  }

  private buildDays(calendar: CalendarDto): CalendarDay[] {
    const first = new Date(Date.UTC(calendar.year, calendar.month - 1, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(calendar.year, calendar.month, 0)).getUTCDate();
    const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
    const days: CalendarDay[] = [];

    for (let index = 0; index < cellCount; index += 1) {
      const date = new Date(Date.UTC(calendar.year, calendar.month - 1, 1 - offset + index));
      const iso = `${String(date.getUTCFullYear()).padStart(4, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
      const currentMonth = date.getUTCMonth() + 1 === calendar.month && date.getUTCFullYear() === calendar.year;
      const events = currentMonth ? calendar.events.filter((event) =>
        event.kind === 'HOLIDAY' ? event.date === iso : event.startDate <= iso && event.endDate >= iso,
      ) : [];
      days.push({
        date: iso,
        number: date.getUTCDate(),
        currentMonth,
        events,
        hasAbsence: events.some((event) => event.kind === 'ABSENCE'),
        hasHoliday: events.some((event) => event.kind === 'HOLIDAY'),
      });
    }
    return days;
  }
}
