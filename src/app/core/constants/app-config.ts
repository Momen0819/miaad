import { SubscriptionPlan } from '../models';

// Central brand + product configuration. Keeping these out of templates makes
// the product easy to rebrand or localize later.
export const BRAND = {
  nameAr: 'ميعاد',
  nameEn: 'Miaad',
  tagline: 'حجوزات أبسط، عملاء أوفى',
  description:
    'نظام عربي بالكامل لإدارة حجوزات المواعيد وتذكير العملاء تلقائيًا عبر واتساب — مصمم للصالونات والعيادات ومراكز الخدمات في ليبيا.',
  email: 'hello@miaad.app',
  phone: '01000000000',
  currency: 'د.ل',
  colors: {
    brand: '#0D9488',
    accent: '#F59E0B',
    ink: '#0F172A',
  },
} as const;

// Subscription tiers, priced in LYD to avoid the FX premium of USD-billed tools.
export const PRICING_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'المجانية',
    pricePerMonth: 0,
    tagline: 'لتجربة النظام والبدء',
    features: [
      'حتى ٣٠ حجزًا شهريًا',
      'موظف واحد',
      'صفحة حجز إلكترونية',
      'دعم عبر البريد',
    ],
    highlighted: false,
  },
  {
    id: 'basic',
    name: 'الأساسية',
    pricePerMonth: 299,
    tagline: 'للأنشطة الصغيرة النشطة',
    features: [
      'حجوزات غير محدودة',
      'حتى ٣ موظفين',
      'تذكير العملاء عبر واتساب',
      'تقارير وإحصائيات',
      'دعم ذو أولوية',
    ],
    highlighted: true,
  },
  {
    id: 'pro',
    name: 'الاحترافية',
    pricePerMonth: 599,
    tagline: 'للمراكز والفروع المتعددة',
    features: [
      'كل مزايا الباقة الأساسية',
      'موظفون غير محدودين',
      'إدارة أكثر من فرع',
      'تقارير متقدمة وتصدير',
      'مدير حساب مخصص',
    ],
    highlighted: false,
  },
];

// Simulated network latency for the mock API, in milliseconds.
export const MOCK_LATENCY = 700;

// localStorage keys.
export const STORAGE_KEYS = {
  token: 'miaad_token',
  user: 'miaad_user',
} as const;
