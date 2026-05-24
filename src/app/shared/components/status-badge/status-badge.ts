import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppointmentStatus } from '../../../core/models';
import { STATUS_DOT, STATUS_LABELS, STATUS_STYLES } from '../../../core/constants/app-strings';

/** Colored chip showing an appointment status in Arabic. */
@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="chip" [class]="styleClass()">
      <span class="h-1.5 w-1.5 rounded-full" [class]="dotClass()"></span>
      {{ label() }}
    </span>
  `,
})
export class StatusBadge {
  readonly status = input.required<AppointmentStatus>();

  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
  protected readonly styleClass = computed(() => STATUS_STYLES[this.status()]);
  protected readonly dotClass = computed(() => STATUS_DOT[this.status()]);
}
