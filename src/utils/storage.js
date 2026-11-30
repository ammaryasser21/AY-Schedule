import { CATEGORIES, LS_DATA_KEY } from '../constants/brand';
import { makeId } from './date';

const VALID_REPEATS = new Set(['daily', 'days', 'once']);
const VALID_CATEGORIES = new Set(Object.keys(CATEGORIES));
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeTasks(input) {
  if (!Array.isArray(input)) return [];

  const result = [];
  for (const item of input) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;

    const id =
      typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 64) : makeId();
    const title =
      typeof item.title === 'string' ? item.title.trim().slice(0, 80) : '';
    const rawDetails =
      typeof item.subtitle === 'string'
        ? item.subtitle
        : typeof item.details === 'string'
        ? item.details
        : '';
    const subtitle = rawDetails.trim().slice(0, 200);
    const time =
      typeof item.time === 'string' && TIME_RE.test(item.time.trim())
        ? item.time.trim()
        : null;
    const customTimeLabel =
      !time && typeof item.customTimeLabel === 'string' && item.customTimeLabel.trim()
        ? item.customTimeLabel.trim().slice(0, 40)
        : null;
    const repeat = VALID_REPEATS.has(item.repeat) ? item.repeat : 'daily';
    const days =
      repeat === 'days' && Array.isArray(item.days)
        ? Array.from(
            new Set(
              item.days
                .map((d) => Number(d))
                .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
            )
          )
        : [];
    const date =
      repeat === 'once' && typeof item.date === 'string' && DATE_RE.test(item.date.trim())
        ? item.date.trim()
        : null;
    const category = VALID_CATEGORIES.has(item.category) ? item.category : 'study';
    const done = Boolean(item.done);

    result.push({
      id,
      title: title || 'مهمة بدون عنوان',
      subtitle,
      time,
      customTimeLabel,
      category,
      repeat,
      days,
      date,
      done,
    });
  }
  return result;
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createSeedData();
  }
  const tasks = Array.isArray(raw.tasks) ? sanitizeTasks(raw.tasks) : createSeedData().tasks;
  const doneRaw = raw.done || raw.completions;
  const done = doneRaw && typeof doneRaw === 'object' && !Array.isArray(doneRaw) ? doneRaw : {};
  const bannersRaw = raw.banners || raw.featuredBanners;
  const banners =
    bannersRaw && typeof bannersRaw === 'object' && !Array.isArray(bannersRaw) ? bannersRaw : {};
  const weeklyNotes = Array.isArray(raw.weeklyNotes)
    ? raw.weeklyNotes.filter((n) => typeof n === 'string' && n.trim()).map((n) => n.trim())
    : [];
  const settings =
    raw.settings && typeof raw.settings === 'object' && !Array.isArray(raw.settings)
      ? raw.settings
      : { city: 'Cairo' };

  return { tasks, done, banners, weeklyNotes, settings };
}

export function loadLocalData() {
  try {
    const raw = safeStorageGet(LS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    }
  } catch {
    // Corrupted JSON falls back to seed data
  }
  const seed = createSeedData();
  safeStorageSet(LS_DATA_KEY, JSON.stringify(seed));
  return seed;
}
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

