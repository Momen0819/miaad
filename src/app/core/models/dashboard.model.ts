// Aggregated metrics shown on the dashboard overview.

export interface DashboardStats {
  todayAppointments: number;
  weekRevenue: number;
  noShowRate: number;
  newCustomers: number;
  /** Daily booking counts for the current week (Sat → Fri). */
  weeklyBookings: { day: string; count: number }[];
}
