// A booked appointment linking a customer, a service and a staff member.

export type AppointmentStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  staffId: string;
  staffName: string;
  /** ISO datetime string for the appointment start. */
  start: string;
  durationMinutes: number;
  price: number;
  status: AppointmentStatus;
  /** Whether a WhatsApp reminder has been sent for this appointment. */
  reminderSent: boolean;
  notes?: string;
}

export interface NewAppointment {
  customerName: string;
  customerPhone: string;
  serviceId: string;
  staffId: string;
  start: string;
  status: AppointmentStatus;
  notes?: string;
}
