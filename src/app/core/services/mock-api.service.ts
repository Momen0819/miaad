import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import {
  Appointment,
  AuthResponse,
  Business,
  Customer,
  DashboardStats,
  LoginPayload,
  NewAppointment,
  NewCustomer,
  NewServiceItem,
  RegisterPayload,
  ServiceItem,
  Staff,
} from '../models';
import { MOCK_LATENCY } from '../constants/app-config';

/**
 * MockApiService
 * --------------
 * The single API/data layer for the POC. It simulates a real backend by
 * returning typed Observables with artificial network latency
 * (`of(data).pipe(delay(...))`). Swapping this for a real HttpClient-backed
 * implementation later would not require changing any component.
 */
@Injectable({ providedIn: 'root' })
export class MockApiService {
  // ---- In-memory data stores (the "database") --------------------------------
  private staff: Staff[] = [
    { id: 's1', name: 'أحمد جمال', role: 'حلاق رجالي', avatarColor: '#0D9488' },
    { id: 's2', name: 'منى سمير', role: 'أخصائية تجميل', avatarColor: '#F59E0B' },
    { id: 's3', name: 'سارة عادل', role: 'مصففة شعر', avatarColor: '#6366F1' },
  ];

  private services: ServiceItem[] = [
    { id: 'sv1', name: 'قص شعر', durationMinutes: 30, price: 80, color: '#0D9488', active: true },
    { id: 'sv2', name: 'صبغة شعر', durationMinutes: 90, price: 350, color: '#6366F1', active: true },
    { id: 'sv3', name: 'استشوار وتصفيف', durationMinutes: 45, price: 120, color: '#EC4899', active: true },
    { id: 'sv4', name: 'حلاقة ذقن', durationMinutes: 20, price: 50, color: '#F59E0B', active: true },
    { id: 'sv5', name: 'تنظيف بشرة', durationMinutes: 60, price: 250, color: '#10B981', active: true },
    { id: 'sv6', name: 'مانيكير وباديكير', durationMinutes: 75, price: 200, color: '#8B5CF6', active: false },
  ];

  private customers: Customer[] = [
    { id: 'c1', name: 'ياسمين محمود', phone: '01012345678', createdAt: this.iso(-120, 11, 0), visits: 8, totalSpent: 1840, notes: 'تفضّل المواعيد الصباحية' },
    { id: 'c2', name: 'هبة علي', phone: '01098765432', createdAt: this.iso(-90, 13, 0), visits: 5, totalSpent: 1100 },
    { id: 'c3', name: 'محمد رضا', phone: '01122334455', createdAt: this.iso(-60, 17, 0), visits: 3, totalSpent: 240 },
    { id: 'c4', name: 'نورهان فتحي', phone: '01233445566', createdAt: this.iso(-45, 10, 0), visits: 6, totalSpent: 1500 },
    { id: 'c5', name: 'كريم وليد', phone: '01055667788', createdAt: this.iso(-20, 19, 0), visits: 2, totalSpent: 130 },
    { id: 'c6', name: 'سلمى أشرف', phone: '01166778899', createdAt: this.iso(-8, 12, 0), visits: 1, totalSpent: 250 },
  ];

  private appointments: Appointment[] = this.seedAppointments();

  private business: Business = {
    name: 'صالون لمسة جمال',
    category: 'صالون تجميل وحلاقة',
    phone: '01000000000',
    address: 'شارع التحرير، وسط البلد، القاهرة',
    whatsappReminders: true,
    reminderHoursBefore: 24,
    workingHours: [
      { day: 'السبت', open: true, from: '10:00', to: '22:00' },
      { day: 'الأحد', open: true, from: '10:00', to: '22:00' },
      { day: 'الاثنين', open: true, from: '10:00', to: '22:00' },
      { day: 'الثلاثاء', open: true, from: '10:00', to: '22:00' },
      { day: 'الأربعاء', open: true, from: '10:00', to: '22:00' },
      { day: 'الخميس', open: true, from: '10:00', to: '23:00' },
      { day: 'الجمعة', open: false, from: '13:00', to: '22:00' },
    ],
  };

