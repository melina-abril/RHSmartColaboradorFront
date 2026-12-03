import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, switchMap, throwError } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { StatusBadge } from '../../../../shared/components/status-badge';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalOvertimeService } from '../../data-access/portal-overtime.service';
import {
  OVERTIME_STATUS,
  PortalOvertimeEntryType,
  PortalOvertimeItemDto,
  PortalOvertimeListDto,
  PortalOvertimeRequest,
} from '../../models/portal-overtime.models';

type FormField = 'entryType' | 'workDate' | 'startTime' | 'endTime' | 'reason' | 'requestedBy';
type FormMode = 'new' | 'complete' | null;

function validDate(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return { date: true };
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? null : { date: true };
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

@Component({
  selector: 'app-portal-overtime-page',
  imports: [RouterLink, ReactiveFormsModule, DatePipe, DecimalPipe, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './portal-overtime-page.html',
  styleUrl: './portal-overtime-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortalOvertimePage {
  private readonly service = inject(PortalOvertimeService);
  private readonly router = inject(Router);
  private readonly cursor = signal<string | null>(null);
  protected readonly previousCursors = signal<(string | null)[]>([]);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ cursor: this.cursor(), reload: this.reloadCount() }));

  protected readonly statusInfo = OVERTIME_STATUS;
  protected readonly formMode = signal<FormMode>(null);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly rejectedId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly success = signal(false);
  protected readonly submitted = signal(false);
  protected readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly form = inject(NonNullableFormBuilder).group({
    entryType: ['PLANNED' as PortalOvertimeEntryType, Validators.required],
    workDate: ['', [Validators.required, validDate]],
    startTime: ['', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    endTime: ['', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    reason: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(500)]],
    requestedBy: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
  });

  protected readonly overtimeState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ cursor }) => toLoadState(
        this.service.listMyOvertime(cursor).pipe(
          catchError((error: unknown) => {
            if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
              void this.router.navigateByUrl('/login');
            }
            return throwError(() => error);
          }),
        ),
        (data) => data.items.length === 0 && cursor !== null,
      )),
      map((state): LoadState<PortalOvertimeListDto> => state.status === 'error'
        ? { status: 'error', message: 'No pudimos cargar tus horas extras. Intenta nuevamente más tarde.' }
        : state),
    ),
    { initialValue: { status: 'loading' } as LoadState<PortalOvertimeListDto> },
  );

  protected readonly selectedRecord = computed((): PortalOvertimeItemDto | null => {
    const state = this.overtimeState();
    const id = this.selectedId();
    return state.status === 'ready' && id ? state.data.items.find((item) => item.id === id) ?? null : null;
  });

  protected readonly rejectedRecord = computed((): PortalOvertimeItemDto | null => {
    const state = this.overtimeState();
    const id = this.rejectedId();
    return state.status === 'ready' && id ? state.data.items.find((item) => item.id === id) ?? null : null;
  });

  protected openNew(): void {
    this.form.reset({ entryType: 'PLANNED', workDate: '', startTime: '', endTime: '', reason: '', requestedBy: '' });
    this.selectedId.set(null);
    this.formMode.set('new');
    this.clearActionState();
    this.scrollToForm();
  }

  protected openComplete(id: string): void {
    const state = this.overtimeState();
    const record = state.status === 'ready' ? state.data.items.find((item) => item.id === id) : undefined;
    if (!record || record.status !== 'PLANNED') {
      this.formMode.set('complete');
      this.selectedId.set(id);
      return;
    }
    this.form.reset({ entryType: 'PLANNED', workDate: record.workDate, startTime: record.startTime ?? '', endTime: record.endTime ?? '', reason: '', requestedBy: '' });
    this.selectedId.set(id);
    this.formMode.set('complete');
    this.clearActionState();
    this.scrollToForm();
  }

  protected closeForm(): void {
    if (this.saving()) return;
    this.formMode.set(null);
    this.selectedId.set(null);
    this.clearActionState();
  }

  protected showReason(id: string): void {
    this.rejectedId.set(this.rejectedId() === id ? null : id);
  }

  protected errorFor(field: FormField): string {
    if (this.formMode() === 'complete' && field !== 'startTime' && field !== 'endTime') return '';
    const fromServer = this.serverErrors()[field]?.[0];
    if (fromServer) return fromServer;
    const control = this.form.controls[field];
    if (!(control.touched || this.submitted())) return '';
    if (field === 'endTime' && this.invalidRange()) return 'Ingresa una fecha y un horario válidos.';
    if (!control.invalid) return '';
    if (control.hasError('required') || control.hasError('pattern') && (field === 'reason' || field === 'requestedBy')) {
      return 'Completa este campo.';
    }
    if (field === 'workDate' || field === 'startTime' || field === 'endTime') return 'Ingresa una fecha y un horario válidos.';
    return 'Revisa este campo.';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverErrors.set({});
    if (this.formMode() === null) return;
    if (this.formMode() === 'complete' && (!this.selectedRecord() || this.selectedRecord()?.status !== 'PLANNED')) {
      this.saveError.set('El registro no está disponible');
      return;
    }
    const { entryType, workDate, startTime, endTime, reason, requestedBy } = this.form.getRawValue();
    const incomplete = this.formMode() === 'new'
      ? this.form.invalid
      : this.form.controls.startTime.invalid || this.form.controls.endTime.invalid;
    if (incomplete || this.invalidRange()) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.selectedId();
    const request: PortalOvertimeRequest = { entryType, workDate, startTime, endTime, reason: reason.trim(), requestedBy: requestedBy.trim() };
    this.saving.set(true);
    this.saveError.set(null);
    const operation = id && this.formMode() === 'complete'
      ? this.service.completeMyPlannedOvertime(id, { startTime, endTime })
      : this.service.createMyOvertime(request);
    operation.subscribe({
      next: () => {
        this.saving.set(false);
        this.formMode.set(null);
        this.selectedId.set(null);
        this.success.set(true);
        this.cursor.set(null);
        this.previousCursors.set([]);
        this.reload();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
          void this.router.navigateByUrl('/login');
          return;
        }
        if (error instanceof ApiProblemError && error.status === 404 && id) {
          this.saveError.set('El registro no está disponible');
          return;
        }
        if (error instanceof ApiProblemError) this.serverErrors.set(error.fieldErrors);
        this.saveError.set('No pudimos registrar tus horas extras. Intenta nuevamente más tarde');
      },
    });
  }

  protected nextPage(nextCursor: string): void {
    this.previousCursors.update((items) => [...items, this.cursor()]);
    this.cursor.set(nextCursor);
    this.closeForm();
    this.rejectedId.set(null);
  }

  protected previousPage(): void {
    const cursors = this.previousCursors();
    if (cursors.length === 0) return;
    this.cursor.set(cursors[cursors.length - 1] ?? null);
    this.previousCursors.set(cursors.slice(0, -1));
    this.closeForm();
    this.rejectedId.set(null);
  }

  protected reload(): void {
    this.reloadCount.update((value) => value + 1);
  }

  private invalidRange(): boolean {
    const { startTime, endTime } = this.form.getRawValue();
    return TIME_PATTERN.test(startTime) && TIME_PATTERN.test(endTime) && startTime >= endTime;
  }

  private clearActionState(): void {
    this.submitted.set(false);
    this.saveError.set(null);
    this.serverErrors.set({});
    this.success.set(false);
  }

  private scrollToForm(): void {
    setTimeout(() => document.getElementById('overtime-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}
