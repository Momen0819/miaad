import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AR } from '../../../core/constants/app-strings';

/** Centered loading indicator used while mock API calls resolve. */
@Component({
  selector: 'app-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-3 py-12 text-ink-500">
      <span
        class="inline-block rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin"
        [style.width.px]="size()"
        [style.height.px]="size()"
      ></span>
      @if (label()) {
        <span class="text-sm font-medium">{{ label() }}</span>
      }
    </div>
  `,
})
export class Spinner {
  readonly size = input(40);
  readonly label = input(AR.common.loading);
}
