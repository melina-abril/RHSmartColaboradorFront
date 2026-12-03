import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalHomeService } from '../../data-access/portal-home.service';
import {
  HOME_EVENT_KIND, HOME_REQUEST_STATUS, HomeBalanceDto, HomeSummaryDto,
} from '../../models/portal-home.models';

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, RouterLink, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly homeService = inject(PortalHomeService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());

  protected readonly requestStatus = HOME_REQUEST_STATUS;
  protected readonly eventKind = HOME_EVENT_KIND;
  protected readonly longDate = "d 'de' MMMM 'de' y";
  protected readonly homeState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(this.homeService.getHomeSummary().pipe(
        catchError((error: unknown) => {
          if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
            return throwError(() => error);
          }
          return throwError(() => new ApiProblemError({
            title: 'Error al cargar el resumen', status: 500,
            detail: 'No pudimos cargar tu resumen. Intenta nuevamente más tarde.',
          }));
        }),
      ))),
    ),
    { initialValue: { status: 'loading' } as LoadState<HomeSummaryDto> },
  );

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected usedPercentage(balance: HomeBalanceDto): number {
    if (balance.granted === null || balance.used === null || balance.granted <= 0) return 0;
    return Math.max(0, Math.min(100, (balance.used / balance.granted) * 100));
  }
}
