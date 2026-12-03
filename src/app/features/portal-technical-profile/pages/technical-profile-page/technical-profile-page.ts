import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { ApiProblemError, errorMessage } from '../../../../core/http/api-error';
import { CurrentUser } from '../../../../core/session/current-user';
import { EmptyState } from '../../../../shared/components/empty-state';
import { ErrorAlert } from '../../../../shared/components/error-alert';
import { LoadingState } from '../../../../shared/components/loading-state';
import { LoadState } from '../../../../shared/models/load-state';
import { toLoadState } from '../../../../shared/utils/to-load-state';
import { PortalTechnicalProfileService } from '../../data-access/portal-technical-profile.service';
import { TRAINING_TYPES, TrainingDto, TrainingInput, TrainingPage, TrainingType } from '../../models/portal-technical-profile.models';

type TrainingField = 'type' | 'name' | 'issuer' | 'obtainedAt' | 'file';

@Component({
  selector: 'app-technical-profile-page',
  imports: [DatePipe, ReactiveFormsModule, LoadingState, EmptyState, ErrorAlert],
  templateUrl: './technical-profile-page.html',
  styleUrl: './technical-profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TechnicalProfilePage {
  private readonly service = inject(PortalTechnicalProfileService);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly reloadCount = signal(0);
  private readonly request = computed(() => ({ reload: this.reloadCount() }));
  private readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly typeLabels = TRAINING_TYPES;
  protected readonly training = signal<TrainingDto[]>([]);
  protected readonly nextCursor = signal<string | null>(null);
  protected readonly loadingMore = signal(false);
  protected readonly listError = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    type: [''],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    issuer: ['', [Validators.required, Validators.maxLength(200)]],
    obtainedAt: ['', Validators.required],
  });
  protected readonly file = signal<File | null>(null);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly saved = signal(false);
  protected readonly documentError = signal('');
  protected readonly openingDocument = signal<string | null>(null);

  protected readonly trainingState = toSignal(
    toObservable(this.request).pipe(
      switchMap(() => toLoadState(this.service.listMyTraining().pipe(
        tap({ error: (error: unknown) => this.handleAccessError(error) }),
      ), (page) => page.items.length === 0).pipe(
        map((state): LoadState<TrainingPage> => {
          if (state.status === 'error') {
            this.training.set([]);
            this.nextCursor.set(null);
            return { status: 'error', message: 'No pudimos cargar tu formación. Intenta nuevamente más tarde.' };
          }
          if (state.status === 'ready') {
            this.training.set(state.data.items);
            this.nextCursor.set(state.data.nextCursor);
          }
          if (state.status === 'empty') {
            this.training.set([]);
            this.nextCursor.set(null);
          }
          return state;
        }),
      )),
    ),
    { initialValue: { status: 'loading' } as LoadState<TrainingPage> },
  );

  protected retry(): void {
    this.reloadCount.update((count) => count + 1);
  }

  protected loadMore(): void {
    const cursor = this.nextCursor();
    if (cursor === null || this.loadingMore()) return;
    this.loadingMore.set(true);
    this.listError.set('');
    this.service.listMyTraining(cursor).subscribe({
      next: (page) => {
        this.training.update((items) => [...items, ...page.items]);
        this.nextCursor.set(page.nextCursor);
        this.loadingMore.set(false);
      },
      error: (error: unknown) => {
        this.handleAccessError(error);
        this.listError.set('No pudimos cargar tu formación. Intenta nuevamente más tarde.');
        this.loadingMore.set(false);
      },
    });
  }

  protected onFileChange(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    this.file.set(target.files?.item(0) ?? null);
    this.serverErrors.set({});
    this.saved.set(false);
  }

  protected errorFor(field: TrainingField): string {
    const serverError = this.serverErrors()[field]?.[0];
    if (serverError) return serverError;
    if (!this.submitted()) return '';
    if (field === 'file') {
      const file = this.file();
      if (!file) return 'Completa este campo.';
      if (!this.validFile(file)) return 'Adjunta un archivo PDF, JPG o PNG.';
      return '';
    }
    if (field === 'type') return this.validType(this.form.controls.type.value) ? '' : 'Selecciona un tipo de formación válido.';
    if (field === 'obtainedAt') return this.validDate(this.form.controls.obtainedAt.value) ? '' : 'Ingresa una fecha de obtención válida.';
    const control = this.form.controls[field];
    if (!control.value.trim()) return 'Completa este campo.';
    return control.invalid ? 'El texto es demasiado largo.' : '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.saved.set(false);
    this.saveError.set('');
    this.serverErrors.set({});
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    const file = this.file();
    if (this.form.invalid || !this.validType(value.type) || !this.validDate(value.obtainedAt) || !file || !this.validFile(file)) return;
    const input: TrainingInput = { type: value.type, name: value.name.trim(), issuer: value.issuer.trim(), obtainedAt: value.obtainedAt };
    this.saving.set(true);
    this.service.createMyTraining(input, file).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.file.set(null);
        this.submitted.set(false);
        this.saved.set(true);
        const fileInput = document.getElementById('training-file');
        if (fileInput instanceof HTMLInputElement) fileInput.value = '';
        this.retry();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.handleAccessError(error);
        if (error instanceof ApiProblemError && (error.status === 400 || error.status === 422)) {
          this.serverErrors.set(error.fieldErrors);
        } else {
          this.saveError.set('No pudimos guardar tu formación. Intenta nuevamente más tarde.');
        }
      },
    });
  }

  protected openDocument(item: TrainingDto, download: boolean): void {
    const document = item.document;
    if (!document || this.openingDocument()) return;
    this.documentError.set('');
    this.openingDocument.set(item.id);
    const request: Observable<Blob> = download
      ? this.service.downloadMyTrainingDocument(item.id)
      : this.service.openMyTrainingDocument(item.id);
    request.subscribe({
      next: (blob) => {
        this.openingDocument.set(null);
        const url = URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.target = download ? '_self' : '_blank';
        link.rel = 'noopener noreferrer';
        if (download) link.download = document.name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      error: (error: unknown) => {
        this.openingDocument.set(null);
        this.handleAccessError(error);
        this.documentError.set(error instanceof ApiProblemError && error.status === 404
          ? 'El documento no está disponible.'
          : 'No pudimos abrir el documento. Intenta nuevamente más tarde.');
      },
    });
  }

  private validType(value: string): value is TrainingType {
    return value === 'COURSE' || value === 'CERTIFICATION' || value === 'DEGREE';
  }

  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= new Date().toISOString().slice(0, 10);
  }

  private validFile(file: File): boolean {
    const mimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    return mimeTypes.includes(file.type) || (file.type === '' && /\.(pdf|jpe?g|png)$/i.test(file.name));
  }

  private handleAccessError(error: unknown): void {
    if (error instanceof ApiProblemError && error.status === 403) {
      this.currentUser.clear();
      void this.router.navigate(['/login']);
    }
  }
}
