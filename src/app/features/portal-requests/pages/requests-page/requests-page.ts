import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, expand, map, reduce, switchMap, tap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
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
  imports: [DatePipe, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './requests-page.html',
  styleUrl: './requests-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:focus)': 'reload()' },
})
export class RequestsPage {
  private readonly service = inject(PortalRequestsService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());

  protected readonly statusInfo = REQUEST_STATUS;
  protected readonly openingForm = signal(false);
  protected readonly formError = signal(false);
  protected readonly openingId = signal<string | null>(null);
  protected readonly detailError = signal<string | null>(null);

  // Se recorren todas las páginas antes de presentar las cantidades de cada sección.
  protected readonly requestsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(
        this.service.listMyRequests(20).pipe(
          expand((page) => page.nextCursor === null ? EMPTY : this.service.listMyRequests(20, page.nextCursor)),
          map((page) => page.items),
          reduce((all, items) => [...all, ...items], [] as PortalRequestDto[]),
          tap({ error: (error: unknown) => this.handleAccessError(error) }),
        ),
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalRequestDto[]> },
  );
  protected readonly pending = computed(() => {
    const state = this.requestsState();
    return state.status === 'ready' ? state.data.filter((item) => item.status === 'PENDING') : [];
  });
  protected readonly history = computed(() => {
    const state = this.requestsState();
    return state.status === 'ready' ? state.data.filter((item) => item.status !== 'PENDING') : [];
  });

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected openDetail(id: string): void {
    if (this.openingId() !== null) return;
    this.detailError.set(null);
    this.openingId.set(id);
    this.service.getMyRequest(id).subscribe({
      next: () => {
        this.openingId.set(null);
        void this.router.navigate(['/requests', id]);
      },
      error: (error: unknown) => {
        this.openingId.set(null);
        this.handleAccessError(error);
        this.detailError.set(error instanceof ApiProblemError && error.status === 404
          ? 'La solicitud no está disponible'
          : 'No pudimos abrir la solicitud. Intenta nuevamente más tarde');
      },
    });
  }

  protected createRequest(): void {
    if (this.openingForm()) return;
    this.formError.set(false);
    // Abrir la pestaña en el gesto del usuario evita que el navegador bloquee el formulario autorizado.
    const tab = window.open('', '_blank');
    if (!tab) {
      this.formError.set(true);
      return;
    }
    tab.opener = null;
    this.openingForm.set(true);
    this.service.createRequestFormAccess().subscribe({
      next: (access) => {
        this.openingForm.set(false);
        try {
          const destination = new URL(access.url);
          if (!['https:', 'http:'].includes(destination.protocol)) throw new Error('Destino no permitido');
          tab.location.replace(destination.href);
        } catch {
          tab.close();
          this.formError.set(true);
        }
      },
      error: (error: unknown) => {
        tab.close();
        this.openingForm.set(false);
        this.handleAccessError(error);
        this.formError.set(true);
      },
    });
  }

  private handleAccessError(error: unknown): void {
    if (error instanceof ApiProblemError && error.status === 403) {
      this.currentUser.clear();
      void this.router.navigateByUrl('/login');
    }
  }
}
