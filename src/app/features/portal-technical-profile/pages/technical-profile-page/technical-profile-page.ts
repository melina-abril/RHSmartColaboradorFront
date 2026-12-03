import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalTechnicalProfileService } from '../../data-access/portal-technical-profile.service';
import { TRAINING_TYPE_LABELS, TRAINING_TYPES, TrainingInput, TrainingListResponse, TrainingType } from '../../models/portal-technical-profile.models';

type TrainingField = 'type' | 'name' | 'issuer' | 'obtainedAt' | 'file';

@Component({
  selector: 'app-technical-profile-page',
  imports: [DatePipe, ReactiveFormsModule, EmptyState, ErrorAlert, LoadingState],
  templateUrl: './technical-profile-page.html',
  styleUrl: './technical-profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechnicalProfilePage {
  private readonly service = inject(PortalTechnicalProfileService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly typeOptions = TRAINING_TYPES;
  protected readonly typeLabels = TRAINING_TYPE_LABELS;
  protected readonly today = new Date().toISOString().slice(0, 10);
  protected readonly form = inject(NonNullableFormBuilder).group({
    type: ['' as TrainingType | '', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    issuer: ['', [Validators.required, Validators.maxLength(200)]],
    obtainedAt: ['', Validators.required],
  });
  protected readonly file = signal<File | null>(null);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly success = signal(false);
  protected readonly documentError = signal('');
  protected readonly openingDocument = signal<string | null>(null);
  private readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly cursor = signal<string | null>(null);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ cursor: this.cursor(), reload: this.reloadCount() }));
  protected readonly trainingState = toSignal(
    toObservable(this.request).pipe(
      switchMap(({ cursor }) => toLoadState(this.service.listMyTraining(cursor), (page) => page.items.length === 0)),
    ),
    { initialValue: { status: 'loading' } as LoadState<TrainingListResponse> },
  );

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected nextPage(cursor: string): void {
    this.cursor.set(cursor);
  }

  protected firstPage(): void {
    this.cursor.set(null);
  }

  protected onFileChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    this.file.set(target.files?.item(0) ?? null);
    this.serverErrors.update((errors) => ({ ...errors, file: [] }));
  }

  protected errorFor(field: TrainingField): string {
    const server = this.serverErrors()[field]?.[0];
    if (server) return server;
    if (field === 'file') {
      const file = this.file();
      if (!file) return this.submitted() ? 'Completa este campo' : '';
      return this.validFile(file) ? '' : 'Adjunta un archivo PDF, JPG o PNG';
    }
    const control = this.form.controls[field];
    if (!control.touched && !this.submitted()) return '';
    if (field === 'type' && control.value !== '' && !this.validType(control.value)) return 'Selecciona un tipo de formación válido';
    if (field === 'obtainedAt' && control.value && !this.validDate(control.value)) return 'Ingresa una fecha de obtención válida';
    if (control.hasError('maxlength')) return 'El texto es demasiado largo.';
    return control.invalid ? 'Completa este campo' : '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.success.set(false);
    this.saveError.set('');
    this.serverErrors.set({});
    this.form.markAllAsTouched();
    const file = this.file();
    const values = this.form.getRawValue();
    if (this.form.invalid || !this.validType(values.type) || !this.validDate(values.obtainedAt) || !file || !this.validFile(file)) return;

    const input: TrainingInput = {
      type: values.type,
      name: values.name.trim(),
      issuer: values.issuer.trim(),
      obtainedAt: values.obtainedAt,
    };
    this.saving.set(true);
    this.service.createMyTraining(input, file).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset({ type: '', name: '', issuer: '', obtainedAt: '' });
        this.file.set(null);
        const element = this.fileInput()?.nativeElement;
        if (element) element.value = '';
        this.submitted.set(false);
        this.success.set(true);
        this.cursor.set(null);
        this.retry();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
          this.leavePortal();
          return;
        }
        if (error instanceof ApiProblemError && (error.status === 400 || error.status === 422)) {
          this.serverErrors.set(error.fieldErrors);
          this.saveError.set('Revisa los campos de la formación.');
          return;
        }
        this.saveError.set('No pudimos guardar tu formación. Intenta nuevamente más tarde');
      },
    });
  }

  protected openDocument(id: string): void {
    const tab = window.open('about:blank', '_blank');
    this.requestDocument(id, 'open', '', tab);
  }

  protected downloadDocument(id: string, name: string): void {
    this.requestDocument(id, 'download', name, null);
  }

  private requestDocument(id: string, action: 'open' | 'download', name: string, tab: Window | null): void {
    this.documentError.set('');
    this.openingDocument.set(id);
    const request = action === 'open' ? this.service.openMyTrainingDocument(id) : this.service.downloadMyTrainingDocument(id);
    request.subscribe({
      next: (blob) => {
        this.openingDocument.set(null);
        const url = URL.createObjectURL(blob);
        if (action === 'open') {
          if (tab) tab.location.href = url;
          else this.documentError.set('El navegador bloqueó la nueva pestaña. Permite las ventanas emergentes e intenta de nuevo.');
        } else {
          const link = document.createElement('a');
          link.href = url;
          link.download = name;
          link.click();
        }
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      error: (error: unknown) => {
        tab?.close();
        this.openingDocument.set(null);
        if (error instanceof ApiProblemError && (error.status === 401 || error.status === 403)) {
          this.leavePortal();
          return;
        }
        this.documentError.set(error instanceof ApiProblemError && error.status === 404
          ? 'El documento no está disponible'
          : 'No pudimos abrir el documento. Intenta nuevamente más tarde');
      },
    });
  }

  private leavePortal(): void {
    this.currentUser.logout().subscribe({ next: () => void this.router.navigateByUrl('/login') });
  }

  private validType(value: string): value is TrainingType {
    return value === 'COURSE' || value === 'CERTIFICATION' || value === 'DEGREE';
  }

  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= this.today;
  }

  private validFile(file: File): boolean {
    return ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
  }
}
