import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, catchError, expand, map, reduce, switchMap, throwError } from 'rxjs';
import { ApiProblemError, errorMessage } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalRequestsService } from '../../data-access/portal-requests.service';
import { PortalRequestDto, REQUEST_STATUS } from '../../models/portal-requests.models';

@Component({
  selector: 'app-requests-page',
  imports: [DatePipe, LoadingState, EmptyState, ErrorAlert, StatusBadge],
  templateUrl: './requests-page.html',
  styleUrl: './requests-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'reload()' },
})
export class RequestsPage {
  /** Inicio puede abrir esta pantalla con ?action=new. */
  readonly action = input<string>();

  private readonly service = inject(PortalRequestsService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount(), action: this.action() }));

  protected readonly statusInfo = REQUEST_STATUS;
  protected readonly longDate = 'd MMM y';
  protected readonly selected = signal<PortalRequestDto | null>(null);
  protected readonly detailLoading = signal(false);
  protected readonly detailError = signal('');
  protected readonly formLoading = signal(false);
  protected readonly formError = signal('');

  protected readonly requestsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ action }) => {
        if (action === 'new') this.openForm();
        return toLoadState(
          this.service.listMyRequests().pipe(
            expand((page) => page.nextCursor === null ? EMPTY : this.service.listMyRequests(page.nextCursor)),
            reduce((all, page) => [...all, ...page.items], [] as PortalRequestDto[]),
            catchError((error: unknown) => {
              this.handleAccessError(error);
              return throwError(() => error);
            }),
          ),
          () => false,
        ).pipe(map((state): LoadState<PortalRequestDto[]> =>
          state.status === 'error'
            ? { status: 'error', message: 'No pudimos cargar tus solicitudes. Intenta nuevamente más tarde.' }
            : state,
        ));
      }),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalRequestDto[]> },
  );

  protected pending(items: readonly PortalRequestDto[]): PortalRequestDto[] {
    return items.filter((item) => item.status === 'PENDING');
  }

  protected history(items: readonly PortalRequestDto[]): PortalRequestDto[] {
    return items.filter((item) => item.status !== 'PENDING');
  }

  protected reload(): void {
    this.selected.set(null);
    this.detailError.set('');
    this.reloadCount.update((count) => count + 1);
  }

  protected openDetail(id: string): void {
    this.detailError.set('');
    this.selected.set(null);
    this.detailLoading.set(true);
    this.service.getMyRequest(id).subscribe({
      next: (request) => {
        this.detailLoading.set(false);
        this.selected.set(request);
      },
      error: (error: unknown) => {
        this.detailLoading.set(false);
        this.handleAccessError(error);
        this.detailError.set(error instanceof ApiProblemError && error.status === 404
          ? 'La solicitud no está disponible'
          : 'No pudimos abrir la solicitud. Intenta nuevamente más tarde.');
      },
    });
  }

  protected closeDetail(): void {
    this.selected.set(null);
  }

  protected openForm(): void {
    if (this.formLoading()) return;
    this.formError.set('');
    const tab = window.open('', '_blank');
    if (!tab) {
      this.formError.set('Habilita las ventanas emergentes para abrir el formulario de RH.');
      return;
    }
    this.formLoading.set(true);
    this.service.createRequestFormAccess().subscribe({
      next: (access) => {
        this.formLoading.set(false);
        try {
          const target = new URL(access.url, window.location.origin);
          if (!['http:', 'https:'].includes(target.protocol)) throw new Error('URL no admitida');
          tab.opener = null;
          tab.location.replace(target.href);
        } catch {
          tab.close();
          this.formError.set('No pudimos abrir el formulario de RH. Intenta nuevamente más tarde.');
        }
      },
      error: (error: unknown) => {
        tab.close();
        this.formLoading.set(false);
        this.handleAccessError(error);
        this.formError.set(errorMessage(error));
      },
    });
  }

  private handleAccessError(error: unknown): void {
    if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
      this.currentUser.clear();
      void this.router.navigate(['/login']);
    }
  }
}
