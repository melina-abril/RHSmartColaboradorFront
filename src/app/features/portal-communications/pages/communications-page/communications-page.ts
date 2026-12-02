import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, of, switchMap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCommunicationsService } from '../../data-access/portal-communications.service';
import { Communication } from '../../models/portal-communications.models';

@Component({
  selector: 'app-communications-page',
  imports: [DatePipe, RouterLink, EmptyState, ErrorAlert, LoadingState],
  templateUrl: './communications-page.html',
  styleUrl: './communications-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunicationsPage {
  /** La ruta con :id permite abrir directamente un comunicado desde Inicio. */
  readonly id = input<string>();

  private readonly service = inject(PortalCommunicationsService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));
  private readonly selectedRequest = computed(() => ({ id: this.id(), reload: this.reloadCount() }));

  protected readonly expandedId = signal<string | null>(null);
  protected readonly communicationsState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.service.listMyCommunications()))),
    { initialValue: { status: 'loading' } as LoadState<Communication[]> },
  );
  protected readonly selectedState = toSignal(
    toObservable(this.selectedRequest).pipe(
      switchMap(({ id }): Observable<LoadState<Communication | null>> => {
        if (!id) return of<LoadState<Communication | null>>({ status: 'ready', data: null });
        return toLoadState<Communication | null>(this.service.getMyCommunication(id));
      }),
    ),
    { initialValue: { status: 'loading' } as LoadState<Communication | null> },
  );

  protected selectedError(message: string): string {
    return message === 'El comunicado no está disponible' ? message : 'No pudimos cargar el comunicado. Intenta nuevamente más tarde.';
  }

  protected readonly unavailable = computed(() => {
    const state = this.selectedState();
    return state.status === 'error' && state.message === 'El comunicado no está disponible';
  });

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected toggle(id: string): void {
    this.expandedId.update((current) => current === id ? null : id);
  }
}
