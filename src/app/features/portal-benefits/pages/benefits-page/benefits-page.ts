import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { MoneyPipe } from '../../../../shared/pipes/money.pipe';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalBenefitsService } from '../../data-access/portal-benefits.service';
import { Benefit, BenefitsResponse } from '../../models/portal-benefits.models';

const SUMMARY_NAMES: readonly string[] = ['Vacaciones', 'Días de estudio', 'Días por mudanza'];

@Component({
  selector: 'app-benefits-page',
  imports: [DatePipe, MoneyPipe, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './benefits-page.html',
  styleUrl: './benefits-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenefitsPage {
  private readonly service = inject(PortalBenefitsService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);

  protected readonly benefitsState = toSignal(
    toObservable(this.reloadCount).pipe(
      switchMap(() => toLoadState(
        this.service.getMyBenefits().pipe(
          tap({
            error: (error: unknown) => {
              if (error instanceof ApiProblemError && error.status === 403) {
                this.currentUser.clear();
                void this.router.navigateByUrl('/login');
              }
            },
          }),
        ),
        (response) => response.benefits.length === 0,
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<BenefitsResponse> },
  );

  protected readonly daySummary = computed(() => {
    const state = this.benefitsState();
    return state.status === 'ready'
      ? state.data.benefits.filter((benefit) => benefit.unit === 'DAYS' && SUMMARY_NAMES.includes(benefit.name))
      : [];
  });

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected usedPercentage(benefit: Benefit): number {
    if (benefit.assigned <= 0) return 0;
    return Math.max(0, Math.min(100, (benefit.used / benefit.assigned) * 100));
  }
}
