import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalProfileService } from '../../data-access/portal-profile.service';
import { ContractDocument, PortalProfile } from '../../models/portal-profile.models';

@Component({
  selector: 'app-profile-page',
  imports: [DatePipe, DecimalPipe, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly service = inject(PortalProfileService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());

  protected readonly profileState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.service.getMyProfile()))),
    { initialValue: { status: 'loading' } as LoadState<PortalProfile> },
  );
  protected readonly opening = signal(false);
  protected readonly downloading = signal(false);
  protected readonly documentError = signal('');

  protected retry(): void {
    this.documentError.set('');
    this.reloadCount.update((count) => count + 1);
  }

  protected initials(name: string | null): string {
    if (!name) return '—';
    return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
  }

  protected openContract(contract: ContractDocument): void {
    if (this.opening()) return;
    this.documentError.set('');
    this.opening.set(true);
    this.service.openMyContract(contract.documentId).subscribe({
      next: (file) => {
        this.opening.set(false);
        const url = URL.createObjectURL(file);
        const opened = window.open(url, '_blank');
        if (!opened) this.documentError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => {
        this.opening.set(false);
        this.documentError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
      },
    });
  }

  protected downloadContract(contract: ContractDocument): void {
    if (this.downloading()) return;
    this.documentError.set('');
    this.downloading.set(true);
    this.service.downloadMyContract(contract.documentId).subscribe({
      next: (file) => {
        this.downloading.set(false);
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = contract.fileName;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      },
      error: () => {
        this.downloading.set(false);
        this.documentError.set('No pudimos descargar el contrato. Intenta nuevamente más tarde.');
      },
    });
  }
}
