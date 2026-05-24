// A bookable service offered by the business (e.g. haircut, consultation).

export interface ServiceItem {
  id: string;
  name: string;
  /** Duration in minutes. */
  durationMinutes: number;
  /** Price in Egyptian Pounds (EGP). */
  price: number;
  /** Tailwind-friendly hex color used to tint the service in calendars/lists. */
  color: string;
  active: boolean;
}

export type NewServiceItem = Omit<ServiceItem, 'id'>;
