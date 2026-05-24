import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { MockApiService } from '../../core/services/mock-api.service';
import { AuthService } from '../../core/services/auth.service';
import { Appointment, DashboardStats } from '../../core/models';
import { AR } from '../../core/constants/app-strings';

import { StatCard } from '../../shared/components/stat-card/stat-card';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { Spinner } from '../../shared/components/spinner/spinner';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { ArTimePipe, ArDatePipe } from '../../shared/pipes/datetime.pipe';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, StatCard, StatusBadge, Spinner, EmptyState, EgpPipe, ArTimePipe, ArDatePipe],
  template: `
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">
          {{ ar.dashboard.welcome }} {{ businessName() }} 👋
        </h1>
        <p class="mt-1 text-ink-500">{{ ar.dashboard.subtitle }}</p>
      </div>
      <a routerLink="/app/appointments" class="btn-primary">
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {{ ar.dashboard.quickAdd }}
      </a>
    </header>

    @if (loading()) {
      <app-spinner />
    } @else if (stats(); as s) {
      <!-- KPI cards -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-stat-card
          [label]="ar.dashboard.todayAppointments"
          [value]="arNum(s.todayAppointments)"
          icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          tint="#0D9488"
        />
        <app-stat-card
          [label]="ar.dashboard.weekRevenue"
          [value]="(s.weekRevenue | egp)"
          icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
          tint="#F59E0B"
        />
        <app-stat-card
          [label]="ar.dashboard.noShowRate"
          [value]="arNum(s.noShowRate) + '٪'"
          icon="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
          tint="#EF4444"
        />
        <app-stat-card
          [label]="ar.dashboard.newCustomers"
          [value]="arNum(s.newCustomers)"
          icon="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
          tint="#6366F1"
        />
      </section>

      <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <!-- Weekly bookings chart -->
        <section class="card lg:col-span-2">
          <h2 class="text-lg font-bold text-ink-900">{{ ar.dashboard.weeklyBookings }}</h2>
          <div class="mt-6 flex h-48 items-end justify-between gap-2">
            @for (bar of s.weeklyBookings; track bar.day) {
              <div class="flex flex-1 flex-col items-center gap-2">
                <div class="flex w-full flex-1 items-end">
                  <div
                    class="w-full rounded-t-lg bg-brand-500 transition-all hover:bg-brand-600"
                    [style.height.%]="barHeight(bar.count, s)"
                    [title]="arNum(bar.count)"
                  ></div>
                </div>
                <span class="text-xs font-semibold text-ink-500">{{ bar.day }}</span>
              </div>
            }
          </div>
        </section>

        <!-- Upcoming appointments -->
        <section class="card">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-ink-900">{{ ar.dashboard.upcoming }}</h2>
            <a routerLink="/app/appointments" class="text-sm font-bold text-brand-600 hover:underline">
              {{ ar.dashboard.viewAll }}
            </a>
          </div>

          @if (upcoming().length === 0) {
            <app-empty-state [title]="ar.dashboard.noUpcoming" />
          } @else {
            <ul class="mt-4 space-y-3">
              @for (a of upcoming(); track a.id) {
                <li class="flex items-center gap-3 rounded-xl border border-ink-100 p-3">
                  <span class="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 leading-none text-brand-700">
                    <span class="text-[10px] font-medium">{{ a.start | arTime }}</span>
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-bold text-ink-900">{{ a.customerName }}</p>
                    <p class="truncate text-xs text-ink-500">{{ a.serviceName }} · {{ a.start | arDate }}</p>
                  </div>
                  <app-status-badge [status]="a.status" />
                </li>
              }
            </ul>
          }
        </section>
      </div>
    }
  `,
})
export class Dashboard {
  private readonly api = inject(MockApiService);
  private readonly auth = inject(AuthService);

  protected readonly ar = AR;
  protected readonly loading = signal(true);
  protected readonly stats = signal<DashboardStats | null>(null);
  protected readonly appointments = signal<Appointment[]>([]);

  protected readonly businessName = computed(() => this.auth.user()?.businessName ?? '');

  /** Next 5 upcoming (non-cancelled, non-completed) appointments from now. */
  protected readonly upcoming = computed(() => {
    const now = Date.now();
    return this.appointments()
      .filter((a) => new Date(a.start).getTime() >= now && a.status !== 'cancelled' && a.status !== 'completed')
      .slice(0, 5);
  });

  constructor() {
    forkJoin({
      stats: this.api.getDashboardStats(),
      appointments: this.api.getAppointments(),
    }).subscribe(({ stats, appointments }) => {
      this.stats.set(stats);
      this.appointments.set(appointments);
      this.loading.set(false);
    });
  }

  protected barHeight(count: number, s: DashboardStats): number {
    const max = Math.max(...s.weeklyBookings.map((b) => b.count), 1);
    return Math.max((count / max) * 100, 6);
  }

  protected arNum(value: number): string {
    return new Intl.NumberFormat('ar-EG').format(value);
  }
}
