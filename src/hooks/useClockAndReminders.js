import { useState, useEffect, useRef } from 'react';
import { fmtTime12, getNowMinutes, taskAppliesToDate, timeToMinutes, toDateKey } from '../utils/date';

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
          try {
            new Notification(task.title, {
              body: `موعد المهمة الآن — ${fmtTime12(task.time)}`,
              dir: 'rtl',
              lang: 'ar',
            });
          } catch { /* ignore */ }
        }
      });
    };
    const id = setInterval(check, 20000);
    return () => clearInterval(id);
  }, [tasks, doneMap]);

  return clockText;
}