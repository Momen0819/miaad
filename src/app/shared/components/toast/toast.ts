import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../core/services/toast.service';

/** Renders the global toast queue (top-center). Driven by ToastService signals. */
@Component({
  selector: 'app-toast-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed inset-x-0 top-5 z-[100] mx-auto flex max-w-sm flex-col gap-2 px-4"
    >
      @for (item of toastService.toasts(); track item.id) {
        <div
          class="pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-float animate-fade-in"
          [class]="bg(item.type)"
          role="status"
        >
          <svg
            class="h-5 w-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2.2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="icon(item.type)" />
          </svg>
          <span class="flex-1">{{ item.message }}</span>
          <button class="opacity-80 transition hover:opacity-100" (click)="dismiss(item.id)" aria-label="إغلاق">
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHost {
  protected readonly toastService = inject(ToastService);

  protected dismiss(id: number): void {
    this.toastService.dismiss(id);
  }

  protected bg(type: ToastType): string {
    const map: Record<ToastType, string> = {
      success: 'bg-brand-600',
      error: 'bg-red-500',
      info: 'bg-ink-800',
    };
    return map[type];
  }

  protected icon(type: ToastType): string {
    const map: Record<ToastType, string> = {
      success: 'M5 13l4 4L19 7',
      error: 'M6 18L18 6M6 6l12 12',
      info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    };
    return map[type];
  }
}
