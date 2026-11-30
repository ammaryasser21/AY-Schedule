import {
  BRAND_ASSETS,
  CATEGORIES,
  CATEGORIES_LIGHT,
  CATEGORY_KEYS,
  CHIP_DAYS,
  DAY_NAMES,
  MONTHS_AR,
} from '../constants/brand';
import {
  addDays,
  fmtTime12,
  hexToRgba,
  sortTasksForTimeline,
  startOfSaturdayWeek,
  taskAppliesToDate,
  timeToMinutes,
  toDateKey,
} from './date';

const PW = 1080;
const PH = 1350;
const PM = 54;
const PT = 48;

const EXPORT_THEMES = {
  dark: {
    bg: '#0A0A09',
    grid: '#151513',
    surface: '#0F100E',
    headerBg: '#141412',
    ink: '#F4F3EF',
    inkSoft: '#C9CDC2',
    muted: '#8E8D86',
    headerMuted: '#AAAAAA',
    rangeMuted: '#B9B9B0',
    line: '#262623',
    gridBorder: '#2B2D26',
    orange: '#FF4F00',
    orangeText: '#0A0A09',
    bannerAccent: '#9DCB78',
    bannerSub: '#A4AC9E',
    cellSub: '#B8BCB2',
    cellFillAlpha: 0.15,
    logoSrc: BRAND_ASSETS.iconDarkBg,
  },
  light: {
    bg: '#F4F3EF',
    grid: '#E6E5DF',
    surface: '#EAE9E3',
    headerBg: '#E4E3DC',
    ink: '#0A0A09',
    inkSoft: '#2B2B28',
    muted: '#5C5B55',
    headerMuted: '#5C5B55',
    rangeMuted: '#4A4944',
    line: '#D4D3CC',
    gridBorder: '#C8C7BF',
    orange: '#FF4F00',
    orangeText: '#F4F3EF',
    bannerAccent: '#3B6E1C',
    bannerSub: '#3F423C',
    cellSub: '#3A3A36',
    cellFillAlpha: 0.12,
    logoSrc: BRAND_ASSETS.iconDarkBg,
  },
};

const logoImageCache = {};
function loadLogoImage(src) {
  if (logoImageCache[src]) return Promise.resolve(logoImageCache[src]);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      logoImageCache[src] = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawAYMiniLogo(ctx, x, y, size) {
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#0A0A09';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#262623';
  ctx.lineWidth = Math.max(1, 2 * s);
  ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(13 * s, 18 * s, 32 * s, 8.5 * s);
  ctx.fillRect(13 * s, 30 * s, 8.5 * s, 52 * s);
  ctx.fillRect(36.5 * s, 30 * s, 8.5 * s, 52 * s);
  ctx.fillStyle = '#FF4F00';
  ctx.fillRect(24.5 * s, 49 * s, 9 * s, 10 * s);
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(55 * s, 18 * s, 8.5 * s, 27 * s);
  ctx.fillRect(78.5 * s, 18 * s, 8.5 * s, 27 * s);
  ctx.fillRect(55 * s, 49 * s, 32 * s, 9 * s);
  ctx.fillRect(66.75 * s, 62 * s, 8.5 * s, 20 * s);
  ctx.restore();
}

function getCatColor(categoryId, theme) {
  if (theme === 'light') return CATEGORIES_LIGHT[categoryId] || CATEGORIES_LIGHT.study;
  return (CATEGORIES[categoryId] || CATEGORIES.study).color;
}

function drawText(ctx, text, x, y, font, color, align = 'right', dir = 'rtl', baseline = 'alphabetic') {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.direction = dir;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function truncateLine(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) {
    s = s.slice(0, -1);
  }
  return s + '…';
}

function wrapText(ctx, text, maxW, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) {
      current = test;
    } else if (!current) {
      lines.push(truncateLine(ctx, w, maxW));
      current = '';
      if (lines.length === maxLines) return lines;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        lines.push(truncateLine(ctx, words.slice(i).join(' '), maxW));
        return lines;
      }
      current = w;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(truncateLine(ctx, current, maxW));
  }
  return lines;
}

