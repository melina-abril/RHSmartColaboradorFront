import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalRequestsService } from '../../data-access/portal-requests.service';
import { PortalRequest, REQUEST_STATUS } from '../../models/portal-requests.models';

@Component({
  selector: 'app-request-detail-page',
  imports: [DatePipe, RouterLink, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './request-detail-page.html',
  styleUrl: './request-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestDetailPage {
  readonly id = input.required<string>();
  private readonly service = inject(PortalRequestsService);
  protected readonly statusInfo = REQUEST_STATUS;

  protected readonly detailState = toSignal(
    toObservable(this.id).pipe(switchMap((id) => toLoadState(
      this.service.getMyRequest(id).pipe(
        catchError((error: unknown) => throwError(() =>
          error instanceof ApiProblemError && error.status === 404
            ? new ApiProblemError({ ...error.problem, detail: 'La solicitud no está disponible' })
            : error,
        )),
      ),
    ))),
    { initialValue: { status: 'loading' } as LoadState<PortalRequest> },
  );
}
