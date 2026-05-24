import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { Logo } from '../../shared/components/logo/logo';
import { AuthService } from '../../core/services/auth.service';
import { AR, NAV_ITEMS } from '../../core/constants/app-strings';

/**
 * DashboardLayout
 * ---------------
 * Authenticated shell: a right-side navigation rail (RTL) + top bar that wrap
 * all /app feature pages via <router-outlet>. The sidebar collapses into a
 * slide-in drawer on mobile.
 */
@Component({
  selector: 'app-dashboard-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Logo],
  template: `
    <div class="min-h-screen bg-ink-50">
      <!-- Mobile overlay -->
      @if (sidebarOpen()) {
        <div
          class="fixed inset-0 z-30 bg-ink-900/40 backdrop-blur-sm lg:hidden"
          (click)="closeSidebar()"
        ></div>
      }

      <!-- Sidebar -->
      <aside
        class="fixed inset-y-0 right-0 z-40 flex w-64 flex-col border-l border-ink-100 bg-white transition-transform duration-300 lg:translate-x-0"
        [class.translate-x-0]="sidebarOpen()"
        [class.translate-x-full]="!sidebarOpen()"
      >
        <div class="flex h-16 items-center justify-between border-b border-ink-100 px-5">
          <a routerLink="/app/dashboard" (click)="closeSidebar()">
            <app-logo [markSize]="34" />
          </a>
          <button class="text-ink-400 lg:hidden" (click)="closeSidebar()" aria-label="إغلاق القائمة">
            ✕
          </button>
        </div>

        <nav class="flex-1 space-y-1 overflow-y-auto p-3">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="bg-brand-50 text-brand-700 font-bold"
              [routerLinkActiveOptions]="{ exact: false }"
              (click)="closeSidebar()"
              class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-600 transition hover:bg-ink-50"
            >
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="item.icon" />
              </svg>
              {{ item.label }}
            </a>
          }
        </nav>

        <div class="border-t border-ink-100 p-3">
          <button
            class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            (click)="logout()"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            {{ ar.nav.logout }}
          </button>
        </div>
      </aside>

      <!-- Main column -->
      <div class="lg:pr-64">
        <header
          class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ink-100 bg-white/80 px-4 backdrop-blur lg:px-8"
        >
          <button
            class="flex h-10 w-10 items-center justify-center rounded-xl text-ink-600 hover:bg-ink-100 lg:hidden"
            (click)="openSidebar()"
            aria-label="فتح القائمة"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div class="flex items-center gap-3">
            <div class="text-left lg:text-right">
              <p class="text-sm font-bold text-ink-900">{{ user()?.businessName }}</p>
              <p class="text-xs text-ink-500">{{ user()?.fullName }}</p>
            </div>
            <span
              class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-extrabold text-brand-700"
            >
              {{ initials() }}
            </span>
          </div>
        </header>

        <main class="mx-auto max-w-6xl p-4 lg:p-8">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class DashboardLayout {
  private readonly auth = inject(AuthService);

  protected readonly navItems = NAV_ITEMS;
  protected readonly ar = AR;
  protected readonly user = this.auth.user;

  protected readonly sidebarOpen = signal(false);

  protected openSidebar(): void {
    this.sidebarOpen.set(true);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected logout(): void {
    this.auth.logout();
  }

  protected initials(): string {
    const name = this.user()?.businessName ?? 'م';
    return name.trim().charAt(0);
  }
}