function paintBlueprintBg(ctx, T) {
  ctx.fillStyle = T.bg;
  ctx.fillRect(0, 0, PW, PH);
  ctx.strokeStyle = T.grid;
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= PW; gx += 44) {
    ctx.beginPath();
    ctx.moveTo(gx + 0.5, 0);
    ctx.lineTo(gx + 0.5, PH);
    ctx.stroke();
  }
  for (let gy = 0; gy <= PH; gy += 44) {
    ctx.beginPath();
    ctx.moveTo(0, gy + 0.5);
    ctx.lineTo(PW, gy + 0.5);
    ctx.stroke();
  }
}

function drawFooter(ctx, T, rightText, leftText, leftDir = 'rtl') {
  const fy = PH - 34;
  drawText(ctx, rightText, PW - PM, fy, '400 20px Cairo, sans-serif', T.muted, 'right', 'rtl', 'middle');
  drawText(ctx, leftText, PM, fy, '400 20px "JetBrains Mono", Cairo, sans-serif', T.muted, 'left', leftDir, 'middle');

  // Centered "[AYLogo] By Ammar Yasser" signature
  ctx.save();
  const logoSize = 22;
  const gap = 8;
  ctx.font = '400 17px "JetBrains Mono", monospace';
  const byW = ctx.measureText('By ').width;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  const nameW = ctx.measureText('Ammar Yasser').width;
  const totalW = logoSize + gap + byW + nameW;
  const startX = PW / 2 - totalW / 2;

  drawAYMiniLogo(ctx, startX, fy - logoSize / 2, logoSize);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';
  ctx.font = '400 17px "JetBrains Mono", monospace';
  ctx.fillStyle = T.muted;
  ctx.fillText('By ', startX + logoSize + gap, fy + 1);
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillStyle = T.orange;
  ctx.fillText('Ammar Yasser', startX + logoSize + gap + byW, fy + 1);
  ctx.restore();
}

