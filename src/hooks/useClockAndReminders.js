import { useState, useEffect, useRef } from 'react';
import { fmtTime12, getNowMinutes, taskAppliesToDate, timeToMinutes, toDateKey } from '../utils/date';

export async function showAppNotification(title, options = {}) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
    return false;
  }

  const payload = {
    dir: 'rtl',
    lang: 'ar',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: { url: '/' },
    ...options,
  };

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, payload);
        return true;
      }
    } catch {
      // Fall back to direct Notification constructor below
    }
  }

  try {
    new Notification(title, payload);
    return true;
  } catch {
    return false;
  }
}

export function useClockAndReminders(tasks, doneMap) {
  const [clockText, setClockText] = useState(() => {
    const n = new Date();
    return fmtTime12(`${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`);
  });
  const firedRef = useRef({});

  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setClockText(fmtTime12(`${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const check = () => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const now = new Date();
      const tk = toDateKey(now);
      if (firedRef.current._day !== tk) firedRef.current = { _day: tk };
      const nm = getNowMinutes();
      const doneIds = doneMap[tk] || [];

      tasks.forEach((task) => {
        if (!taskAppliesToDate(task, now) || !task.time) return;
        const tm = timeToMinutes(task.time);
        if (tm === null) return;
        if (nm >= tm && nm < tm + 2 && !firedRef.current[task.id] && !doneIds.includes(task.id)) {
          firedRef.current[task.id] = true;
          showAppNotification(task.title, {
            body: `موعد المهمة الآن — ${fmtTime12(task.time)}`,
            tag: `jadwali-${tk}-${task.id}`,
          });
        }
      });
    };

    check();
    const id = setInterval(check, 20000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [tasks, doneMap]);

  return clockText;
}
