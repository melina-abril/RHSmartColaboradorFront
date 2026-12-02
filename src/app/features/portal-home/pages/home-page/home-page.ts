import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalHomeService } from '../../data-access/portal-home.service';
import { BALANCE_CATEGORIES, BalanceCategory, HomeBalance, HomeSummary } from '../../models/portal-home.models';

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, RouterLink, ErrorAlert, LoadingState],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly service = inject(PortalHomeService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));

  protected readonly categories = BALANCE_CATEGORIES;
  protected readonly homeState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.service.getHomeSummary()))),
    { initialValue: { status: 'loading' } as LoadState<HomeSummary> },
  );

  protected balanceFor(balances: readonly HomeBalance[], category: BalanceCategory): HomeBalance | undefined {
    return balances.find((balance) => balance.category === category);
  }

  protected usedPercentage(balance: HomeBalance): number {
    return balance.assigned > 0 ? Math.min(100, Math.max(0, (balance.used / balance.assigned) * 100)) : 0;
  }

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }
}
