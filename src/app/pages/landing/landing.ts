import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Logo } from '../../shared/components/logo/logo';
import { AR } from '../../core/constants/app-strings';
import { BRAND, PRICING_PLANS } from '../../core/constants/app-config';
import { FEATURES, HOW_STEPS, TESTIMONIALS } from '../../core/constants/landing-content';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

@Component({
  selector: 'app-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo, EgpPipe],
  template: `
    <div class="bg-white text-ink-900">
      <!-- Nav -->
      <header class="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur">
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-8">
          <app-logo [markSize]="36" />
          <nav class="hidden items-center gap-8 text-sm font-semibold text-ink-600 md:flex">
            <a href="#features" class="hover:text-brand-600">{{ ar.landing.navFeatures }}</a>
            <a href="#how" class="hover:text-brand-600">{{ ar.landing.navHowItWorks }}</a>
            <a href="#pricing" class="hover:text-brand-600">{{ ar.landing.navPricing }}</a>
          </nav>
          <div class="flex items-center gap-2">
            <a routerLink="/login" class="btn-ghost hidden sm:inline-flex">{{ ar.landing.navLogin }}</a>
            <a routerLink="/register" class="btn-primary">{{ ar.landing.navStart }}</a>
          </div>
        </div>
      </header>

      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-100/60 blur-3xl"></div>
        <div class="absolute -right-32 top-40 h-96 w-96 rounded-full bg-accent-400/10 blur-3xl"></div>
        <div class="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div class="animate-fade-in">
            <span class="chip bg-brand-50 text-brand-700">
              <span class="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
              {{ ar.landing.heroBadge }}
            </span>
            <h1 class="mt-5 text-4xl font-black leading-[1.2] text-ink-900 lg:text-5xl">
              {{ ar.landing.heroTitle }}
            </h1>
            <p class="mt-5 text-lg leading-relaxed text-ink-600">{{ ar.landing.heroSubtitle }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/register" class="btn-primary px-6 py-3 text-base">{{ ar.landing.heroCtaPrimary }}</a>
              <a href="#how" class="btn-secondary px-6 py-3 text-base">{{ ar.landing.heroCtaSecondary }}</a>
            </div>
            <p class="mt-4 text-sm text-ink-400">{{ ar.landing.heroNote }}</p>
          </div>

          <!-- Mock dashboard preview -->
          <div class="relative animate-fade-in">
            <div class="rounded-2xl border border-ink-100 bg-white p-5 shadow-float">
              <div class="flex items-center justify-between border-b border-ink-100 pb-3">
                <div class="flex items-center gap-2">
                  <span class="h-3 w-3 rounded-full bg-red-400"></span>
                  <span class="h-3 w-3 rounded-full bg-accent-400"></span>
                  <span class="h-3 w-3 rounded-full bg-brand-400"></span>
                </div>
                <span class="text-xs font-bold text-ink-400">{{ brand.nameAr }}</span>
              </div>
              <div class="mt-4 grid grid-cols-3 gap-3">
                @for (kpi of previewKpis; track kpi.label) {
                  <div class="rounded-xl bg-ink-50 p-3 text-center">
                    <p class="text-xl font-black text-brand-600">{{ kpi.value }}</p>
                    <p class="text-[11px] text-ink-500">{{ kpi.label }}</p>
                  </div>
                }
              </div>
              <div class="mt-4 space-y-2">
                @for (row of previewRows; track row.name) {
                  <div class="flex items-center justify-between rounded-xl border border-ink-100 p-3">
                    <div>
                      <p class="text-sm font-bold text-ink-900">{{ row.name }}</p>
                      <p class="text-[11px] text-ink-400">{{ row.service }}</p>
                    </div>
                    <span class="chip" [class]="row.style">{{ row.status }}</span>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section id="features" class="bg-ink-50 py-20">
        <div class="mx-auto max-w-6xl px-4 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-black text-ink-900">{{ ar.landing.featuresTitle }}</h2>
            <p class="mt-3 text-ink-600">{{ ar.landing.featuresSubtitle }}</p>
          </div>
          <div class="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (feature of features; track feature.title) {
              <div class="card transition hover:shadow-float">
                <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="feature.icon" />
                  </svg>
                </span>
                <h3 class="mt-4 text-lg font-bold text-ink-900">{{ feature.title }}</h3>
                <p class="mt-2 text-sm leading-relaxed text-ink-600">{{ feature.description }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section id="how" class="py-20">
        <div class="mx-auto max-w-6xl px-4 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-black text-ink-900">{{ ar.landing.howTitle }}</h2>
            <p class="mt-3 text-ink-600">{{ ar.landing.howSubtitle }}</p>
          </div>
          <div class="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            @for (step of howSteps; track step.number) {
              <div class="relative text-center">
                <span class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl font-black text-white">
                  {{ step.number }}
                </span>
                <h3 class="mt-5 text-lg font-bold text-ink-900">{{ step.title }}</h3>
                <p class="mt-2 text-sm leading-relaxed text-ink-600">{{ step.description }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Testimonials -->
      <section class="bg-ink-50 py-20">
        <div class="mx-auto max-w-6xl px-4 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-black text-ink-900">{{ ar.landing.trustedBy }}</h2>
          </div>
          <div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            @for (t of testimonials; track t.name) {
              <figure class="card flex flex-col gap-4">
                <div class="flex gap-1 text-accent-500">
                  @for (star of stars; track $index) {
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.36 4.18a1 1 0 00.95.69h4.4c.97 0 1.37 1.24.59 1.81l-3.56 2.59a1 1 0 00-.36 1.12l1.36 4.18c.3.92-.76 1.69-1.54 1.12l-3.56-2.59a1 1 0 00-1.18 0l-3.56 2.59c-.78.57-1.84-.2-1.54-1.12l1.36-4.18a1 1 0 00-.36-1.12L1.4 9.6c-.78-.57-.38-1.81.59-1.81h4.4a1 1 0 00.95-.69L9.05 2.93z" />
                    </svg>
                  }
                </div>
                <blockquote class="flex-1 text-sm leading-relaxed text-ink-700">"{{ t.quote }}"</blockquote>
                <figcaption class="flex items-center gap-3 border-t border-ink-100 pt-4">
                  <span class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                    {{ t.initials }}
                  </span>
                  <div>
                    <p class="text-sm font-bold text-ink-900">{{ t.name }}</p>
                    <p class="text-xs text-ink-500">{{ t.business }}</p>
                  </div>
                </figcaption>
              </figure>
            }
          </div>
        </div>
      </section>

      <!-- Pricing -->
      <section id="pricing" class="py-20">
        <div class="mx-auto max-w-6xl px-4 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-3xl font-black text-ink-900">{{ ar.landing.pricingTitle }}</h2>
            <p class="mt-3 text-ink-600">{{ ar.landing.pricingSubtitle }}</p>
          </div>
          <div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            @for (plan of plans; track plan.id) {
              <div
                class="relative flex flex-col rounded-2xl border-2 p-6 transition"
                [class]="plan.highlighted ? 'border-brand-500 shadow-float' : 'border-ink-100'"
              >
                @if (plan.highlighted) {
                  <span class="absolute -top-3 right-6 chip bg-brand-600 text-white">{{ ar.landing.popular }}</span>
                }
                <p class="text-lg font-extrabold text-ink-900">{{ plan.name }}</p>
                <p class="mt-1 text-sm text-ink-500">{{ plan.tagline }}</p>
                <p class="mt-4 text-3xl font-black text-ink-900">
                  @if (plan.pricePerMonth === 0) {
                    {{ ar.landing.free }}
                  } @else {
                    {{ plan.pricePerMonth | egp }}<span class="text-base font-medium text-ink-400">{{ ar.landing.perMonth }}</span>
                  }
                </p>
                <ul class="mt-6 flex-1 space-y-3">
                  @for (feature of plan.features; track feature) {
                    <li class="flex items-start gap-2 text-sm text-ink-700">
                      <svg class="mt-0.5 h-5 w-5 shrink-0 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {{ feature }}
                    </li>
                  }
                </ul>
                <a
                  routerLink="/register"
                  class="mt-6 w-full text-center"
                  [class]="plan.highlighted ? 'btn-primary' : 'btn-secondary'"
                >
                  {{ plan.pricePerMonth === 0 ? ar.landing.startFree : ar.landing.choosePlan }}
                </a>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="px-4 pb-20 lg:px-8">
        <div class="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-brand-600 px-8 py-14 text-center text-white">
          <h2 class="text-3xl font-black">{{ ar.landing.ctaTitle }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-50/90">{{ ar.landing.ctaSubtitle }}</p>
          <a routerLink="/register" class="btn-accent mt-8 px-8 py-3 text-base">{{ ar.landing.ctaButton }}</a>
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-ink-100 py-10">
        <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center md:flex-row md:text-right lg:px-8">
          <div>
            <app-logo [markSize]="32" />
            <p class="mt-2 text-sm text-ink-500">{{ ar.landing.footerTagline }}</p>
          </div>
          <p class="text-sm text-ink-400">© {{ year }} {{ brand.nameAr }} — {{ ar.landing.footerRights }}</p>
        </div>
      </footer>
    </div>
  `,
})
export class Landing {
  protected readonly ar = AR;
  protected readonly brand = BRAND;
  protected readonly features = FEATURES;
  protected readonly howSteps = HOW_STEPS;
  protected readonly testimonials = TESTIMONIALS;
  protected readonly plans = PRICING_PLANS;
  protected readonly year = new Date().getFullYear();
  protected readonly stars = [1, 2, 3, 4, 5];

  protected readonly previewKpis = [
    { label: 'مواعيد اليوم', value: '٥' },
    { label: 'إيرادات', value: '٩٢٠' },
    { label: 'عملاء', value: '٦' },
  ];

  protected readonly previewRows = [
    { name: 'ياسمين محمود', service: 'استشوار وتصفيف', status: 'مؤكد', style: 'bg-brand-50 text-brand-700' },
    { name: 'محمد رضا', service: 'حلاقة ذقن', status: 'قيد الانتظار', style: 'bg-accent-400/15 text-accent-600' },
    { name: 'هبة علي', service: 'صبغة شعر', status: 'مؤكد', style: 'bg-brand-50 text-brand-700' },
  ];
}
