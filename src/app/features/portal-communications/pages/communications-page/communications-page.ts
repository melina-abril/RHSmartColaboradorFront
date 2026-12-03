import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';
import { errorMessage } from '../../../../core/http/api-error';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalCommunicationsService } from '../../data-access/portal-communications.service';
import { PortalCommunicationDto, PortalCommunicationsPage } from '../../models/portal-communications.models';

@Component({
  selector: 'app-communications-page',
  imports: [DatePipe, RouterLink, EmptyState, ErrorAlert, LoadingState],
  templateUrl: './communications-page.html',
  styleUrl: './communications-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommunicationsPage {
  readonly id = input<string>();

  private readonly service = inject(PortalCommunicationsService);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());
  protected readonly communicationsState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(this.service.listMyCommunications(), (page) => page.items.length === 0)),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalCommunicationsPage> },
  );

  private readonly selectedRequest = computed(() => ({ id: this.id(), reload: this.reloadCount() }));
  protected readonly selectedState = toSignal(
    toObservable(this.selectedRequest).pipe(
      switchMap(({ id }) => id
        ? toLoadState(this.service.getMyCommunication(id))
        : of<LoadState<PortalCommunicationDto>>({ status: 'empty' })),
    ),
    { initialValue: { status: 'empty' } as LoadState<PortalCommunicationDto> },
  );

  protected readonly additionalItems = signal<PortalCommunicationDto[]>([]);
  protected readonly nextCursor = signal<string | null | undefined>(undefined);
  protected readonly loadingMore = signal(false);
  protected readonly moreError = signal<string | null>(null);
  protected readonly publications = computed(() => {
    const state = this.communicationsState();
    return state.status === 'ready' ? [...state.data.items, ...this.additionalItems()] : [];
  });
  protected readonly remainingCursor = computed(() => {
    const state = this.communicationsState();
    return this.nextCursor() === undefined && state.status === 'ready'
      ? state.data.nextCursor
      : this.nextCursor() ?? null;
  });

  protected retry(): void {
    this.additionalItems.set([]);
    this.nextCursor.set(undefined);
    this.moreError.set(null);
    this.reloadCount.update((count) => count + 1);
  }

  protected loadMore(): void {
    const cursor = this.remainingCursor();
    if (!cursor || this.loadingMore()) return;
    this.loadingMore.set(true);
    this.moreError.set(null);
    this.service.listMyCommunications(cursor).subscribe({
      next: (page) => {
        this.additionalItems.update((items) => [...items, ...page.items]);
        this.nextCursor.set(page.nextCursor);
        this.loadingMore.set(false);
      },
      error: (error: unknown) => {
        this.moreError.set(errorMessage(error));
        this.loadingMore.set(false);
      },
    });
  }

  protected toggle(id: string): void {
    void this.router.navigate(this.id() === id ? ['/communications'] : ['/communications', id]);
  }
}
