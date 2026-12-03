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
import { PortalBenefitsDto } from '../../models/portal-benefits.models';

@Component({
  selector: 'app-benefits-page',
  imports: [DatePipe, MoneyPipe, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './benefits-page.html',
  styleUrl: './benefits-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BenefitsPage {
  private readonly benefitsService = inject(PortalBenefitsService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));

  protected readonly benefitsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(
        this.benefitsService.getMyBenefits().pipe(
          tap({
            error: (error: unknown) => {
              if (error instanceof ApiProblemError && error.status === 403) {
                this.currentUser.clear();
                void this.router.navigateByUrl('/login');
              }
            },
          }),
        ),
        (data) => data.items.length === 0,
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalBenefitsDto> },
  );

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected progressWidth(percentage: number): number {
    return Number.isFinite(percentage) ? Math.max(0, Math.min(100, percentage)) : 0;
  }

  /** Los importes del contrato son strings decimales; MoneyPipe recibe números. */
  protected moneyAmount(value: string): number | null {
    const amount = Number(value);
    return value.trim() !== '' && Number.isFinite(amount) ? amount : null;
  }
}
