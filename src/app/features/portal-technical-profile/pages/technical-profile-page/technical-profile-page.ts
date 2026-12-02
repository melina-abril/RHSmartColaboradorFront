import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { switchMap } from 'rxjs';
import { ApiProblemError } from '../../../../core/http/api-error';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalTechnicalProfileService } from '../../data-access/portal-technical-profile.service';
import { TRAINING_TYPES, TRAINING_TYPE_LABELS, TrainingPage, TrainingRequest, TrainingType } from '../../models/portal-technical-profile.models';

type TrainingField = 'type' | 'name' | 'institution' | 'obtainedAt' | 'document';

@Component({
  selector: 'app-technical-profile-page',
  imports: [DatePipe, ReactiveFormsModule, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './technical-profile-page.html',
  styleUrl: './technical-profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechnicalProfilePage {
  private readonly service = inject(PortalTechnicalProfileService);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('documentInput');

  protected readonly types = TRAINING_TYPES;
  protected readonly typeLabels = TRAINING_TYPE_LABELS;
  protected readonly page = signal(0);
  protected readonly size = 10;
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ page: this.page(), reload: this.reloadCount() }));
  protected readonly trainingState = toSignal(
    toObservable(this.request).pipe(switchMap(({ page }) => toLoadState(this.service.listMyTraining(page, this.size), (result) => result.totalItems === 0))),
    { initialValue: { status: 'loading' } as LoadState<TrainingPage> },
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    type: ['', Validators.required],
    name: ['', Validators.required],
    institution: ['', Validators.required],
    obtainedAt: ['', Validators.required],
  });
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly saved = signal(false);
  protected readonly documentError = signal('');
  protected readonly openingDocument = signal<string | null>(null);
  private readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly today = this.localDate(new Date());

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected changePage(page: number): void {
    if (page >= 0) this.page.set(page);
  }

  protected onFileChange(event: Event): void {
    const target = event.target;
    this.selectedFile.set(target instanceof HTMLInputElement ? target.files?.item(0) ?? null : null);
    this.serverErrors.update((errors) => ({ ...errors, document: [] }));
    this.saved.set(false);
  }

  protected fieldError(field: TrainingField): string {
    const server = this.serverErrors()[field]?.[0];
    if (server) return server;
    if (!this.submitted() && field !== 'document' && !this.form.controls[field].touched) return '';
    if (field === 'document') {
      const file = this.selectedFile();
      if (!file) return this.submitted() ? 'Completa este campo.' : '';
      return this.validFile(file) ? '' : 'Adjunta un archivo PDF, JPG o PNG.';
    }
    const value = this.form.controls[field].value.trim();
    if (!value) return 'Completa este campo.';
    if (field === 'type' && !this.isTrainingType(value)) return 'Selecciona un tipo de formación válido.';
    if (field === 'obtainedAt' && !this.validDate(value)) return 'Ingresa una fecha de obtención válida.';
    return '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.saved.set(false);
    this.saveError.set('');
    this.serverErrors.set({});
    this.form.markAllAsTouched();
    const { type, name, institution, obtainedAt } = this.form.getRawValue();
    const document = this.selectedFile();
    if (this.form.invalid || !this.isTrainingType(type) || !this.validDate(obtainedAt) || !document || !this.validFile(document)) return;

    const request: TrainingRequest = { type, name: name.trim(), institution: institution.trim(), obtainedAt, document };
    this.saving.set(true);
    this.service.createMyTraining(request).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset({ type: '', name: '', institution: '', obtainedAt: '' });
        this.selectedFile.set(null);
        const input = this.fileInput()?.nativeElement;
        if (input) input.value = '';
        this.submitted.set(false);
        this.saved.set(true);
        this.page.set(0);
        this.retry();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (error instanceof ApiProblemError && (error.status === 400 || error.status === 422)) {
          this.serverErrors.set(error.fieldErrors);
        }
        this.saveError.set('No pudimos guardar tu formación. Intenta nuevamente más tarde.');
      },
    });
  }

  protected openDocument(id: string, name: string, download: boolean): void {
    this.documentError.set('');
    this.openingDocument.set(id);
    const request = download ? this.service.downloadMyTrainingDocument(id) : this.service.openMyTrainingDocument(id);
    request.subscribe({
      next: (blob) => {
        this.openingDocument.set(null);
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        if (download) anchor.download = name;
        else anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      error: (error: unknown) => {
        this.openingDocument.set(null);
        this.documentError.set(error instanceof ApiProblemError && error.status === 404
          ? 'El documento no está disponible.'
          : 'No pudimos abrir el documento. Intenta nuevamente más tarde.');
      },
    });
  }

  private isTrainingType(value: string): value is TrainingType {
    return value === 'COURSE' || value === 'CERTIFICATION' || value === 'DEGREE';
  }

  private validFile(file: File): boolean {
    return ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
  }

  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) && value <= this.today;
  }

  private localDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
