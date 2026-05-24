import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BRAND } from '../../../core/constants/app-config';

/**
 * Brand logo. Renders the "ميعاد" mark (clock + confirmation badge) and,
 * optionally, the Arabic wordmark beside it.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-2.5 select-none">
      <svg
        [attr.width]="markSize()"
        [attr.height]="markSize()"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        [attr.aria-label]="brand.nameAr"
      >
        <defs>
          <linearGradient
            [attr.id]="gradientId"
            x1="8"
            y1="8"
            x2="56"
            y2="56"
            gradientUnits="userSpaceOnUse"
          >
            <stop stop-color="#14B8A6" />
            <stop offset="1" stop-color="#0D9488" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="52" height="52" rx="15" [attr.fill]="'url(#' + gradientId + ')'" />
        <circle cx="30" cy="29" r="13" stroke="#FFFFFF" stroke-width="2.8" fill="none" />
        <path
          d="M30 21V29L35.5 33.5"
          stroke="#FFFFFF"
          stroke-width="2.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="45" cy="45" r="9.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2.6" />
        <path
          d="M41.2 45.2L44 47.8L49 42.4"
          stroke="#FFFFFF"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      @if (showWordmark()) {
        <span
          class="font-extrabold leading-none text-ink-900"
          [style.fontSize.px]="markSize() * 0.62"
        >
          {{ brand.nameAr }}
        </span>
      }
    </span>
  `,
})
export class Logo {
  readonly markSize = input(36);
  readonly showWordmark = input(true);

  protected readonly brand = BRAND;
  // Unique-ish gradient id avoids clashes when several logos render at once.
  protected readonly gradientId = `miaadG${Math.floor(Math.random() * 100000)}`;
}
