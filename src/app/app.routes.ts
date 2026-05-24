import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

// Application route map. Public marketing/auth pages live at the root, while the
// authenticated product lives under /app behind the dashboard shell + auth guard.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing),
    title: 'ميعاد | حجوزات أبسط لنشاطك',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login').then((m) => m.Login),
    title: 'تسجيل الدخول | ميعاد',
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register').then((m) => m.Register),
    title: 'إنشاء حساب | ميعاد',
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'لوحة التحكم | ميعاد',
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./pages/appointments/appointments').then((m) => m.Appointments),
        title: 'المواعيد | ميعاد',
      },
      {
        path: 'calendar',
        loadComponent: () => import('./pages/calendar/calendar').then((m) => m.CalendarPage),
        title: 'الأجندة | ميعاد',
      },
      {
        path: 'services',
        loadComponent: () => import('./pages/services/services-page').then((m) => m.ServicesPage),
        title: 'الخدمات | ميعاد',
      },
      {
        path: 'customers',
        loadComponent: () => import('./pages/customers/customers').then((m) => m.Customers),
        title: 'العملاء | ميعاد',
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
        title: 'الإعدادات | ميعاد',
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
    title: 'الصفحة غير موجودة | ميعاد',
  },
];
