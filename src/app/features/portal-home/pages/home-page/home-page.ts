import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalHomeService } from '../../data-access/portal-home.service';
import { HOME_EVENT_KIND, HOME_REQUEST_STATUS, HomeBalanceDto, HomeSummaryDto } from '../../models/portal-home.models';

@Component({
  selector: 'app-home-page',
  imports: [DatePipe, RouterLink, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly homeService = inject(PortalHomeService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));

  protected readonly requestStatus = HOME_REQUEST_STATUS;
  protected readonly eventKind = HOME_EVENT_KIND;
  protected readonly homeState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.homeService.getHomeSummary()))),
    { initialValue: { status: 'loading' } as LoadState<HomeSummaryDto> },
  );

  protected firstName(name: string): string {
    return name.trim().split(/\s+/)[0] ?? name;
  }

  protected usedPercentage(balance: HomeBalanceDto): number {
    if (balance.granted === null || balance.used === null || balance.granted <= 0) return 0;
    return Math.min(100, Math.max(0, (balance.used / balance.granted) * 100));
  }

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }
}
