// Marketing content for the landing page, kept as data so the template stays
// declarative and the copy stays in one place.

export interface Feature {
  icon: string; // SVG path data
  title: string;
  description: string;
}

export interface HowStep {
  number: string;
  title: string;
  description: string;
}

export interface Testimonial {
  name: string;
  business: string;
  quote: string;
  initials: string;
}

export const FEATURES: Feature[] = [
  {
    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    title: 'حجوزات منظّمة',
    description: 'سجّل كل مواعيد عملائك في تقويم واحد واضح، وداعًا للدفتر الورقي والمكالمات المتكررة.',
  },
  {
    icon: 'M3 5h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z',
    title: 'تذكير عبر واتساب',
    description: 'يرسل ميعاد تذكيرًا تلقائيًا لعميلك قبل الموعد، فتقل نسبة الغياب بشكل ملحوظ.',
  },
  {
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    title: 'تقارير وإحصائيات',
    description: 'تابع إيراداتك وعدد حجوزاتك ونسبة الغياب بنظرة واحدة لاتخاذ قرارات أفضل.',
  },
  {
    icon: 'M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1a4 4 0 10-4-4 4 4 0 004 4zm6-1a3 3 0 100-6 3 3 0 000 6z',
    title: 'سجل العملاء',
    description: 'احتفظ ببيانات عملائك وتاريخ زياراتهم لتقديم خدمة أكثر تخصيصًا وبناء ولائهم.',
  },
  {
    icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    title: 'إدارة الخدمات',
    description: 'أضف خدماتك ومدتها وأسعارها، ونظّمها بألوان مميزة يسهل التعرف عليها في التقويم.',
  },
  {
    icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
    title: 'يعمل على الموبايل',
    description: 'لوحة تحكم عربية متجاوبة بالكامل، أدِر نشاطك من هاتفك في أي وقت ومن أي مكان.',
  },
];

export const HOW_STEPS: HowStep[] = [
  {
    number: '١',
    title: 'أنشئ حسابك',
    description: 'سجّل اسم نشاطك وأضف خدماتك ومواعيد عملك في دقائق معدودة.',
  },
  {
    number: '٢',
    title: 'سجّل الحجوزات',
    description: 'أضف مواعيد عملائك يدويًا أو دع النظام يديرها مع كل حجز جديد.',
  },
  {
    number: '٣',
    title: 'دع ميعاد يذكّرهم',
    description: 'يُرسل النظام تذكيرات واتساب تلقائيًا، فيقل الغياب وتزيد إيراداتك.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'منى عبد الله',
    business: 'صالون لمسة جمال — القاهرة',
    quote: 'قلّت حالات عدم الحضور عندنا للنصف بعد ما بدأنا نبعت تذكير واتساب من ميعاد. وفّر علينا وقت ومجهود كبير.',
    initials: 'م ع',
  },
  {
    name: 'د. أحمد سمير',
    business: 'عيادة أسنان — الإسكندرية',
    quote: 'كنت بضيّع وقت كبير في تنظيم المواعيد على التليفون. دلوقتي كل حاجة منظّمة في مكان واحد وباللغة العربية.',
    initials: 'أ س',
  },
  {
    name: 'كريم فؤاد',
    business: 'باربر شوب — المنصورة',
    quote: 'أبسط نظام جربته. سهل إني أدخّل الحجوزات وأشوف يومي بسرعة من الموبايل وأنا في الكوافير.',
    initials: 'ك ف',
  },
];
