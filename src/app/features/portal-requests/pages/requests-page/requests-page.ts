import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, expand, reduce, switchMap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalRequestsService } from '../../data-access/portal-requests.service';
import { PortalRequest, REQUEST_STATUS } from '../../models/portal-requests.models';

@Component({
  selector: 'app-requests-page',
  imports: [DatePipe, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './requests-page.html',
  styleUrl: './requests-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:focus)': 'reload()',
    '(document:visibilitychange)': 'onVisibilityChange()',
  },
})
export class RequestsPage {
  private readonly service = inject(PortalRequestsService);
  private readonly router = inject(Router);
  private readonly currentUser = inject(CurrentUser);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));

  protected readonly statusInfo = REQUEST_STATUS;
  protected readonly openingId = signal<string | null>(null);
  protected readonly openingForm = signal(false);
  protected readonly detailError = signal('');
  protected readonly formError = signal('');

  protected readonly requestsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(
        this.service.listMyRequests().pipe(
          expand((page) => page.nextCursor === null ? EMPTY : this.service.listMyRequests(page.nextCursor)),
          reduce((all: PortalRequest[], page) => [...all, ...page.items], []),
        ),
        () => false,
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalRequest[]> },
  );

  protected pending(items: readonly PortalRequest[]): PortalRequest[] {
    return items.filter((item) => item.status === 'PENDING');
  }

  protected resolved(items: readonly PortalRequest[]): PortalRequest[] {
    return items.filter((item) => item.status !== 'PENDING');
  }

  protected reload(): void {
    this.detailError.set('');
    this.reloadCount.update((count) => count + 1);
  }

  protected onVisibilityChange(): void {
    if (document.visibilityState === 'visible') this.reload();
  }

  protected openRequest(id: string): void {
    if (this.openingId()) return;
    this.detailError.set('');
    this.openingId.set(id);
    this.service.getMyRequest(id).subscribe({
      next: () => {
        this.openingId.set(null);
        void this.router.navigate(['/requests', id]);
      },
      error: (error: unknown) => {
        this.openingId.set(null);
        if (this.handleAccessError(error)) return;
        this.detailError.set(error instanceof ApiProblemError && error.status === 404
          ? 'La solicitud no está disponible'
          : 'No pudimos abrir la solicitud. Intenta nuevamente más tarde.');
      },
    });
  }

  protected openForm(): void {
    if (this.openingForm()) return;
    this.formError.set('');
    // Abrir la pestaña durante el clic evita que el navegador bloquee el destino asíncrono.
    const destination = window.open('', '_blank');
    if (!destination) {
      this.formError.set('No pudimos abrir el formulario de RH. Intenta nuevamente más tarde.');
      return;
    }
    destination.opener = null;
    this.openingForm.set(true);
    this.service.createRequestFormAccess().subscribe({
      next: (access) => {
        this.openingForm.set(false);
        try {
          const url = new URL(access.url, window.location.origin);
          if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Destino no permitido');
          destination.location.href = url.href;
        } catch {
          destination.close();
          this.formError.set('No pudimos abrir el formulario de RH. Intenta nuevamente más tarde.');
        }
      },
      error: (error: unknown) => {
        destination.close();
        this.openingForm.set(false);
        if (this.handleAccessError(error)) return;
        this.formError.set('No pudimos abrir el formulario de RH. Intenta nuevamente más tarde.');
      },
    });
  }

  private handleAccessError(error: unknown): boolean {
    if (!(error instanceof ApiProblemError) || (error.status !== 401 && error.status !== 403)) return false;
    this.currentUser.clear();
    void this.router.navigateByUrl('/login');
    return true;
  }
}
