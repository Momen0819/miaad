import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Friendly placeholder shown when a list has no data. Projects an optional CTA. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-3 py-14 text-center">
      <span class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500">
        <svg class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
          <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="icon()" />
        </svg>
      </span>
      <p class="text-base font-bold text-ink-700">{{ title() }}</p>
      @if (subtitle()) {
        <p class="max-w-xs text-sm text-ink-500">{{ subtitle() }}</p>
      }
      <div class="mt-1">
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly icon = input(
    'M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4',
  );
}
