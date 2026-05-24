import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Logo } from '../../../shared/components/logo/logo';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { AR } from '../../../core/constants/app-strings';
import { BRAND } from '../../../core/constants/app-config';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, Logo],
  template: `
    <div class="grid min-h-screen lg:grid-cols-2">
      <!-- Brand panel -->
      <div class="relative hidden overflow-hidden bg-brand-600 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div class="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-brand-500/40"></div>
        <div class="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-brand-700/50"></div>
        <a routerLink="/" class="relative z-10 inline-flex w-fit rounded-xl bg-white px-3 py-2">
          <app-logo [markSize]="32" />
        </a>
        <div class="relative z-10 text-white">
          <h2 class="text-3xl font-black leading-snug">ابدأ مجانًا اليوم</h2>
          <ul class="mt-6 space-y-3 text-brand-50/90">
            @for (perk of perks; track perk) {
              <li class="flex items-center gap-2">
                <svg class="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {{ perk }}
              </li>
            }
          </ul>
        </div>
        <p class="relative z-10 text-sm text-brand-50/70">© {{ year }} {{ brand.nameAr }}</p>
      </div>

      <!-- Form panel -->
      <div class="flex items-center justify-center bg-ink-50 px-6 py-12">
        <div class="w-full max-w-md">
          <div class="mb-8 text-center lg:hidden">
            <a routerLink="/" class="inline-flex"><app-logo [markSize]="40" /></a>
          </div>
          <div class="card">
            <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.auth.registerTitle }}</h1>
            <p class="mt-1.5 text-sm text-ink-500">{{ ar.auth.registerSubtitle }}</p>

            <form class="mt-6 space-y-4" (ngSubmit)="submit()">
              <div>
                <label class="label" for="fullName">{{ ar.auth.fullName }}</label>
                <input id="fullName" name="fullName" type="text" class="input" placeholder="مثال: محمد أحمد" [(ngModel)]="model.fullName" />
              </div>
              <div>
                <label class="label" for="businessName">{{ ar.auth.businessName }}</label>
                <input id="businessName" name="businessName" type="text" class="input" placeholder="مثال: صالون لمسة جمال" [(ngModel)]="model.businessName" />
              </div>
              <div>
                <label class="label" for="email">{{ ar.auth.email }}</label>
                <input id="email" name="email" type="email" class="input" dir="ltr" placeholder="you@example.com" [(ngModel)]="model.email" />
              </div>
              <div>
                <label class="label" for="password">{{ ar.auth.password }}</label>
                <input id="password" name="password" type="password" class="input" dir="ltr" placeholder="••••••••" [(ngModel)]="model.password" />
              </div>

              @if (error()) {
                <p class="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">{{ error() }}</p>
              }

              <button type="submit" class="btn-primary w-full" [disabled]="loading()">
                @if (loading()) {
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                  {{ ar.common.loading }}
                } @else {
                  {{ ar.auth.register }}
                }
              </button>
            </form>

            <p class="mt-6 text-center text-sm text-ink-500">
              {{ ar.auth.haveAccount }}
              <a routerLink="/login" class="font-bold text-brand-600 hover:underline">{{ ar.auth.signIn }}</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly ar = AR;
  protected readonly brand = BRAND;
  protected readonly year = new Date().getFullYear();
  protected readonly perks = [
    'حجوزات غير محدودة في الباقة المجانية',
    'تذكير العملاء عبر واتساب',
    'لوحة تحكم عربية سهلة',
    'بدون بطاقة ائتمان',
  ];

  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected model = { fullName: '', businessName: '', email: '', password: '' };

  protected submit(): void {
    this.error.set('');
    const { fullName, businessName, email, password } = this.model;
    if (!fullName || !businessName || !email || !password) {
      this.error.set(this.ar.auth.required);
      return;
    }
    if (password.length < 6) {
      this.error.set(this.ar.auth.shortPassword);
      return;
    }
    this.loading.set(true);
    this.auth.register(this.model).subscribe({
      next: () => {
        this.loading.set(false);
        this.toast.success('تم إنشاء حسابك بنجاح، أهلًا بك!');
        this.router.navigateByUrl('/app/dashboard');
      },
      error: () => {
        this.loading.set(false);
        this.error.set('تعذّر إنشاء الحساب، حاول مرة أخرى');
      },
    });
  }
}
