import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** KPI tile used on the dashboard overview. */
@Component({
  selector: 'app-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card flex items-center gap-4 animate-fade-in">
      <span
        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
        [style.backgroundColor]="tint() + '1A'"
        [style.color]="tint()"
      >
        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
          <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="icon()" />
        </svg>
      </span>
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-ink-500">{{ label() }}</p>
        <p class="mt-0.5 text-2xl font-extrabold text-ink-900">{{ value() }}</p>
      </div>
    </div>
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly icon = input.required<string>();
  readonly tint = input('#0D9488');
}
