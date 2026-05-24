import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Logo } from '../../shared/components/logo/logo';
import { AR } from '../../core/constants/app-strings';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Logo],
  template: `
    <div class="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink-50 px-6 text-center">
      <app-logo [markSize]="44" />
      <p class="text-7xl font-black text-brand-600">٤٠٤</p>
      <div>
        <h1 class="text-2xl font-extrabold text-ink-900">{{ ar.notFound.title }}</h1>
        <p class="mt-2 text-ink-500">{{ ar.notFound.subtitle }}</p>
      </div>
      <a routerLink="/" class="btn-primary">{{ ar.notFound.back }}</a>
    </div>
  `,
})
export class NotFound {
  protected readonly ar = AR;
}
