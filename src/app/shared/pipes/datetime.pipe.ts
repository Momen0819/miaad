import { Pipe, PipeTransform } from '@angular/core';

/** Formats an ISO datetime as an Arabic time, e.g. "١١:٣٠ ص". */
@Pipe({ name: 'arTime' })
export class ArTimePipe implements PipeTransform {
  private readonly formatter = new Intl.DateTimeFormat('ar-EG', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }
    return this.formatter.format(new Date(value));
  }
}

/** Formats an ISO datetime as a long Arabic date, e.g. "السبت، ٢٤ مايو". */
@Pipe({ name: 'arDate' })
export class ArDatePipe implements PipeTransform {
  private readonly formatter = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }
    return this.formatter.format(new Date(value));
  }
}
