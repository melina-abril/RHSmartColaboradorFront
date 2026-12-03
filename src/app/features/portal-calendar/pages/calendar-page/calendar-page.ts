import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCalendarService } from '../../data-access/portal-calendar.service';
import { CalendarDto, CalendarEventDto } from '../../models/portal-calendar.models';

interface CalendarDay {
  key: string;
  number: number;
  inMonth: boolean;
  events: CalendarEventDto[];
}

function isoDay(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

@Component({
  selector: 'app-calendar-page',
  imports: [DatePipe, RouterLink, EmptyState, ErrorAlert, LoadingState],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {
  private readonly service = inject(PortalCalendarService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly today = new Date();

  protected readonly period = signal({ year: this.today.getFullYear(), month: this.today.getMonth() + 1 });
  protected readonly monthDate = computed(() => {
    const { year, month } = this.period();
    return new Date(Date.UTC(year, month - 1, 1));
  });
  protected readonly weekdays = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'] as const;
  protected readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ ...this.period(), reload: this.reloadCount() }));

  protected readonly calendarState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ year, month }) => toLoadState(
        this.service.getMyCalendar(year, month).pipe(
          tap({
            error: (error: unknown) => {
              if (error instanceof ApiProblemError && error.status === 403) {
                this.currentUser.clear();
                void this.router.navigate(['/login']);
              }
            },
          }),
        ),
        () => false,
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<CalendarDto> },
  );

  /** No muestra eventos de un mes anterior mientras se prepara la nueva consulta. */
  protected readonly visibleState = computed((): LoadState<CalendarDto> => {
    const state = this.calendarState();
    const period = this.period();
    if (state.status === 'ready' && (state.data.year !== period.year || state.data.month !== period.month)) {
      return { status: 'loading' };
    }
    return state;
  });

  protected readonly days = computed((): CalendarDay[] => {
    const period = this.period();
    const state = this.visibleState();
    const events = state.status === 'ready' ? state.data.events : [];
    const first = new Date(Date.UTC(period.year, period.month - 1, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const count = Math.ceil((offset + new Date(Date.UTC(period.year, period.month, 0)).getUTCDate()) / 7) * 7;
    return Array.from({ length: count }, (_, index) => {
      const date = new Date(Date.UTC(period.year, period.month - 1, index - offset + 1));
      const key = isoDay(date);
      const inMonth = date.getUTCMonth() === period.month - 1 && date.getUTCFullYear() === period.year;
      return {
        key,
        number: date.getUTCDate(),
        inMonth,
        events: inMonth ? events.filter((event) => event.kind === 'HOLIDAY'
          ? event.date.slice(0, 10) === key
          : event.startDate.slice(0, 10) <= key && event.endDate.slice(0, 10) >= key) : [],
      };
    });
  });

  protected changeMonth(delta: number): void {
    this.period.update(({ year, month }) => {
      const next = new Date(Date.UTC(year, month - 1 + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 };
    });
  }

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }
}
