import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { MockApiService } from '../../core/services/mock-api.service';
import { Appointment, ServiceItem } from '../../core/models';
import { AR } from '../../core/constants/app-strings';

import { Spinner } from '../../shared/components/spinner/spinner';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { ArTimePipe, ArDatePipe } from '../../shared/pipes/datetime.pipe';

@Component({
  selector: 'app-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Spinner, StatusBadge, EgpPipe, ArTimePipe, ArDatePipe],
  template: `
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.calendar.title }}</h1>
        <p class="mt-1 text-ink-500">{{ ar.calendar.subtitle }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary px-3 py-2" (click)="shiftDay(-1)" [title]="ar.calendar.prev">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button class="btn-secondary px-4 py-2" (click)="goToday()">{{ ar.calendar.today }}</button>
        <button class="btn-secondary px-3 py-2" (click)="shiftDay(1)" [title]="ar.calendar.next">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </header>

    <div class="card mb-4 flex items-center justify-between bg-brand-600 text-white">
      <p class="text-lg font-bold">{{ selectedDate() | arDate }}</p>
      <p class="text-sm text-brand-50/90">{{ arNum(dayAppointments().length) }} حجز</p>
    </div>

    @if (loading()) {
      <app-spinner />
    } @else if (dayAppointments().length === 0) {
      <div class="card flex flex-col items-center justify-center gap-2 py-16 text-center">
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <p class="font-bold text-ink-700">{{ ar.calendar.noBookings }}</p>
      </div>
    } @else {
      <div class="card p-0">
        @for (hour of hours; track hour) {
          <div class="flex gap-4 border-b border-ink-50 px-4 py-3 last:border-0">
            <div class="w-16 shrink-0 pt-1 text-sm font-bold text-ink-400">{{ hourLabel(hour) }}</div>
            <div class="flex-1 space-y-2">
              @for (a of appointmentsAt(hour); track a.id) {
                <div
                  class="flex items-center justify-between gap-3 rounded-xl border-r-4 bg-ink-50/60 p-3"
                  [style.borderColor]="colorFor(a.serviceId)"
                >
                  <div class="min-w-0">
                    <p class="truncate font-bold text-ink-900">{{ a.customerName }}</p>
                    <p class="truncate text-xs text-ink-500">
                      {{ a.serviceName }} · {{ a.staffName }} · {{ a.start | arTime }}
                    </p>
                  </div>
                  <div class="flex shrink-0 items-center gap-3">
                    <span class="hidden text-sm font-semibold text-ink-700 sm:block">{{ a.price | egp }}</span>
                    <app-status-badge [status]="a.status" />
                  </div>
                </div>
              } @empty {
                <p class="py-1 text-xs text-ink-300">—</p>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class CalendarPage {
  private readonly api = inject(MockApiService);

  protected readonly ar = AR;
  protected readonly hours = Array.from({ length: 13 }, (_, i) => i + 10); // 10:00 → 22:00

  protected readonly loading = signal(true);
  protected readonly appointments = signal<Appointment[]>([]);
  protected readonly selectedDate = signal<Date>(this.startOfDay(new Date()));

  private readonly serviceColors = signal<Record<string, string>>({});

  protected readonly dayAppointments = computed(() => {
    const key = this.dayKey(this.selectedDate());
    return this.appointments()
      .filter((a) => this.dayKey(new Date(a.start)) === key)
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  });

  constructor() {
    forkJoin({
      appointments: this.api.getAppointments(),
      services: this.api.getServices(),
    }).subscribe(({ appointments, services }) => {
      this.appointments.set(appointments);
      this.serviceColors.set(
        services.reduce<Record<string, string>>((map, s: ServiceItem) => {
          map[s.id] = s.color;
          return map;
        }, {}),
      );
      this.loading.set(false);
    });
  }

  protected appointmentsAt(hour: number): Appointment[] {
    return this.dayAppointments().filter((a) => new Date(a.start).getHours() === hour);
  }

  protected colorFor(serviceId: string): string {
    return this.serviceColors()[serviceId] ?? '#0D9488';
  }

  protected shiftDay(delta: number): void {
    const d = new Date(this.selectedDate());
    d.setDate(d.getDate() + delta);
    this.selectedDate.set(this.startOfDay(d));
  }

  protected goToday(): void {
    this.selectedDate.set(this.startOfDay(new Date()));
  }

  protected hourLabel(hour: number): string {
    const period = hour < 12 ? 'ص' : 'م';
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${this.arNum(h12)} ${period}`;
  }

  protected arNum(value: number): string {
    return new Intl.NumberFormat('ar-EG').format(value);
  }

  private startOfDay(d: Date): Date {
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }

  private dayKey(d: Date): string {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }
}
