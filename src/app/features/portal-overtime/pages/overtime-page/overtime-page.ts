import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ApiProblemError, errorMessage } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalOvertimeService } from '../../data-access/portal-overtime.service';
import { CompleteOvertimeRequest, CreateOvertimeRequest, OVERTIME_STATUS, OvertimeList, OvertimeRecord, OvertimeType } from '../../models/portal-overtime.models';

type OvertimeField = keyof CreateOvertimeRequest;

const validDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value;
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { date: true };
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? { date: true } : null;
};

const validTime: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value;
  return !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? null : { time: true };
};

const nonBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value;
  return value && !value.trim() ? { required: true } : null;
};

@Component({
  selector: 'app-overtime-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe, LoadingState, EmptyState, ErrorAlert, StatusBadge],
  templateUrl: './overtime-page.html',
  styleUrl: './overtime-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OvertimePage {
  private readonly service = inject(PortalOvertimeService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => this.reloadCount());

  protected readonly statusInfo = OVERTIME_STATUS;
  protected readonly recordsState = toSignal(
    toObservable(this.request).pipe(switchMap(() => toLoadState(this.service.listMyOvertime()))),
    { initialValue: { status: 'loading' } as LoadState<OvertimeList> },
  );
  protected readonly formOpen = signal(false);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly rejectedId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly notice = signal('');
  protected readonly unavailable = signal(false);
  protected readonly submitted = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    type: ['PLANNED' as OvertimeType, Validators.required],
    date: ['', [Validators.required, validDate]],
    startTime: ['', [Validators.required, validTime]],
    endTime: ['', [Validators.required, validTime]],
    reason: ['', [Validators.required, nonBlank]],
    requestedBy: ['', [Validators.required, nonBlank]],
  });

  protected reload(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected openNew(): void {
    this.form.reset({ type: 'PLANNED', date: '', startTime: '', endTime: '', reason: '', requestedBy: '' });
    this.selectedId.set(null);
    this.submitted.set(false);
    this.saveError.set('');
    this.notice.set('');
    this.unavailable.set(false);
    this.formOpen.set(true);
  }

  protected openPlanned(id: string): void {
    const state = this.recordsState();
    const record = state.status === 'ready' ? state.data.items.find((item) => item.id === id && item.status === 'PLANNED') : undefined;
    if (!record) {
      this.unavailable.set(true);
      this.formOpen.set(false);
      return;
    }
    this.form.reset({ type: record.type, date: record.date, startTime: '', endTime: '', reason: record.reason, requestedBy: record.requestedBy });
    this.selectedId.set(record.id);
    this.submitted.set(false);
    this.saveError.set('');
    this.notice.set('');
    this.unavailable.set(false);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.selectedId.set(null);
    this.saveError.set('');
  }

  protected showReason(id: string): void {
    this.rejectedId.set(this.rejectedId() === id ? null : id);
  }

  protected fieldError(field: OvertimeField): string {
    const control = this.form.controls[field];
    if (!(control.touched || this.submitted()) || control.valid) return '';
    return control.hasError('required') ? 'Completa este campo.' : 'Ingresa una fecha y un horario válidos.';
  }

  protected timeOrderError(): boolean {
    const { startTime, endTime } = this.form.getRawValue();
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) && /^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) && endTime <= startTime;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid || this.timeOrderError() || this.saving()) return;
    const value = this.form.getRawValue();
    const id = this.selectedId();
    this.saving.set(true);
    this.saveError.set('');
    const operation = id
      ? this.service.completeMyPlannedOvertime(id, { startTime: value.startTime, endTime: value.endTime } satisfies CompleteOvertimeRequest)
      : this.service.createMyOvertime({ ...value, reason: value.reason.trim(), requestedBy: value.requestedBy.trim() } satisfies CreateOvertimeRequest);
    operation.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.selectedId.set(null);
        this.notice.set('Horas extras registradas');
        this.reload();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
          this.currentUser.clear();
          void this.router.navigateByUrl('/login');
          return;
        }
        if (error instanceof ApiProblemError && (error.status === 404 || error.status === 409) && id) {
          this.closeForm();
          this.unavailable.set(true);
          this.reload();
          return;
        }
        this.saveError.set('No pudimos registrar tus horas extras. Intenta nuevamente más tarde.');
      },
    });
  }
}
