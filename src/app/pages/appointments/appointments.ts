import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { MockApiService } from '../../core/services/mock-api.service';
import { ToastService } from '../../core/services/toast.service';
import {
  Appointment,
  AppointmentStatus,
  NewAppointment,
  ServiceItem,
  Staff,
} from '../../core/models';
import { AR, APPOINTMENT_STATUSES, STATUS_LABELS } from '../../core/constants/app-strings';

import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { Spinner } from '../../shared/components/spinner/spinner';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { ArTimePipe, ArDatePipe } from '../../shared/pipes/datetime.pipe';

interface AppointmentForm {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes: string;
}

@Component({
  selector: 'app-appointments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, StatusBadge, Spinner, EmptyState, EgpPipe, ArTimePipe, ArDatePipe],
  template: `
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.appointments.title }}</h1>
        <p class="mt-1 text-ink-500">{{ ar.appointments.subtitle }}</p>
      </div>
      <button class="btn-primary" (click)="openCreate()">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {{ ar.appointments.newAppointment }}
      </button>
    </header>

    <!-- Filters -->
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[220px]">
        <svg class="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input class="input pr-10" [placeholder]="ar.appointments.searchPlaceholder" [ngModel]="search()" (ngModelChange)="search.set($event)" />
      </div>
      <select class="input w-auto" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)">
        <option value="all">{{ ar.common.all }}</option>
        @for (st of statuses; track st) {
          <option [value]="st">{{ statusLabel(st) }}</option>
        }
      </select>
    </div>

    @if (loading()) {
      <app-spinner />
    } @else if (filtered().length === 0) {
      <div class="card">
        <app-empty-state
          [title]="appointments().length === 0 ? ar.appointments.addFirst : ar.appointments.noResults"
          [subtitle]="ar.appointments.subtitle"
        >
          @if (appointments().length === 0) {
            <button class="btn-primary" (click)="openCreate()">{{ ar.appointments.newAppointment }}</button>
          }
        </app-empty-state>
      </div>
    } @else {
      <!-- Desktop table -->
      <div class="card hidden overflow-x-auto p-0 md:block">
        <table class="w-full text-right text-sm">
          <thead class="border-b border-ink-100 text-xs font-bold text-ink-500">
            <tr>
              <th class="px-5 py-3">{{ ar.appointments.customer }}</th>
              <th class="px-5 py-3">{{ ar.appointments.service }}</th>
              <th class="px-5 py-3">{{ ar.appointments.dateTime }}</th>
              <th class="px-5 py-3">{{ ar.appointments.staff }}</th>
              <th class="px-5 py-3">{{ ar.appointments.price }}</th>
              <th class="px-5 py-3">{{ ar.appointments.status }}</th>
              <th class="px-5 py-3 text-center">{{ ar.common.actions }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-50">
            @for (a of filtered(); track a.id) {
              <tr class="transition hover:bg-ink-50/60">
                <td class="px-5 py-3">
                  <p class="font-bold text-ink-900">{{ a.customerName }}</p>
                  <p class="text-xs text-ink-400" dir="ltr">{{ a.customerPhone }}</p>
                </td>
                <td class="px-5 py-3 text-ink-600">{{ a.serviceName }}</td>
                <td class="px-5 py-3 text-ink-600">
                  <p>{{ a.start | arDate }}</p>
                  <p class="text-xs text-ink-400">{{ a.start | arTime }}</p>
                </td>
                <td class="px-5 py-3 text-ink-600">{{ a.staffName }}</td>
                <td class="px-5 py-3 font-semibold text-ink-900">{{ a.price | egp }}</td>
                <td class="px-5 py-3"><app-status-badge [status]="a.status" /></td>
                <td class="px-5 py-3">
                  <div class="flex items-center justify-center gap-1">
                    <button
                      class="rounded-lg p-2 text-ink-400 transition hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
                      [title]="a.reminderSent ? ar.appointments.reminderSent : ar.appointments.sendReminder"
                      [disabled]="a.reminderSent || remindingId() === a.id"
                      (click)="sendReminder(a)"
                    >
                      <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l-4 4-2-2m11 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </button>
                    <button class="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700" (click)="openEdit(a)" [title]="ar.common.edit">
                      <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button class="rounded-lg p-2 text-ink-400 transition hover:bg-red-50 hover:text-red-600" (click)="remove(a)" [title]="ar.common.delete">
                      <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Mobile cards -->
      <div class="space-y-3 md:hidden">
        @for (a of filtered(); track a.id) {
          <div class="card">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-bold text-ink-900">{{ a.customerName }}</p>
                <p class="text-xs text-ink-400" dir="ltr">{{ a.customerPhone }}</p>
              </div>
              <app-status-badge [status]="a.status" />
            </div>
            <div class="mt-3 space-y-1 text-sm text-ink-600">
              <p>{{ a.serviceName }} — <span class="font-semibold text-ink-900">{{ a.price | egp }}</span></p>
              <p class="text-ink-500">{{ a.start | arDate }} · {{ a.start | arTime }}</p>
              <p class="text-ink-500">{{ ar.appointments.staff }}: {{ a.staffName }}</p>
            </div>
            <div class="mt-3 flex gap-2 border-t border-ink-100 pt-3">
              <button class="btn-secondary flex-1 py-2" (click)="openEdit(a)">{{ ar.common.edit }}</button>
              <button class="btn-secondary px-3 py-2" [disabled]="a.reminderSent || remindingId() === a.id" (click)="sendReminder(a)">
                {{ a.reminderSent ? ar.appointments.reminderSent : ar.appointments.sendReminder }}
              </button>
              <button class="btn-danger px-3 py-2" (click)="remove(a)">{{ ar.common.delete }}</button>
            </div>
          </div>
        }
      </div>
    }

    <!-- Add / edit modal -->
    @if (modalOpen()) {
      <div class="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" (click)="closeModal()">
        <div class="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-float animate-fade-in sm:rounded-2xl" (click)="$event.stopPropagation()">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-lg font-extrabold text-ink-900">
              {{ editingId() ? ar.appointments.editAppointment : ar.appointments.newAppointment }}
            </h2>
            <button class="text-ink-400 hover:text-ink-700" (click)="closeModal()" aria-label="إغلاق">✕</button>
          </div>

          <form class="space-y-4" (ngSubmit)="save()">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="label">{{ ar.appointments.customer }}</label>
                <input class="input" name="customerName" [(ngModel)]="form.customerName" required />
              </div>
              <div>
                <label class="label">{{ ar.appointments.phone }}</label>
                <input class="input" dir="ltr" name="customerPhone" [(ngModel)]="form.customerPhone" />
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="label">{{ ar.appointments.service }}</label>
                <select class="input" name="serviceId" [(ngModel)]="form.serviceId" required>
                  @for (s of services(); track s.id) {
                    <option [value]="s.id">{{ s.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="label">{{ ar.appointments.staff }}</label>
                <select class="input" name="staffId" [(ngModel)]="form.staffId" required>
                  @for (s of staff(); track s.id) {
                    <option [value]="s.id">{{ s.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label class="label">{{ ar.appointments.date }}</label>
                <input class="input" type="date" name="date" [(ngModel)]="form.date" required />
              </div>
              <div>
                <label class="label">{{ ar.appointments.time }}</label>
                <input class="input" type="time" name="time" [(ngModel)]="form.time" required />
              </div>
              <div>
                <label class="label">{{ ar.appointments.status }}</label>
                <select class="input" name="status" [(ngModel)]="form.status">
                  @for (st of statuses; track st) {
                    <option [value]="st">{{ statusLabel(st) }}</option>
                  }
                </select>
              </div>
            </div>

            <div>
              <label class="label">{{ ar.appointments.notes }}</label>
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
export class Appointments {
  private readonly api = inject(MockApiService);
  private readonly toast = inject(ToastService);

  protected readonly ar = AR;
  protected readonly statuses = APPOINTMENT_STATUSES;

  protected readonly loading = signal(true);
  protected readonly appointments = signal<Appointment[]>([]);
  protected readonly services = signal<ServiceItem[]>([]);
  protected readonly staff = signal<Staff[]>([]);

  protected readonly search = signal('');
  protected readonly statusFilter = signal<AppointmentStatus | 'all'>('all');

  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal('');
  protected readonly remindingId = signal<string | null>(null);

  protected form: AppointmentForm = this.blankForm();

  protected readonly filtered = computed(() => {
    const term = this.search().trim();
    const status = this.statusFilter();
    return this.appointments().filter((a) => {
      const matchesTerm =
        !term || a.customerName.includes(term) || a.customerPhone.includes(term);
      const matchesStatus = status === 'all' || a.status === status;
      return matchesTerm && matchesStatus;
    });
  });

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    forkJoin({
      appointments: this.api.getAppointments(),
      services: this.api.getServices(),
      staff: this.api.getStaff(),
    }).subscribe(({ appointments, services, staff }) => {
      this.appointments.set(appointments);
      this.services.set(services);
      this.staff.set(staff);
      this.loading.set(false);
    });
  }

  protected statusLabel(status: AppointmentStatus): string {
    return STATUS_LABELS[status];
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form = this.blankForm();
    this.modalOpen.set(true);
  }

  protected openEdit(a: Appointment): void {
    this.editingId.set(a.id);
    this.formError.set('');
    const d = new Date(a.start);
    this.form = {
      customerName: a.customerName,
      customerPhone: a.customerPhone,
      serviceId: a.serviceId,
      staffId: a.staffId,
      date: this.toDateValue(d),
      time: this.toTimeValue(d),
      status: a.status,
      notes: a.notes ?? '',
    };
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
  }

  protected save(): void {
    this.formError.set('');
    const f = this.form;
    if (!f.customerName || !f.serviceId || !f.staffId || !f.date || !f.time) {
      this.formError.set(this.ar.auth.required);
      return;
    }

    const payload: NewAppointment = {
      customerName: f.customerName,
      customerPhone: f.customerPhone,
      serviceId: f.serviceId,
      staffId: f.staffId,
      start: new Date(`${f.date}T${f.time}`).toISOString(),
      status: f.status,
      notes: f.notes,
    };

    this.saving.set(true);
    const id = this.editingId();
    const request$ = id ? this.api.updateAppointment(id, payload) : this.api.createAppointment(payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.modalOpen.set(false);
        if (id) {
          this.appointments.update((list) => list.map((a) => (a.id === id ? saved : a)));
          this.toast.success('تم تحديث الحجز');
        } else {
          this.appointments.update((list) =>
            [...list, saved].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()),
          );
          this.toast.success('تمت إضافة الحجز');
        }
      },
      error: () => {
        this.saving.set(false);
        this.formError.set('حدث خطأ أثناء الحفظ');
      },
    });
  }

  protected remove(a: Appointment): void {
    if (!confirm(this.ar.appointments.deleteConfirm)) {
      return;
    }
    this.api.deleteAppointment(a.id).subscribe(() => {
      this.appointments.update((list) => list.filter((x) => x.id !== a.id));
      this.toast.info('تم حذف الحجز');
    });
  }

  protected sendReminder(a: Appointment): void {
    this.remindingId.set(a.id);
    this.api.sendReminder(a.id).subscribe({
      next: (updated) => {
        this.remindingId.set(null);
        this.appointments.update((list) => list.map((x) => (x.id === a.id ? updated : x)));
        this.toast.success('تم إرسال تذكير واتساب للعميل');
      },
      error: () => {
        this.remindingId.set(null);
        this.toast.error('تعذّر إرسال التذكير');
      },
    });
  }

  private blankForm(): AppointmentForm {
    const now = new Date();
    return {
      customerName: '',
      customerPhone: '',
      serviceId: '',
      staffId: '',
      date: this.toDateValue(now),
      time: '12:00',
      status: 'confirmed',
      notes: '',
    };
  }

  private toDateValue(d: Date): string {
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  private toTimeValue(d: Date): string {
    const h = `${d.getHours()}`.padStart(2, '0');
    const m = `${d.getMinutes()}`.padStart(2, '0');
    return `${h}:${m}`;
  }
}
