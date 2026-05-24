import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MockApiService } from '../../core/services/mock-api.service';
import { ToastService } from '../../core/services/toast.service';
import { NewServiceItem, ServiceItem } from '../../core/models';
import { AR } from '../../core/constants/app-strings';

import { Spinner } from '../../shared/components/spinner/spinner';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-services-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Spinner, EmptyState, EgpPipe],
  template: `
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.services.title }}</h1>
        <p class="mt-1 text-ink-500">{{ ar.services.subtitle }}</p>
      </div>
      <button class="btn-primary" (click)="openCreate()">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {{ ar.services.newService }}
      </button>
    </header>

    @if (loading()) {
      <app-spinner />
    } @else if (services().length === 0) {
      <div class="card">
        <app-empty-state [title]="ar.services.addFirst" [subtitle]="ar.services.subtitle">
          <button class="btn-primary" (click)="openCreate()">{{ ar.services.newService }}</button>
        </app-empty-state>
      </div>
    } @else {
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (s of services(); track s.id) {
          <div class="card flex flex-col gap-4">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                <span class="h-10 w-10 shrink-0 rounded-xl" [style.backgroundColor]="s.color"></span>
                <div>
                  <p class="font-bold text-ink-900">{{ s.name }}</p>
                  <p class="text-xs text-ink-500">{{ arNum(s.durationMinutes) }} {{ ar.common.minutes }}</p>
                </div>
              </div>
              <span class="chip" [class]="s.active ? 'bg-brand-50 text-brand-700' : 'bg-ink-100 text-ink-500'">
                {{ s.active ? ar.services.active : ar.services.inactive }}
              </span>
            </div>
            <p class="text-2xl font-extrabold text-ink-900">{{ s.price | egp }}</p>
            <div class="flex gap-2 border-t border-ink-100 pt-3">
              <button class="btn-secondary flex-1 py-2" (click)="openEdit(s)">{{ ar.common.edit }}</button>
              <button class="btn-danger px-3 py-2" (click)="remove(s)">{{ ar.common.delete }}</button>
            </div>
          </div>
        }
      </div>
    }

    <!-- Modal -->
    @if (modalOpen()) {
      <div class="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/40 backdrop-blur-sm sm:items-center sm:p-4" (click)="closeModal()">
        <div class="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-float animate-fade-in sm:rounded-2xl" (click)="$event.stopPropagation()">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-lg font-extrabold text-ink-900">
              {{ editingId() ? ar.services.editService : ar.services.newService }}
            </h2>
            <button class="text-ink-400 hover:text-ink-700" (click)="closeModal()" aria-label="إغلاق">✕</button>
          </div>

          <form class="space-y-4" (ngSubmit)="save()">
            <div>
              <label class="label">{{ ar.services.name }}</label>
              <input class="input" name="name" [(ngModel)]="form.name" required />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="label">{{ ar.services.duration }}</label>
                <input class="input" type="number" min="5" step="5" name="duration" [(ngModel)]="form.durationMinutes" />
              </div>
              <div>
                <label class="label">{{ ar.services.price }}</label>
                <input class="input" type="number" min="0" step="5" name="price" [(ngModel)]="form.price" />
              </div>
            </div>
            <div class="flex items-center justify-between gap-4">
              <div>
                <label class="label">{{ ar.services.color }}</label>
                <input class="h-11 w-16 cursor-pointer rounded-lg border border-ink-200" type="color" name="color" [(ngModel)]="form.color" />
              </div>
              <label class="flex cursor-pointer items-center gap-2 pt-5">
                <input type="checkbox" class="h-5 w-5 accent-brand-600" name="active" [(ngModel)]="form.active" />
                <span class="text-sm font-semibold text-ink-700">{{ ar.services.active }}</span>
              </label>
            </div>

            @if (formError()) {
              <p class="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">{{ formError() }}</p>
            }

            <div class="flex gap-3 pt-2">
              <button type="submit" class="btn-primary flex-1" [disabled]="saving()">
                @if (saving()) {
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                  {{ ar.common.saving }}
                } @else {
                  {{ ar.common.save }}
                }
              </button>
              <button type="button" class="btn-secondary" (click)="closeModal()">{{ ar.common.cancel }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class ServicesPage {
  private readonly api = inject(MockApiService);
  private readonly toast = inject(ToastService);

  protected readonly ar = AR;
  protected readonly loading = signal(true);
  protected readonly services = signal<ServiceItem[]>([]);

  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal('');

  protected form: NewServiceItem = this.blankForm();

  constructor() {
    this.api.getServices().subscribe((services) => {
      this.services.set(services);
      this.loading.set(false);
    });
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form = this.blankForm();
    this.modalOpen.set(true);
  }

  protected openEdit(s: ServiceItem): void {
    this.editingId.set(s.id);
    this.formError.set('');
    this.form = {
      name: s.name,
      durationMinutes: s.durationMinutes,
      price: s.price,
      color: s.color,
      active: s.active,
    };
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
  }

  protected save(): void {
    this.formError.set('');
    if (!this.form.name) {
      this.formError.set(this.ar.auth.required);
      return;
    }
    this.saving.set(true);
    const id = this.editingId();
    const request$ = id ? this.api.updateService(id, this.form) : this.api.createService(this.form);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.modalOpen.set(false);
        if (id) {
          this.services.update((list) => list.map((s) => (s.id === id ? saved : s)));
          this.toast.success('تم تحديث الخدمة');
        } else {
          this.services.update((list) => [...list, saved]);
          this.toast.success('تمت إضافة الخدمة');
        }
      },
      error: () => {
        this.saving.set(false);
        this.formError.set('حدث خطأ أثناء الحفظ');
      },
    });
  }

  protected remove(s: ServiceItem): void {
    if (!confirm(this.ar.services.deleteConfirm)) {
      return;
    }
    this.api.deleteService(s.id).subscribe(() => {
      this.services.update((list) => list.filter((x) => x.id !== s.id));
      this.toast.info('تم حذف الخدمة');
    });
  }

  protected arNum(value: number): string {
    return new Intl.NumberFormat('ar-EG').format(value);
  }

  private blankForm(): NewServiceItem {
    return { name: '', durationMinutes: 30, price: 100, color: '#0D9488', active: true };
  }
}
