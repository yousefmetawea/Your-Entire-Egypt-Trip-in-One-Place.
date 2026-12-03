import type { TransportOption } from '../../../types';

export const seedTransport: readonly TransportOption[] = [
  {
    id: 'transport_airport_transfer',
    name: { en: 'Cairo Airport Chauffeur Transfer', ar: 'توصيل بسائق من مطار القاهرة' },
    type: 'transfer',
    description: {
      en: 'Private one-way airport transfer between Cairo International Airport and your accommodation with meet-and-greet service.',
      ar: 'توصيل خاص في اتجاه واحد بين مطار القاهرة الدولي وإقامتك، مع استقبال السائق لك في صالة الوصول.',
    },
    estimatedPrice: {
      amount: 650,
      currency: 'EGP',
      isEstimated: true,
      priceUpdatedAt: '2026-11-23',
    },
    notes: {
      en: 'Managed transfer request. Flight tracking and greeting at arrivals hall included.',
      ar: 'طلب توصيل مُدار. يشمل متابعة الرحلة والاستقبال في صالة الوصول.',
    },
    isDemo: true,
    placeholders: [],
  },
  {
    id: 'transport_private_driver',
    name: { en: 'Greater Cairo Private Day Chauffeur', ar: 'سائق خاص ليوم كامل في القاهرة الكبرى' },
    type: 'private-car',
    description: {
      en: 'Dedicated air-conditioned vehicle and licensed professional driver for 8 hours within Greater Cairo and Giza.',
      ar: 'سيارة مكيفة مخصصة وسائق محترف مرخّص لمدة 8 ساعات داخل القاهرة الكبرى والجيزة.',
    },
    estimatedPrice: {
      amount: 2200,
      currency: 'EGP',
      isEstimated: true,
      priceUpdatedAt: '2026-11-23',
    },
    notes: {
      en: 'Covers fuel, parking, and driver waiting time.',
      ar: 'يشمل الوقود ومواقف السيارات ووقت انتظار السائق.',
    },
    isDemo: true,
    placeholders: [],
  },
  {
    id: 'transport_cultural_coach',
    name: { en: 'Heritage Cultural Coach Service', ar: 'خدمة الحافلة الثقافية للمعالم التراثية' },
    type: 'bus',
    description: {
      en: 'Comfortable scheduled shuttle service connecting Downtown Cairo, Giza Plateau, and the Grand Egyptian Museum.',
      ar: 'خدمة نقل مريحة بمواعيد ثابتة تربط وسط القاهرة وهضبة الجيزة والمتحف المصري الكبير.',
    },
    estimatedPrice: {
      amount: 350,
      currency: 'EGP',
      isEstimated: true,
      priceUpdatedAt: '2026-11-23',
    },
    notes: {
      en: 'Fixed daily departure timetable with reserved seating.',
      ar: 'مواعيد انطلاق يومية ثابتة مع مقاعد محجوزة.',
    },
    isDemo: true,
    placeholders: [],
  },
  {
    id: 'transport_metro_network',
    name: { en: 'Cairo Metro Transit Network', ar: 'شبكة مترو القاهرة' },
    type: 'metro',
    description: {
      en: 'Informational guide for Greater Cairo Metro Lines 1, 2, and 3 connecting key historical quarters and transport hubs.',
      ar: 'دليل لخطوط مترو القاهرة الكبرى 1 و2 و3 التي تربط أهم الأحياء التاريخية ومحطات النقل.',
    },
    estimatedPrice: null,
    notes: {
      en: 'Zoned fare stages between 8 and 20 EGP. Single-trip paper tokens or rechargeable smart cards purchased directly at stations.',
      ar: 'أسعار التذاكر حسب عدد المحطات، من 8 إلى 20 جنيهًا. تُشترى تذاكر الرحلة الواحدة أو البطاقات القابلة للشحن مباشرة من المحطات.',
    },
    isDemo: true,
    placeholders: ['estimatedPrice'],
  },
];
