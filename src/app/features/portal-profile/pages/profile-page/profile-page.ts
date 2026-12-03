import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalProfileService } from '../../data-access/portal-profile.service';
import { EMPLOYMENT_STATUS, PortalContractDto, PortalProfileDto, WORK_MODALITY } from '../../models/portal-profile.models';

@Component({
  selector: 'app-profile-page',
  imports: [DatePipe, DecimalPipe, ErrorAlert, LoadingState],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private readonly profileService = inject(PortalProfileService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);

  protected readonly longDate = "d 'de' MMMM 'de' y";
  protected readonly employmentStatus = EMPLOYMENT_STATUS;
  protected readonly workModality = WORK_MODALITY;
  protected readonly documentBusy = signal(false);
  protected readonly documentError = signal<string | null>(null);
  protected readonly profileState = toSignal(
    toObservable(computed(() => this.reloadCount())).pipe(
      switchMap(() => toLoadState(this.profileService.getMyProfile().pipe(
        catchError((error: unknown) => {
          this.handleAccessError(error);
          return throwError(() => error);
        }),
      ))),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalProfileDto> },
  );

  protected reload(): void {
    this.documentError.set(null);
    this.reloadCount.update((count) => count + 1);
  }

  protected display(value: string | null): string {
    return value?.trim() || 'No informado';
  }

  protected documentLabel(type: string | null, number: string | null): string {
    const parts = [type?.trim(), number?.trim()].filter((part): part is string => Boolean(part));
    return parts.length ? parts.join(' ') : 'No informado';
  }

  protected initials(profile: PortalProfileDto): string {
    return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();
  }

  protected openContract(contract: PortalContractDto): void {
    if (this.documentBusy()) return;
    this.documentError.set(null);
    const tab = window.open('', '_blank');
    if (!tab) {
      this.documentError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
      return;
    }
    tab.opener = null;
    this.documentBusy.set(true);
    this.profileService.openMyContract(contract.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        tab.location.href = url;
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        this.documentBusy.set(false);
      },
      error: (error: unknown) => {
        tab.close();
        this.documentBusy.set(false);
        this.handleAccessError(error);
        this.documentError.set('No pudimos abrir el contrato. Intenta nuevamente más tarde.');
      },
    });
  }

  protected downloadContract(contract: PortalContractDto): void {
    if (this.documentBusy()) return;
    this.documentError.set(null);
    this.documentBusy.set(true);
    this.profileService.downloadMyContract(contract.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = contract.fileName;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        this.documentBusy.set(false);
      },
      error: (error: unknown) => {
        this.documentBusy.set(false);
        this.handleAccessError(error);
        this.documentError.set('No pudimos descargar el contrato. Intenta nuevamente más tarde.');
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
