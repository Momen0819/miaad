import { Pipe, PipeTransform } from '@angular/core';
import { BRAND } from '../../core/constants/app-config';

/** Formats a number as Egyptian Pounds using Arabic locale digits. */
@Pipe({ name: 'egp' })
export class EgpPipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat('ar-EG');

  transform(value: number | null | undefined): string {
    const amount = value ?? 0;
    return `${this.formatter.format(amount)} ${BRAND.currency}`;
  }
}
