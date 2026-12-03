import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalRequestsService } from '../../data-access/portal-requests.service';
import { PortalRequestDto, REQUEST_STATUS } from '../../models/portal-requests.models';

@Component({
  selector: 'app-request-detail-page',
  imports: [DatePipe, RouterLink, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './request-detail-page.html',
  styleUrl: './request-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestDetailPage {
  readonly id = input.required<string>();

  private readonly service = inject(PortalRequestsService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ id: this.id(), reload: this.reloadCount() }));
  protected readonly statusInfo = REQUEST_STATUS;
  protected readonly requestState = toSignal(
    toObservable(this.request).pipe(switchMap(({ id }) => toLoadState(this.service.getMyRequest(id)))),
    { initialValue: { status: 'loading' } as LoadState<PortalRequestDto> },
  );

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }
}