  // ============================ AUTH =========================================
  login(payload: LoginPayload): Observable<AuthResponse> {
    if (!payload.email || !payload.password) {
      return throwError(() => new Error('بيانات الدخول غير مكتملة')).pipe(delay(MOCK_LATENCY));
    }
    const response: AuthResponse = {
      token: this.fakeToken(),
      user: {
        id: 'u1',
        fullName: 'صاحب النشاط',
        email: payload.email,
        businessName: this.business.name,
      },
    };
    return of(response).pipe(delay(MOCK_LATENCY));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    this.business.name = payload.businessName || this.business.name;
    const response: AuthResponse = {
      token: this.fakeToken(),
      user: {
        id: 'u1',
        fullName: payload.fullName,
        email: payload.email,
        businessName: payload.businessName,
      },
    };
    return of(response).pipe(delay(MOCK_LATENCY));
  }

  // ========================== DASHBOARD ======================================
  getDashboardStats(): Observable<DashboardStats> {
    const todayKey = this.dayKey(new Date());
    const todayAppointments = this.appointments.filter(
      (a) => this.dayKey(new Date(a.start)) === todayKey && a.status !== 'cancelled',
    ).length;

    const weekRevenue = this.appointments
      .filter((a) => a.status === 'completed')
      .reduce((sum, a) => sum + a.price, 0);

    const stats: DashboardStats = {
      todayAppointments,
      weekRevenue,
      noShowRate: 9,
      newCustomers: 4,
      weeklyBookings: [
        { day: 'السبت', count: 12 },
        { day: 'الأحد', count: 9 },
        { day: 'الاثنين', count: 14 },
        { day: 'الثلاثاء', count: 7 },
        { day: 'الأربعاء', count: 11 },
        { day: 'الخميس', count: 16 },
        { day: 'الجمعة', count: 3 },
      ],
    };
    return of(stats).pipe(delay(MOCK_LATENCY));
  }

  // ======================== APPOINTMENTS =====================================
  getAppointments(): Observable<Appointment[]> {
    const sorted = [...this.appointments].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
    return of(sorted).pipe(delay(MOCK_LATENCY));
  }

  createAppointment(payload: NewAppointment): Observable<Appointment> {
    const appointment = this.buildAppointment(this.id('a'), payload, false);
    this.appointments.push(appointment);
    return of({ ...appointment }).pipe(delay(MOCK_LATENCY));
  }

