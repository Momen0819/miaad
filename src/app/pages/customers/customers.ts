import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MockApiService } from '../../core/services/mock-api.service';
import { ToastService } from '../../core/services/toast.service';
import { Customer, NewCustomer } from '../../core/models';
import { AR } from '../../core/constants/app-strings';

import { Spinner } from '../../shared/components/spinner/spinner';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { ArDatePipe } from '../../shared/pipes/datetime.pipe';

@Component({
  selector: 'app-customers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Spinner, EmptyState, EgpPipe, ArDatePipe],
  template: `
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.customers.title }}</h1>
        <p class="mt-1 text-ink-500">{{ ar.customers.subtitle }}</p>
      </div>
      <button class="btn-primary" (click)="openCreate()">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {{ ar.customers.newCustomer }}
      </button>
    </header>

    <div class="relative mb-4 max-w-md">
      <svg class="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input class="input pr-10" [placeholder]="ar.customers.searchPlaceholder" [ngModel]="search()" (ngModelChange)="search.set($event)" />
    </div>

    @if (loading()) {
      <app-spinner />
    } @else if (filtered().length === 0) {
      <div class="card">
        <app-empty-state
          [title]="customers().length === 0 ? ar.customers.addFirst : ar.common.empty"
          [subtitle]="ar.customers.subtitle"
          icon="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1a4 4 0 10-4-4 4 4 0 004 4zm6-1a3 3 0 100-6 3 3 0 000 6z"
        >
          @if (customers().length === 0) {
            <button class="btn-primary" (click)="openCreate()">{{ ar.customers.newCustomer }}</button>
          }
        </app-empty-state>
      </div>
    } @else {
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (c of filtered(); track c.id) {
          <div class="card flex flex-col gap-4">
            <div class="flex items-center gap-3">
              <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-extrabold text-brand-700">
                {{ initial(c.name) }}
              </span>
              <div class="min-w-0">
                <p class="truncate font-bold text-ink-900">{{ c.name }}</p>
                <p class="truncate text-xs text-ink-500" dir="ltr">{{ c.phone }}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 border-t border-ink-100 pt-3 text-center">
              <div>
                <p class="text-lg font-extrabold text-ink-900">{{ arNum(c.visits) }}</p>
                <p class="text-xs text-ink-500">{{ ar.customers.visits }}</p>
              </div>
              <div>
                <p class="text-lg font-extrabold text-brand-600">{{ c.totalSpent | egp }}</p>
                <p class="text-xs text-ink-500">{{ ar.customers.totalSpent }}</p>
              </div>
            </div>
            <p class="text-xs text-ink-400">{{ ar.customers.since }} {{ c.createdAt | arDate }}</p>
          </div>
        }
      </div>
    }

    <!-- Modal -->
    @if (modalOpen()) {
      <div class="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/40 backdrop-blur-sm sm:items-center sm:p-4" (click)="closeModal()">
        <div class="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-float animate-fade-in sm:rounded-2xl" (click)="$event.stopPropagation()">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-lg font-extrabold text-ink-900">{{ ar.customers.newCustomer }}</h2>
            <button class="text-ink-400 hover:text-ink-700" (click)="closeModal()" aria-label="إغلاق">✕</button>
          </div>

          <form class="space-y-4" (ngSubmit)="save()">
            <div>
              <label class="label">{{ ar.customers.name }}</label>
              <input class="input" name="name" [(ngModel)]="form.name" required />
            </div>
            <div>
              <label class="label">{{ ar.customers.phone }}</label>
              <input class="input" dir="ltr" name="phone" [(ngModel)]="form.phone" />
            </div>
            <div>
              <label class="label">{{ ar.customers.notes }}</label>
              <textarea class="input" rows="2" name="notes" [(ngModel)]="form.notes"></textarea>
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
export class Customers {
  private readonly api = inject(MockApiService);
  private readonly toast = inject(ToastService);

  protected readonly ar = AR;
  protected readonly loading = signal(true);
  protected readonly customers = signal<Customer[]>([]);
  protected readonly search = signal('');

  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal('');

  protected form: NewCustomer = { name: '', phone: '', notes: '' };

  protected readonly filtered = computed(() => {
    const term = this.search().trim();
    if (!term) {
      return this.customers();
    }
    return this.customers().filter((c) => c.name.includes(term) || c.phone.includes(term));
  });

  constructor() {
    this.api.getCustomers().subscribe((customers) => {
      this.customers.set(customers);
      this.loading.set(false);
    });
  }

  protected openCreate(): void {
    this.formError.set('');
    this.form = { name: '', phone: '', notes: '' };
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
    this.api.createCustomer(this.form).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.customers.update((list) => [saved, ...list]);
        this.toast.success('تمت إضافة العميل');
      },
      error: () => {
        this.saving.set(false);
        this.formError.set('حدث خطأ أثناء الحفظ');
      },
    });
  }

  protected initial(name: string): string {
    return name.trim().charAt(0);
  }

  protected arNum(value: number): string {
    return new Intl.NumberFormat('ar-EG').format(value);
  }
}
