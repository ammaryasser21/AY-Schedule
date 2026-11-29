export const BRAND = {
  bg: '#0A0A09',
  surface: '#10100E',
  surfaceElevated: '#141412',
  ink: '#F4F3EF',
  orange: '#FF4F00',
  orangeHover: '#FF5A1F',
  line: '#262623',
  gridLine: 'rgba(38, 38, 35, 0.35)',
  muted: '#8E8D86',
  bannerBg: '#141911',
  bannerBorder: '#3A4A2E',
  bannerAccent: '#9DCB78',
};

export const CATEGORIES = {
  study: { id: 'study', label: 'عمل / مذاكرة', color: '#FF4F00' },
  sessions: { id: 'sessions', label: 'اجتماعات', color: '#6DCAC3' },
  publish: { id: 'publish', label: 'مشاريع', color: '#D6ACFF' },
  series: { id: 'series', label: 'ترفيه', color: '#79AFFF' },
  match: { id: 'match', label: 'صحة / عادة', color: '#9DCB78' },
  news: { id: 'news', label: 'قراءة / تعلّم', color: '#A5AAA4' },
  anime: { id: 'anime', label: 'شخصي', color: '#D4A359' },
};



export const CATEGORY_KEYS = ['news', 'study', 'publish', 'sessions', 'anime', 'series', 'match'];

export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const CHIP_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
export const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
export const TIME_LABEL_PRESETS = ['بعد الفجر', 'بعد العصر', 'بعد المغرب', 'اختياري'];

export const LS_DATA_KEY = 'ay-schedule-data-v3';
export const LS_SB_SESSION_KEY = 'ay-supabase-session-v2';
export const LS_PRAYER_PREFIX = 'ay-prayer-cairo-';

export const FALLBACK_PRAYERS = [
  ['الفجر', '4:59 AM'],
  ['الشروق', '6:31 AM'],
  ['الظهر', '11:43 AM'],
  ['العصر', '2:36 PM'],
  ['المغرب', '4:55 PM'],
  ['العشاء', '6:17 PM'],
];