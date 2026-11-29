import { LS_DATA_KEY } from '../constants/brand';
import { startOfSaturdayWeek, toDateKey } from './date';

export function getEnv(key) {
  try {
    if (typeof import.meta !== 'undefined' && import.meta?.env?.[key]) {
      return String(import.meta.env[key]).trim();
    }
  } catch { /* ignore */ }
  try {
    if (typeof window !== 'undefined' && window.__ENV__?.[key]) {
      return String(window.__ENV__[key]).trim();
    }
  } catch { /* ignore */ }
  return '';
}

export function safeStorageGet(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

export function safeStorageSet(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

export function safeStorageRemove(key) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch { /* ignore */ }
}

export function createSeedData() {
  return {
    tasks: [
      {
        id: 'seed_morning',
        title: 'أذكار الصباح وتخطيط اليوم',
        subtitle: 'مراجعة أهم 3 أولويات',
        time: null,
        customTimeLabel: 'بعد الفجر',
        category: 'match',
        repeat: 'daily',
        days: [],
        date: null,
      },
      {
        id: 'seed_deep_work',
        title: 'جلسة عمل / مذاكرة مركزة',
        subtitle: 'بدون مشتتات — 90 دقيقة',
        time: '09:00',
        customTimeLabel: null,
        category: 'study',
        repeat: 'daily',
        days: [],
        date: null,
      },
      {
        id: 'seed_meeting',
        title: 'متابعة المهام والرسائل',
        subtitle: '',
        time: '13:00',
        customTimeLabel: null,
        category: 'sessions',
        repeat: 'days',
        days: [0, 1, 2, 3, 4],
        date: null,
      },
      {
        id: 'seed_workout',
        title: 'رياضة أو مشي',
        subtitle: '30 دقيقة',
        time: '17:30',
        customTimeLabel: null,
        category: 'match',
        repeat: 'days',
        days: [6, 1, 3],
        date: null,
      },
      {
        id: 'seed_learning',
        title: 'قراءة أو تطوير مهارة',
        subtitle: '',
        time: '20:00',
        customTimeLabel: null,
        category: 'news',
        repeat: 'daily',
        days: [],
        date: null,
      },
      {
        id: 'seed_flex',
        title: 'مهمة مرنة بدون وقت محدد',
        subtitle: 'يمكنك تعديلها أو حذفها في أي وقت',
        time: null,
        customTimeLabel: 'اختياري',
        category: 'publish',
        repeat: 'daily',
        days: [],
        date: null,
      },
    ],
    done: {},
    banners: {},
    weeklyNotes: [
      'اضغط على أي مهمة لتعديلها أو حذفها، أو أضف مهامك الخاصة من زر «مهمة جديدة».',
    ],
    settings: { city: 'Cairo' },
  };
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tasks)) {
    return createSeedData();
  }
  return {
    tasks: raw.tasks,
    done: raw.done || raw.completions || {},
    banners: raw.banners || raw.featuredBanners || {},
    weeklyNotes: Array.isArray(raw.weeklyNotes) ? raw.weeklyNotes : [],
    settings: raw.settings || { city: 'Cairo' },
  };
}

export function loadLocalData() {
  try {
    const raw = safeStorageGet(LS_DATA_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch { /* fallback */ }
  const seed = createSeedData();
  safeStorageSet(LS_DATA_KEY, JSON.stringify(seed));
  return seed;
}