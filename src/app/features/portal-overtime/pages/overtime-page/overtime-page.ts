import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { OVERTIME_ENTRY_TYPE, OVERTIME_STATUS, OvertimeEntryType, PortalOvertimeItemDto, PortalOvertimeListDto, PortalOvertimeRequest } from '../../models/portal-overtime.models';

type OvertimeField = keyof PortalOvertimeRequest;
type FormMode = 'create' | 'complete' | null;

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

@Component({
  selector: 'app-overtime-page',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, RouterLink, EmptyState, ErrorAlert, LoadingState, StatusBadge],
  templateUrl: './overtime-page.html',
  styleUrl: './overtime-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OvertimePage {
  private readonly service = inject(PortalOvertimeService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);

  protected readonly statusInfo = OVERTIME_STATUS;
  protected readonly entryTypeInfo = OVERTIME_ENTRY_TYPE;
  protected readonly reloadCount = signal(0);
  protected readonly cursor = signal<string | null>(null);
  private readonly request = computed(() => ({ cursor: this.cursor(), reload: this.reloadCount() }));
  protected readonly listState = toSignal(
    // Sin registros también es "ready": la pantalla muestra los totales en cero y el mensaje de lista vacía.
    toObservable(this.request).pipe(switchMap(({ cursor }) => toLoadState(this.service.listMyOvertime(cursor), () => false))),
    { initialValue: { status: 'loading' } as LoadState<PortalOvertimeListDto> },
  );

  protected readonly mode = signal<FormMode>(null);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selected = computed((): PortalOvertimeItemDto | null => {
    const current = this.listState();
    return current.status === 'ready' ? current.data.items.find((item) => item.id === this.selectedId()) ?? null : null;
  });
  protected readonly rejectionId = signal<string | null>(null);
  protected readonly rejection = computed((): PortalOvertimeItemDto | null => {
    const current = this.listState();
    return current.status === 'ready' ? current.data.items.find((item) => item.id === this.rejectionId()) ?? null : null;
  });
  protected readonly notice = signal('');
  protected readonly selectionError = signal('');
  protected readonly saving = signal(false);
  protected readonly actionError = signal('');
  protected readonly submitted = signal(false);
  private readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly form = inject(NonNullableFormBuilder).group({
    entryType: ['PLANNED' as OvertimeEntryType, Validators.required],
    workDate: ['', Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    reason: ['', [Validators.required, Validators.maxLength(500)]],
    requestedBy: ['', [Validators.required, Validators.maxLength(120)]],
  });

  protected reload(): void {
    this.cursor.set(null);
    this.reloadCount.update((count) => count + 1);
  }

  protected nextPage(nextCursor: string): void {
    this.cursor.set(nextCursor);
  }

  protected openCreate(): void {
    this.form.reset({ entryType: 'PLANNED', workDate: '', startTime: '', endTime: '', reason: '', requestedBy: '' });
    this.mode.set('create');
    this.selectedId.set(null);
    this.selectionError.set('');
    this.actionError.set('');
    this.submitted.set(false);
    this.serverErrors.set({});
    this.scrollToForm();
  }

  protected openCompletion(item: PortalOvertimeItemDto): void {
    const current = this.listState();
    if (current.status !== 'ready' || !current.data.items.some((record) => record.id === item.id && record.status === 'PLANNED')) {
      this.selectionError.set('El registro no está disponible.');
      return;
    }
    if (item.workDate > today()) {
      this.selectionError.set('Puedes completar las horas reales a partir de la fecha prevista.');
      return;
    }
    this.form.reset({ entryType: 'WORKED', workDate: item.workDate, startTime: item.startTime ?? '', endTime: item.endTime ?? '', reason: '', requestedBy: '' });
    this.selectedId.set(item.id);
    this.mode.set('complete');
    this.selectionError.set('');
    this.actionError.set('');
    this.submitted.set(false);
    this.serverErrors.set({});
    this.scrollToForm();
  }

  protected closeForm(): void {
    this.mode.set(null);
    this.selectedId.set(null);
    this.actionError.set('');
  }

  protected showRejection(item: PortalOvertimeItemDto): void {
    const current = this.listState();
    if (current.status !== 'ready' || !current.data.items.some((record) => record.id === item.id && record.status === 'REJECTED')) {
      this.selectionError.set('El registro no está disponible.');
      return;
    }
    this.selectionError.set('');
    this.rejectionId.set(item.id);
  }

  protected errorFor(field: OvertimeField): string {
    const server = this.serverErrors()[field]?.[0];
    if (server) return server;
    const control = this.form.controls[field];
    if (!this.submitted() && !control.touched) return '';
    const value = this.form.getRawValue();
    if (field === 'entryType') return control.invalid ? 'Completa este campo' : '';
    if (!control.value.trim()) return 'Completa este campo';
    if (field === 'workDate') {
      if (!validDate(value.workDate)) return 'Ingresa una fecha y un horario válidos';
      if (this.mode() === 'create' && value.entryType === 'WORKED' && value.workDate > today()) return 'Las horas trabajadas no pueden tener una fecha futura';
    }
    if (field === 'startTime' || field === 'endTime') {
      if (!validTime(control.value) || (field === 'endTime' && validTime(value.startTime) && value.endTime <= value.startTime)) return 'Ingresa una fecha y un horario válidos';
    }
    if (control.invalid) return 'Revisa la longitud de este campo';
    return '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.serverErrors.set({});
    const mode = this.mode();
    const value = this.form.getRawValue();
    if (!mode) return;
    const fields: OvertimeField[] = mode === 'create'
      ? ['entryType', 'workDate', 'startTime', 'endTime', 'reason', 'requestedBy']
      : ['startTime', 'endTime'];
    if (fields.some((field) => this.errorFor(field) !== '')) return;
    const id = this.selectedId();
    if (mode === 'complete' && (!id || !this.selected() || this.selected()?.status !== 'PLANNED')) {
      this.closeForm();
      this.selectionError.set('El registro no está disponible.');
      return;
    }
    this.saving.set(true);
    this.actionError.set('');
    const operation = mode === 'complete' && id
      ? this.service.completeMyPlannedOvertime(id, { startTime: value.startTime, endTime: value.endTime })
      : this.service.createMyOvertime({ ...value, reason: value.reason.trim(), requestedBy: value.requestedBy.trim() });
    operation.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.notice.set('Horas extras registradas');
        this.reload();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
          this.currentUser.clear();
          void this.router.navigate(['/login']);
          return;
        }
        if (error instanceof ApiProblemError && error.status === 404) {
          this.closeForm();
          this.selectionError.set('El registro no está disponible.');
          this.reload();
          return;
        }
        if (error instanceof ApiProblemError && Object.keys(error.fieldErrors).length) this.serverErrors.set(error.fieldErrors);
        this.actionError.set(error instanceof ApiProblemError && error.status === 422 ? errorMessage(error) : 'No pudimos registrar tus horas extras. Intenta nuevamente más tarde');
      },
    });
  }

  protected onListError(message: string): string {
    return message && !message.includes('conectar') ? message : 'No pudimos cargar tus horas extras. Intenta nuevamente más tarde';
  }

  private scrollToForm(): void {
    queueMicrotask(() => document.getElementById('overtime-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
}
