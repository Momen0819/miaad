import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MockApiService } from '../../core/services/mock-api.service';
import { ToastService } from '../../core/services/toast.service';
import { Business, PlanId } from '../../core/models';
import { AR } from '../../core/constants/app-strings';
import { PRICING_PLANS } from '../../core/constants/app-config';

import { Spinner } from '../../shared/components/spinner/spinner';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Spinner, EgpPipe],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.settings.title }}</h1>
      <p class="mt-1 text-ink-500">{{ ar.settings.subtitle }}</p>
    </header>

    @if (loading()) {
      <app-spinner />
    } @else {
      <div class="space-y-6">
        <!-- Business info -->
        <section class="card">
          <h2 class="mb-4 text-lg font-bold text-ink-900">{{ ar.settings.businessInfo }}</h2>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label">{{ ar.settings.businessName }}</label>
              <input class="input" name="bname" [(ngModel)]="business.name" />
            </div>
            <div>
              <label class="label">{{ ar.settings.category }}</label>
              <input class="input" name="bcat" [(ngModel)]="business.category" />
            </div>
            <div>
              <label class="label">{{ ar.settings.phone }}</label>
              <input class="input" dir="ltr" name="bphone" [(ngModel)]="business.phone" />
            </div>
            <div>
              <label class="label">{{ ar.settings.address }}</label>
              <input class="input" name="baddr" [(ngModel)]="business.address" />
            </div>
          </div>
        </section>

        <!-- WhatsApp reminders -->
        <section class="card">
          <h2 class="mb-4 text-lg font-bold text-ink-900">{{ ar.settings.reminders }}</h2>
          <label class="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-ink-100 p-4">
            <span class="text-sm font-semibold text-ink-700">{{ ar.settings.enableReminders }}</span>
            <input type="checkbox" class="h-6 w-6 accent-brand-600" name="rem" [(ngModel)]="business.whatsappReminders" />
          </label>
          @if (business.whatsappReminders) {
            <div class="mt-4 max-w-xs">
              <label class="label">{{ ar.settings.reminderTiming }}</label>
              <input class="input" type="number" min="1" max="72" name="remh" [(ngModel)]="business.reminderHoursBefore" />
            </div>
          }
        </section>

        <!-- Working hours -->
        <section class="card">
          <h2 class="mb-4 text-lg font-bold text-ink-900">{{ ar.settings.workingHours }}</h2>
          <div class="space-y-2">
            @for (day of business.workingHours; track day.day; let i = $index) {
              <div class="flex flex-wrap items-center gap-3 rounded-xl border border-ink-100 p-3">
                <span class="w-20 font-bold text-ink-800">{{ day.day }}</span>
                <label class="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" class="h-5 w-5 accent-brand-600" [name]="'open' + i" [(ngModel)]="day.open" />
                  <span class="text-sm" [class]="day.open ? 'text-brand-600 font-semibold' : 'text-ink-400'">
                    {{ day.open ? ar.settings.open : ar.settings.closed }}
                  </span>
                </label>
                @if (day.open) {
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-ink-400">{{ ar.settings.from }}</span>
                    <input class="input w-28 py-1.5" type="time" [name]="'from' + i" [(ngModel)]="day.from" />
                    <span class="text-xs text-ink-400">{{ ar.settings.to }}</span>
                    <input class="input w-28 py-1.5" type="time" [name]="'to' + i" [(ngModel)]="day.to" />
                  </div>
                }
              </div>
            }
          </div>
        </section>

        <!-- Plan -->
        <section class="card">
          <h2 class="text-lg font-bold text-ink-900">{{ ar.settings.plan }}</h2>
          <p class="mt-1 text-sm text-ink-500">
            {{ ar.settings.currentPlan }}
            <span class="font-bold text-brand-600">{{ currentPlanName() }}</span>
          </p>
          <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            @for (plan of plans; track plan.id) {
              <div
                class="rounded-2xl border-2 p-5 transition"
                [class]="plan.id === currentPlan() ? 'border-brand-500 bg-brand-50' : 'border-ink-100'"
              >
                <p class="font-extrabold text-ink-900">{{ plan.name }}</p>
                <p class="mt-1 text-2xl font-black text-ink-900">
                  @if (plan.pricePerMonth === 0) {
                    {{ ar.landing.free }}
                  } @else {
                    {{ plan.pricePerMonth | egp }}<span class="text-sm font-medium text-ink-400">{{ ar.landing.perMonth }}</span>
                  }
                </p>
                <button
                  class="mt-4 w-full"
                  [class]="plan.id === currentPlan() ? 'btn-secondary' : 'btn-primary'"
                  [disabled]="plan.id === currentPlan()"
                  (click)="selectPlan(plan.id)"
                >
                  {{ plan.id === currentPlan() ? ar.settings.currentPlan : ar.settings.upgrade }}
                </button>
              </div>
            }
          </div>
        </section>

        <!-- Save bar -->
        <div class="sticky bottom-4 flex justify-end">
          <button class="btn-primary shadow-float" [disabled]="saving()" (click)="save()">
            @if (saving()) {
              <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
              {{ ar.common.saving }}
            } @else {
              {{ ar.common.save }}
            }
          </button>
        </div>
      </div>
    }
  `,
})
export class Settings {
  private readonly api = inject(MockApiService);
  private readonly toast = inject(ToastService);

  protected readonly ar = AR;
  protected readonly plans = PRICING_PLANS;

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly currentPlan = signal<PlanId>('basic');

  protected business!: Business;

  constructor() {
    this.api.getBusiness().subscribe((business) => {
      this.business = business;
      this.loading.set(false);
    });
  }

  protected currentPlanName(): string {
    return this.plans.find((p) => p.id === this.currentPlan())?.name ?? '';
  }

  protected selectPlan(id: PlanId): void {
    this.currentPlan.set(id);
    this.toast.success('تم اختيار الباقة');
  }

  protected save(): void {
    this.saving.set(true);
    this.api.updateBusiness(this.business).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.ar.settings.saved);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('تعذّر حفظ التغييرات');
      },
    });
  }
}
