import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, catchError, expand, of, reduce, switchMap, tap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCommunicationsService } from '../../data-access/portal-communications.service';
import { PortalCommunicationDto } from '../../models/portal-communications.models';

@Component({
  selector: 'app-communications-page',
  imports: [DatePipe, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './communications-page.html',
  styleUrl: './communications-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunicationsPage {
  /** La pantalla de Inicio puede abrir una publicación con ?id=…. */
  readonly id = input<string>();

  private readonly service = inject(PortalCommunicationsService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount(), id: this.id() }));

  protected readonly longDate = "d 'de' MMMM 'de' y";
  protected readonly expandedId = signal<string | null>(null);
  protected readonly hiddenId = signal<string | null>(null);

  protected readonly communicationsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(
        this.service.listMyCommunications().pipe(
          expand((page) => page.nextCursor ? this.service.listMyCommunications(page.nextCursor) : EMPTY),
          reduce((items, page) => [...items, ...page.items], [] as PortalCommunicationDto[]),
          tap({ error: (error: unknown) => this.handleAccessError(error) }),
        ),
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalCommunicationDto[]> },
  );

  protected readonly requestedState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ id }) => id
        ? toLoadState(this.service.getMyCommunication(id).pipe(
            tap({ error: (error: unknown) => this.handleAccessError(error) }),
            catchError((error: unknown) => error instanceof ApiProblemError && error.status === 404
              ? throwError(() => new ApiProblemError({ title: 'No disponible', status: 404, detail: 'El comunicado no está disponible' }))
              : throwError(() => error)),
          ))
        : of<LoadState<PortalCommunicationDto>>({ status: 'empty' })),
    ),
    { initialValue: { status: 'empty' } as LoadState<PortalCommunicationDto> },
  );

  protected readonly openId = computed(() => {
    const requested = this.requestedState();
    const id = requested.status === 'ready' ? requested.data.id : null;
    return this.expandedId() ?? (this.hiddenId() === id ? null : id);
  });

  protected toggle(id: string): void {
    if (this.openId() === id) {
      this.expandedId.set(null);
      this.hiddenId.set(id);
    } else {
      this.expandedId.set(id);
      this.hiddenId.set(null);
    }
  }

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  private handleAccessError(error: unknown): void {
    if (error instanceof ApiProblemError && error.status === 403) {
      this.currentUser.clear();
      void this.router.navigate(['/login']);
    }
  }
}
