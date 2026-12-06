import { CHIP_DAYS } from '../constants/brand';

export function makeId() {
  return 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

export function toDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d, n) {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}

export function startOfSaturdayWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = (d.getDay() - 6 + 7) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

export function fmtTime12(time24) {
  if (!time24) return '';
  const [hh, mm] = String(time24).split(':');
  const hNum = parseInt(hh, 10);
  const mNum = parseInt(mm, 10);
  if (Number.isNaN(hNum) || Number.isNaN(mNum)) return time24;
  const ap = hNum >= 12 ? 'PM' : 'AM';
  const h12 = hNum % 12 || 12;
  return `${h12}:${String(mNum).padStart(2, '0')} ${ap}`;
}

export function timeToMinutes(time24) {
  if (!time24) return null;
  const [h, m] = time24.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function getNowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

export function hexToRgba(hex, alpha) {
  const c = (hex || '#FF4F00').replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function taskAppliesToDate(task, d) {
  if (!task || typeof task !== 'object') return false;
  if (task.repeat === 'daily') return true;
  if (task.repeat === 'days') return Array.isArray(task.days) && task.days.includes(d.getDay());
  if (task.repeat === 'once') return task.date === toDateKey(d);
  return false;
}

export function sortTasksForTimeline(tasks) {
  const weight = (lbl) => {
    if (!lbl) return 9999;
    if (lbl.includes('الفجر')) return 310;
    if (lbl.includes('الظهر')) return 720;
    if (lbl.includes('العصر')) return 900;
    if (lbl.includes('المغرب')) return 1050;
    if (lbl.includes('العشاء')) return 1140;
    if (lbl.includes('أي وقت') || lbl.includes('اختياري')) return 510;
    return 1500;
  };
  return [...tasks].sort((a, b) => {
    const aMin = a.time ? timeToMinutes(a.time) : weight(a.customTimeLabel);
    const bMin = b.time ? timeToMinutes(b.time) : weight(b.customTimeLabel);
    return aMin - bMin;
  });
}

export function repeatLabel(task) {
  if (task.repeat === 'daily') return 'كل يوم';
  if (task.repeat === 'once' && task.date) {
    const d = fromDateKey(task.date);
    return `${CHIP_DAYS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
  }
  if (task.repeat === 'days' && Array.isArray(task.days)) {
    const satOrder = [6, 0, 1, 2, 3, 4, 5];
    return [...task.days]
      .sort((a, b) => satOrder.indexOf(a) - satOrder.indexOf(b))
      .map((i) => CHIP_DAYS[i])
      .join(' · ');
  }
  return '';
}