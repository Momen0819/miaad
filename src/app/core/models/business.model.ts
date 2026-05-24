// Business profile + subscription plan types.

export interface WorkingDay {
  /** Arabic day label, e.g. "السبت". */
  day: string;
  open: boolean;
  from: string; // "10:00"
  to: string; // "22:00"
}

export interface Business {
  name: string;
  category: string;
  phone: string;
  address: string;
  whatsappReminders: boolean;
  reminderHoursBefore: number;
  workingHours: WorkingDay[];
}

export type PlanId = 'free' | 'basic' | 'pro';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  /** Monthly price in EGP. 0 = free. */
  pricePerMonth: number;
  tagline: string;
  features: string[];
  highlighted: boolean;
}