export async function renderDailyCanvas({
  date,
  tasks,
  banner,
  prayerTimes,
  options = { showPrayer: true, showBanner: true },
  mode = 'daily',
  pageNum = 1,
  theme = 'dark',
}) {
  if (document.fonts?.ready) await document.fonts.ready;

  const T = EXPORT_THEMES[theme] || EXPORT_THEMES.dark;
  const logoImg = await loadLogoImage(T.logoSrc);

  const cv = document.createElement('canvas');
  cv.width = PW;
  cv.height = PH;
  const ctx = cv.getContext('2d');
  paintBlueprintBg(ctx, T);

  if (logoImg) ctx.drawImage(logoImg, PM, PT, 92, 92);
  drawText(
    ctx,
    `خطة الأسبوع · ${MONTHS_AR[date.getMonth()]} ${date.getFullYear()}`,
    PW - PM,
    PT + 56,
    '400 24px Cairo, sans-serif',
    T.headerMuted,
    'right',
    'rtl'
  );

  const satStart = startOfSaturdayWeek(date);
  const navY = PT + 92 + 28;
  const chipH = 46;
  const gap = 10;
  const chipW = (PW - 2 * PM - 6 * gap) / 7;
  const selKey = toDateKey(date);

  for (let i = 0; i < 7; i++) {
    const dd = addDays(satStart, i);
    const rEdge = PW - PM - i * (chipW + gap);
    const cx = rEdge - chipW / 2;
    const label = `${CHIP_DAYS[dd.getDay()]} ${dd.getDate()}`;
    if (toDateKey(dd) === selKey) {
      ctx.fillStyle = T.orange;
      ctx.fillRect(rEdge - chipW, navY, chipW, chipH);
      drawText(ctx, label, cx, navY + chipH / 2, '900 19px Cairo, sans-serif', T.orangeText, 'center', 'rtl', 'middle');
    } else {
      drawText(ctx, label, cx, navY + chipH / 2, '400 19px Cairo, sans-serif', T.muted, 'center', 'rtl', 'middle');
    }
  }

  const divY = navY + chipH + 20;
  ctx.strokeStyle = T.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PM, divY + 0.5);
  ctx.lineTo(PW - PM, divY + 0.5);
  ctx.stroke();

  const heroTop = divY + 18;
  const dayNum = String(date.getDate());
  ctx.font = '700 88px "Space Grotesk", Cairo, sans-serif';
  const numW = ctx.measureText(dayNum).width;
  drawText(ctx, dayNum, PW - PM, heroTop + 84, '700 88px "Space Grotesk", Cairo, sans-serif', T.orange, 'right', 'ltr');

  const bx = PW - PM - numW - 24;
  drawText(ctx, DAY_NAMES[date.getDay()], bx, heroTop + 54, '900 42px Cairo, sans-serif', T.ink, 'right', 'rtl');
  drawText(
    ctx,
    `${MONTHS_AR[date.getMonth()]} ${date.getFullYear()} · بتوقيتك المحلي`,
    bx,
    heroTop + 90,
    '400 23px Cairo, sans-serif',
    T.muted,
    'right',
    'rtl'
  );

  let y = heroTop + 112;

  if (options.showPrayer && prayerTimes?.length) {
    const h = 54;
    ctx.fillStyle = T.surface;
    ctx.fillRect(PM, y, PW - 2 * PM, h);
    ctx.strokeStyle = T.line;
    ctx.strokeRect(PM + 0.5, y + 0.5, PW - 2 * PM - 1, h - 1);

    const midY = y + h / 2;
    drawText(ctx, 'الصلاة', PW - PM - 20, midY, '900 20px Cairo, sans-serif', T.orange, 'right', 'rtl', 'middle');
    ctx.font = '900 20px Cairo, sans-serif';
    const lw = ctx.measureText('الصلاة').width;
    const x2 = PW - PM - 20 - lw - 32;
    const x1 = PM + 20;
    const innerGap = 8;

    const groups = prayerTimes.map(([name, time]) => {
      ctx.font = '400 18px Cairo, sans-serif';
      const nw = ctx.measureText(name).width;
      ctx.font = '700 16px "JetBrains Mono", monospace';
      const tw = ctx.measureText(time).width;
      return { name, time, nw, tw, total: nw + innerGap + tw };
    });
    const sum = groups.reduce((acc, g) => acc + g.total, 0);
    const space = Math.max(10, (x2 - x1 - sum) / Math.max(1, groups.length - 1));
    let xr = x2;
    groups.forEach((g) => {
      drawText(ctx, g.name, xr, midY, '400 18px Cairo, sans-serif', T.inkSoft, 'right', 'rtl', 'middle');
      drawText(ctx, g.time, xr - g.nw - innerGap, midY, '700 16px "JetBrains Mono", monospace', T.ink, 'right', 'ltr', 'middle');
      xr -= g.total + space;
    });
    y += h + 16;
  }

  if (options.showBanner && banner?.title) {
    const bh = 98;
    const bColor = theme === 'light' ? T.bannerAccent : banner.color || T.bannerAccent;
    ctx.fillStyle = hexToRgba(bColor, 0.1);
    ctx.fillRect(PM, y, PW - 2 * PM, bh);
    ctx.strokeStyle = hexToRgba(bColor, 0.45);
    ctx.strokeRect(PM + 0.5, y + 0.5, PW - 2 * PM - 1, bh - 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(PM + 16, y, PW - 2 * PM - 32, bh);
    ctx.clip();

    const titleMaxW = PW - 2 * PM - 230;
    ctx.font = '900 28px Cairo, sans-serif';
    drawText(
      ctx,
      truncateLine(ctx, banner.title, titleMaxW),
      PW - PM - 24,
      y + (banner.subtitle ? 36 : 49),
      '900 28px Cairo, sans-serif',
      T.ink,
      'right',
      'rtl',
      'middle'
    );
    if (banner.subtitle) {
      ctx.font = '400 20px Cairo, sans-serif';
      drawText(
        ctx,
        truncateLine(ctx, banner.subtitle, titleMaxW),
        PW - PM - 24,
        y + 70,
        '400 20px Cairo, sans-serif',
        T.bannerSub,
        'right',
        'rtl',
        'middle'
      );
    }
    if (banner.time) {
      drawText(ctx, fmtTime12(banner.time), PM + 24, y + bh / 2, '700 26px "JetBrains Mono", monospace', bColor, 'left', 'ltr', 'middle');
    }
    ctx.restore();
    y += bh + 18;
  } else {
    y += 10;
  }

  const yMax = PH - 90;
  const clockColW = 160;
  const gapToSpine = 44;
  const xLine = PW - PM - clockColW - gapToSpine;
  const maxTitleW = xLine - PM - 32;
  const sorted = sortTasksForTimeline(tasks);

  if (sorted.length === 0) {
    drawText(ctx, 'لا توجد مهام مجدولة لهذا اليوم', PW / 2, y + 110, '600 24px Cairo, sans-serif', T.muted, 'center', 'rtl', 'middle');
  } else {
    const n = sorted.length;
    const rowH = Math.min(114, Math.max(68, Math.floor((yMax - y) / n)));
    let cy = y;

    sorted.forEach((task, idx) => {
      const color = getCatColor(task.category, theme);
      const nodeY = cy + 28;

      ctx.fillStyle = color;
      const segTop = idx === 0 ? nodeY : cy;
      const segBottom = idx === n - 1 ? nodeY : cy + rowH;
      if (segBottom > segTop) ctx.fillRect(xLine - 1.5, segTop, 3, segBottom - segTop);

      ctx.fillStyle = T.bg;
      ctx.fillRect(xLine - 11, nodeY - 11, 22, 22);
      ctx.fillStyle = color;
      ctx.fillRect(xLine - 6, nodeY - 6, 12, 12);

      if (task.time) {
        drawText(ctx, fmtTime12(task.time), PW - PM, nodeY, '700 22px "JetBrains Mono", monospace', T.ink, 'right', 'ltr', 'middle');
      } else if (task.customTimeLabel) {
        drawText(ctx, task.customTimeLabel, PW - PM, nodeY, '700 21px Cairo, sans-serif', T.ink, 'right', 'rtl', 'middle');
      } else {
        drawText(ctx, 'اختياري', PW - PM, nodeY, '400 20px Cairo, sans-serif', T.muted, 'right', 'rtl', 'middle');
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(PM, cy, maxTitleW + 12, rowH);
      ctx.clip();

      ctx.font = '700 24px Cairo, sans-serif';
      drawText(ctx, truncateLine(ctx, task.title, maxTitleW), xLine - 28, nodeY, '700 24px Cairo, sans-serif', T.ink, 'right', 'rtl', 'middle');

      if (task.subtitle && rowH >= 70) {
        ctx.font = '400 17px Cairo, sans-serif';
        drawText(ctx, truncateLine(ctx, task.subtitle, maxTitleW), xLine - 28, nodeY + 28, '400 17px Cairo, sans-serif', T.muted, 'right', 'rtl', 'middle');
      }
      ctx.restore();

      cy += rowH;
    });
  }

  const footerRight = mode === 'week' ? 'خطة الأسبوع · بتوقيتك المحلي' : 'خطة اليوم · بتوقيتك المحلي';
  const footerLeft =
    mode === 'week'
      ? `${pageNum} / 8`
      : `${DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTHS_AR[date.getMonth()]}`;
  drawFooter(ctx, T, footerRight, footerLeft, mode === 'week' ? 'ltr' : 'rtl');

  return cv;
}

export async function renderWeeklyMatrixCanvas({
  anchorDate,
  tasks,
  banners = {},
  weeklyNotes = [],
  options = { showNotes: true },
  theme = 'dark',
}) {
  if (document.fonts?.ready) await document.fonts.ready;

  const T = EXPORT_THEMES[theme] || EXPORT_THEMES.dark;
  const logoImg = await loadLogoImage(T.logoSrc);

  const cv = document.createElement('canvas');
  cv.width = PW;
  cv.height = PH;
  const ctx = cv.getContext('2d');
  paintBlueprintBg(ctx, T);

  if (logoImg) ctx.drawImage(logoImg, PM, PT, 92, 92);

  const satStart = startOfSaturdayWeek(anchorDate);
  const friEnd = addDays(satStart, 6);
  const daysArr = Array.from({ length: 7 }, (_, i) => addDays(satStart, i));

  const monthHeader =
    satStart.getMonth() === friEnd.getMonth()
      ? `${MONTHS_AR[satStart.getMonth()]} ${satStart.getFullYear()}`
      : `${MONTHS_AR[satStart.getMonth()]} – ${MONTHS_AR[friEnd.getMonth()]} ${friEnd.getFullYear()}`;

  drawText(ctx, `خطة الأسبوع · ${monthHeader}`, PW - PM, PT + 56, '400 24px Cairo, sans-serif', T.headerMuted, 'right', 'rtl');

  let y = PT + 92 + 52;
  drawText(ctx, 'جدول الأسبوع', PW - PM, y, '900 54px Cairo, sans-serif', T.orange, 'right', 'rtl');

  const rangeStr = `${satStart.getDate()}/${satStart.getMonth() + 1} – ${friEnd.getDate()}/${friEnd.getMonth() + 1}/${friEnd.getFullYear()}`;
  drawText(ctx, `نظرة سريعة · ${rangeStr}`, PW - PM, y + 36, '400 23px Cairo, sans-serif', T.rangeMuted, 'right', 'rtl');

  y += 78;
  ctx.font = '700 19px Cairo, sans-serif';
  const legendItems = CATEGORY_KEYS.map((cid) => {
    const cat = CATEGORIES[cid];
    const w = ctx.measureText(cat.label).width;
    return { color: getCatColor(cid, theme), label: cat.label, w, total: w + 18 };
  });
  const totalLegendW = legendItems.reduce((a, b) => a + b.total, 0) + (legendItems.length - 1) * 18;
  let lx = PW / 2 + totalLegendW / 2;

  legendItems.forEach((item) => {
    ctx.fillStyle = item.color;
    ctx.fillRect(lx - 10, y - 5, 10, 10);
    drawText(ctx, item.label, lx - 16, y, '700 19px Cairo, sans-serif', T.ink, 'right', 'rtl', 'middle');
    lx -= item.total + 18;
  });

  y += 28;

  const slotSet = new Set();
  let hasUntimed = false;
  daysArr.forEach((dd) => {
    const dk = toDateKey(dd);
    tasks.forEach((t) => {
      if (!taskAppliesToDate(t, dd)) return;
      if (t.time) slotSet.add(t.time);
      else hasUntimed = true;
    });
    if (banners[dk]?.time) slotSet.add(banners[dk].time);
  });

  const activeSlots = Array.from(slotSet).sort((a, b) => (timeToMinutes(a) || 0) - (timeToMinutes(b) || 0));
  if (hasUntimed) activeSlots.push('__UNTIMED__');
  const rows = activeSlots.length > 0 ? activeSlots : ['08:00', '18:00', '20:00'];

  const wrappedNotes = [];
  if (options.showNotes && weeklyNotes.length > 0) {
    ctx.font = '400 18px Cairo, sans-serif';
    weeklyNotes.slice(0, 4).forEach((note) => {
      wrapText(ctx, `· ${note}`, PW - 2 * PM, 2).forEach((l) => wrappedNotes.push(l));
    });
  }
  const notesHeight = wrappedNotes.length > 0 ? 28 + wrappedNotes.length * 26 : 16;

  const hourColW = 104;
  const gridW = PW - 2 * PM;
  const dayColW = (gridW - hourColW) / 7;
  const headH = 64;
  const availForGrid = PH - 74 - notesHeight - y;
  const rowH = Math.max(48, Math.min(72, Math.floor((availForGrid - headH) / rows.length)));
  const gridH = headH + rows.length * rowH;

  ctx.fillStyle = T.headerBg;
  ctx.fillRect(PM, y, gridW, headH);
  drawText(ctx, 'الساعة', PW - PM - hourColW / 2, y + headH / 2, '700 20px Cairo, sans-serif', T.ink, 'center', 'rtl', 'middle');

  daysArr.forEach((dd, i) => {
    const rEdge = PW - PM - hourColW - i * dayColW;
    const cx = rEdge - dayColW / 2;
    drawText(ctx, CHIP_DAYS[dd.getDay()], cx, y + 24, '700 20px Cairo, sans-serif', T.ink, 'center', 'rtl', 'middle');
    drawText(ctx, `${dd.getDate()} ${MONTHS_AR[dd.getMonth()]}`, cx, y + 48, '400 14px Cairo, sans-serif', T.muted, 'center', 'rtl', 'middle');
  });

  ctx.strokeStyle = T.gridBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(PM + 0.5, y + 0.5, gridW - 1, gridH - 1);

  rows.forEach((slot, rIdx) => {
    const ry = y + headH + rIdx * rowH;
    ctx.strokeStyle = T.line;
    ctx.beginPath();
    ctx.moveTo(PM, ry + 0.5);
    ctx.lineTo(PM + gridW, ry + 0.5);
    ctx.stroke();

    const lbl = slot === '__UNTIMED__' ? 'اختياري' : fmtTime12(slot);
    drawText(
      ctx,
      lbl,
      PW - PM - hourColW / 2,
      ry + rowH / 2,
      slot === '__UNTIMED__' ? '700 16px Cairo, sans-serif' : '700 15px "JetBrains Mono", monospace',
      T.inkSoft,
      'center',
      slot === '__UNTIMED__' ? 'rtl' : 'ltr',
      'middle'
    );
  });

  ctx.strokeStyle = T.line;
  for (let i = 0; i <= 7; i++) {
    const vx = PM + i * dayColW;
    ctx.beginPath();
    ctx.moveTo(vx + 0.5, y);
    ctx.lineTo(vx + 0.5, y + gridH);
    ctx.stroke();
  }

  daysArr.forEach((dd, colIdx) => {
    const dk = toDateKey(dd);
    const rEdge = PW - PM - hourColW - colIdx * dayColW;
    const lEdge = rEdge - dayColW;
    const banner = banners[dk];

    rows.forEach((slot, rowIdx) => {
      const cellItems = tasks
        .filter((t) => {
          if (!taskAppliesToDate(t, dd)) return false;
          return slot === '__UNTIMED__' ? !t.time : t.time === slot;
        })
        .map((t) => ({
          title: t.title.split('—')[0].split(':')[0].trim(),
          subtitle: t.subtitle || '',
          color: getCatColor(t.category, theme),
        }));

      if (slot !== '__UNTIMED__' && banner && banner.time === slot && banner.title) {
        cellItems.push({
          title: 'حدث مميز',
          subtitle: banner.title,
          color: theme === 'light' ? T.bannerAccent : banner.color || T.bannerAccent,
        });
      }

      if (!cellItems.length) return;

      const ry = y + headH + rowIdx * rowH;
      const pad = 4;
      const cellX = lEdge + pad;
      const cellY = ry + pad;
      const cellW = dayColW - pad * 2;
      const cellH = rowH - pad * 2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(cellX, cellY, cellW, cellH);
      ctx.clip();

      const item = cellItems[0];
      const extraCount = cellItems.length - 1;

      ctx.fillStyle = hexToRgba(item.color, T.cellFillAlpha);
      ctx.fillRect(cellX, cellY, cellW, cellH);
      ctx.fillStyle = item.color;
      ctx.fillRect(cellX + cellW - 4, cellY, 4, cellH);

      const textMaxW = cellW - 16;
      const centerX = cellX + (cellW - 4) / 2;

      ctx.font = '700 14px Cairo, sans-serif';
      const titleLines = wrapText(ctx, item.title, textMaxW, item.subtitle && cellH >= 52 ? 1 : 2);

      if (titleLines.length === 1 && (item.subtitle || extraCount > 0) && cellH >= 48) {
        drawText(ctx, titleLines[0], centerX, cellY + cellH / 2 - 8, '700 14px Cairo, sans-serif', item.color, 'center', 'rtl', 'middle');
        ctx.font = '400 11px Cairo, sans-serif';
        const subStr = extraCount > 0 ? `+${extraCount} مهام أخرى` : truncateLine(ctx, item.subtitle, textMaxW);
        drawText(ctx, subStr, centerX, cellY + cellH / 2 + 11, '400 11px Cairo, sans-serif', T.cellSub, 'center', 'rtl', 'middle');
      } else if (titleLines.length === 2) {
        drawText(ctx, titleLines[0], centerX, cellY + cellH / 2 - 9, '700 13px Cairo, sans-serif', item.color, 'center', 'rtl', 'middle');
        drawText(ctx, titleLines[1], centerX, cellY + cellH / 2 + 10, '700 13px Cairo, sans-serif', item.color, 'center', 'rtl', 'middle');
      } else if (titleLines.length === 1) {
        drawText(ctx, titleLines[0], centerX, cellY + cellH / 2, '700 14px Cairo, sans-serif', item.color, 'center', 'rtl', 'middle');
      }

      ctx.restore();
    });
  });

  if (wrappedNotes.length > 0) {
    let ny = y + gridH + 30;
    wrappedNotes.forEach((line) => {
      if (ny < PH - 68) {
        drawText(ctx, line, PW - PM, ny, '400 18px Cairo, sans-serif', T.inkSoft, 'right', 'rtl');
        ny += 26;
      }
    });
  }

  drawFooter(ctx, T, 'خطة الأسبوع · بتوقيتك المحلي', '1 / 8', 'ltr');

  return cv;
}

export function canvasToBlob(cv) {
  return new Promise((resolve) => cv.toBlob((b) => resolve(b), 'image/png'));
}