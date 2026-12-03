import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge, BadgeTone } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalProfileService } from '../../data-access/portal-profile.service';
import { PortalProfileDto } from '../../models/portal-profile.models';

@Component({
  selector: 'app-profile-page',
  imports: [DatePipe, DecimalPipe, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly profileService = inject(PortalProfileService);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());

  protected readonly profileState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.profileService.getMyProfile()))),
    { initialValue: { status: 'loading' } as LoadState<PortalProfileDto> },
  );
  protected readonly fileBusy = signal(false);
  protected readonly fileError = signal('');

  protected reload(): void {
    this.fileError.set('');
    this.reloadCount.update((count) => count + 1);
  }

  protected initials(profile: PortalProfileDto): string {
    return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();
  }

  protected statusLabel(status: string): string {
    if (status === 'ACTIVE') return 'Activo';
    if (status === 'INACTIVE') return 'Inactivo';
    return status;
  }

  protected statusTone(status: string): BadgeTone {
    return status === 'ACTIVE' ? 'success' : 'neutral';
  }

  protected openContract(documentId: string): void {
    if (this.fileBusy()) return;
    this.fileError.set('');
    const preview = window.open('', '_blank');
    if (!preview) {
      this.fileError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
      return;
    }
    preview.opener = null;
    this.fileBusy.set(true);
    this.profileService.openMyContract(documentId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        if (preview.closed) {
          URL.revokeObjectURL(url);
          this.fileError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
        } else {
          preview.location.href = url;
          window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
        this.fileBusy.set(false);
      },
      error: () => {
        preview.close();
        this.fileBusy.set(false);
        this.fileError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
      },
    });
  }

  protected downloadContract(documentId: string, fileName: string): void {
    if (this.fileBusy()) return;
    this.fileError.set('');
    this.fileBusy.set(true);
    this.profileService.downloadMyContract(documentId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        this.fileBusy.set(false);
      },
      error: () => {
        this.fileBusy.set(false);
        this.fileError.set('No pudimos descargar el contrato. Intenta nuevamente más tarde.');
      },
    });
  }
}
