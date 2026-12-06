import { FALLBACK_PRAYERS, LS_PRAYER_PREFIX } from '../constants/brand';
import { fmtTime12, toDateKey } from '../utils/date';
import { safeStorageGet, safeStorageSet } from '../utils/storage';

const LS_LOC_KEY = 'ay-user-location-v1';

export const CAIRO_FALLBACK_LOCATION = {
  lat: 30.0444,
  lng: 31.2357,
  label: 'القاهرة',
  isFallback: true,
};

/**
 * يقرأ اسم المنطقة الزمنية كـ Label للموقع بعد منح الإذن (مثل Cairo أو Riyadh)
 */
export function getLocalZoneLabel() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
    const city = tz.split('/').pop().replace(/_/g, ' ');
    if (!city || city.toLowerCase() === 'cairo') return 'القاهرة';
    return city;
  } catch {
    return 'القاهرة';
  }
}

/**
 * يحصل على موقع المستخدم (محفوظ مسبقًا أو عبر Geolocation)، وعند الرفض أو التعذر يعتمد القاهرة دائمًا
 */
export function resolveUserLocation() {
  return new Promise((resolve) => {
    try {
      const cached = safeStorageGet(LS_LOC_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.lat && parsed?.lng) {
          if (parsed.isFallback) return resolve(CAIRO_FALLBACK_LOCATION);
          const normalizedLabel =
            !parsed.label || String(parsed.label).toLowerCase() === 'cairo'
              ? 'القاهرة'
              : parsed.label;
          return resolve({ ...parsed, label: normalizedLabel });
        }
      }
    } catch { /* ignore */ }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return resolve(CAIRO_FALLBACK_LOCATION);
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: Number(pos.coords.latitude.toFixed(3)),
          lng: Number(pos.coords.longitude.toFixed(3)),
          label: getLocalZoneLabel(),
          isFallback: false,
        };
        safeStorageSet(LS_LOC_KEY, JSON.stringify(loc));
        resolve(loc);
      },
      () => {
        // المستخدم رفض الإذن أو تعذر التحديد → القاهرة دائمًا
        resolve(CAIRO_FALLBACK_LOCATION);
      },
      { timeout: 5000, maximumAge: 1000 * 60 * 60 * 24 }
    );
  });
}

export async function fetchPrayerTimesForLocation(d, loc) {
  const location = loc || (await resolveUserLocation());
  const key = `${LS_PRAYER_PREFIX}${toDateKey(d)}_${location.lat}_${location.lng}`;

  try {
    const cached = safeStorageGet(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length === 6) {
        return { times: parsed, isFallback: Boolean(location.isFallback) };
      }
    }
  } catch { /* ignore */ }

  try {
    const dd = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${dd}?latitude=${location.lat}&longitude=${location.lng}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) throw new Error('Network error');

    const json = await res.json();
    const t = json?.data?.timings;
    if (!t) throw new Error('Invalid timings');

    const out = [
      ['الفجر', fmtTime12(String(t.Fajr).slice(0, 5))],
      ['الشروق', fmtTime12(String(t.Sunrise).slice(0, 5))],
      ['الظهر', fmtTime12(String(t.Dhuhr).slice(0, 5))],
      ['العصر', fmtTime12(String(t.Asr).slice(0, 5))],
      ['المغرب', fmtTime12(String(t.Maghrib).slice(0, 5))],
      ['العشاء', fmtTime12(String(t.Isha).slice(0, 5))],
    ];
    safeStorageSet(key, JSON.stringify(out));
    return { times: out, isFallback: Boolean(location.isFallback) };
  } catch {
    return { times: FALLBACK_PRAYERS, isFallback: true };
  }
}