  updateAppointment(id: string, payload: NewAppointment): Observable<Appointment> {
    const index = this.appointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return throwError(() => new Error('الحجز غير موجود')).pipe(delay(MOCK_LATENCY));
    }
    const reminderSent = this.appointments[index].reminderSent;
    const updated = this.buildAppointment(id, payload, reminderSent);
    this.appointments[index] = updated;
    return of({ ...updated }).pipe(delay(MOCK_LATENCY));
  }

  deleteAppointment(id: string): Observable<void> {
    this.appointments = this.appointments.filter((a) => a.id !== id);
    return of(undefined).pipe(delay(MOCK_LATENCY));
  }

  sendReminder(id: string): Observable<Appointment> {
    const appointment = this.appointments.find((a) => a.id === id);
    if (!appointment) {
      return throwError(() => new Error('الحجز غير موجود')).pipe(delay(MOCK_LATENCY));
    }
    appointment.reminderSent = true;
    return of({ ...appointment }).pipe(delay(MOCK_LATENCY));
  }

  // ========================== SERVICES =======================================
  getServices(): Observable<ServiceItem[]> {
    return of(this.services.map((s) => ({ ...s }))).pipe(delay(MOCK_LATENCY));
  }

  createService(payload: NewServiceItem): Observable<ServiceItem> {
    const service: ServiceItem = { ...payload, id: this.id('sv') };
    this.services.push(service);
    return of({ ...service }).pipe(delay(MOCK_LATENCY));
  }

  updateService(id: string, payload: NewServiceItem): Observable<ServiceItem> {
    const index = this.services.findIndex((s) => s.id === id);
    if (index === -1) {
      return throwError(() => new Error('الخدمة غير موجودة')).pipe(delay(MOCK_LATENCY));
    }
    this.services[index] = { ...payload, id };
    return of({ ...this.services[index] }).pipe(delay(MOCK_LATENCY));
  }

  deleteService(id: string): Observable<void> {
    this.services = this.services.filter((s) => s.id !== id);
    return of(undefined).pipe(delay(MOCK_LATENCY));
  }

  // ========================== CUSTOMERS ======================================
  getCustomers(): Observable<Customer[]> {
    const sorted = [...this.customers].sort((a, b) => b.visits - a.visits);
    return of(sorted).pipe(delay(MOCK_LATENCY));
  }

  createCustomer(payload: NewCustomer): Observable<Customer> {
    const customer: Customer = {
      id: this.id('c'),
      name: payload.name,
      phone: payload.phone,
      notes: payload.notes,
      createdAt: new Date().toISOString(),
      visits: 0,
      totalSpent: 0,
    };
    this.customers.push(customer);
    return of({ ...customer }).pipe(delay(MOCK_LATENCY));
  }

  // ============================ STAFF ========================================
  getStaff(): Observable<Staff[]> {
    return of(this.staff.map((s) => ({ ...s }))).pipe(delay(MOCK_LATENCY));
  }

  // =========================== BUSINESS ======================================
  getBusiness(): Observable<Business> {
    return of(structuredClone(this.business)).pipe(delay(MOCK_LATENCY));
  }

  updateBusiness(business: Business): Observable<Business> {
    this.business = structuredClone(business);
    return of(structuredClone(this.business)).pipe(delay(MOCK_LATENCY));
  }

  // ====================== Internal helpers ===================================
  private buildAppointment(
    id: string,
    payload: NewAppointment,
    reminderSent: boolean,
  ): Appointment {
    const service = this.services.find((s) => s.id === payload.serviceId);
    const staff = this.staff.find((s) => s.id === payload.staffId);
    return {
      id,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      serviceId: payload.serviceId,
      serviceName: service?.name ?? 'خدمة',
      staffId: payload.staffId,
      staffName: staff?.name ?? 'موظف',
      start: payload.start,
      durationMinutes: service?.durationMinutes ?? 30,
      price: service?.price ?? 0,
      status: payload.status,
      reminderSent,
      notes: payload.notes,
    };
  }

  private seedAppointments(): Appointment[] {
    const make = (
      id: string,
      customer: string,
      phone: string,
      svIndex: number,
      stIndex: number,
      dayOffset: number,
      hour: number,
      minute: number,
      status: Appointment['status'],
      reminderSent = false,
    ): Appointment => {
      const sv = this.services[svIndex];
      const st = this.staff[stIndex];
      return {
        id,
        customerName: customer,
        customerPhone: phone,
        serviceId: sv.id,
        serviceName: sv.name,
        staffId: st.id,
        staffName: st.name,
        start: this.iso(dayOffset, hour, minute),
        durationMinutes: sv.durationMinutes,
        price: sv.price,
        status,
        reminderSent,
      };
    };

    return [
      make('a1', 'ياسمين محمود', '01012345678', 2, 2, 0, 11, 0, 'confirmed', true),
      make('a2', 'هبة علي', '01098765432', 1, 1, 0, 12, 30, 'confirmed', true),
      make('a3', 'محمد رضا', '01122334455', 3, 0, 0, 14, 0, 'pending'),
      make('a4', 'نورهان فتحي', '01233445566', 4, 1, 0, 16, 0, 'confirmed', false),
      make('a5', 'كريم وليد', '01055667788', 0, 0, 0, 18, 30, 'pending'),
      make('a6', 'سلمى أشرف', '01166778899', 5, 1, 1, 13, 0, 'confirmed'),
      make('a7', 'أحمد طارق', '01277889900', 0, 0, 1, 15, 0, 'confirmed'),
      make('a8', 'دينا حسن', '01099001122', 2, 2, 2, 11, 30, 'pending'),
      make('a9', 'ياسمين محمود', '01012345678', 1, 2, -1, 12, 0, 'completed', true),
      make('a10', 'محمد رضا', '01122334455', 3, 0, -1, 17, 0, 'completed', true),
      make('a11', 'هبة علي', '01098765432', 4, 1, -2, 14, 0, 'completed', true),
      make('a12', 'كريم وليد', '01055667788', 0, 0, -2, 19, 0, 'cancelled'),
    ];
  }

  /** Build an ISO datetime string offset from today by `dayOffset` days. */
  private iso(dayOffset: number, hour: number, minute: number): string {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  private dayKey(d: Date): string {
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  private id(prefix: string): string {
    return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  }

  private fakeToken(): string {
    return `miaad.${btoa(Date.now().toString())}.demo`;
  }
}
