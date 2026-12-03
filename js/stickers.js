// 16 Curated Literary / Japanese Independent Zine & Stationery Vector Stickers + Free Text Box
// Minimal fine-line ink stamps, botanical line art, hanko seal, vintage rail ticket, washi tape & poetic labels.

import { FONT_STYLES } from './presets.js';

export const STICKER_COLORS = [
  { id: '#FAF6EE', name: '和紙白' },
  { id: '#232528', name: '墨炭黑' },
  { id: '#B84A39', name: '朱泥紅' },
  { id: '#C9964B', name: '舊黃銅' },
  { id: '#6B8275', name: '苔松綠' },
  { id: '#6E8899', name: '霧青藍' },
];

export const EDITABLE_TEXT_TYPES = new Set([
  'text-box',
  'trip-tag',
  'quote-mark',
  'hanko-seal',
  'stamp-35mm',
  'developed',
  'time-stamp',
  'good-day',
]);

export const STICKER_CATALOG = [
  { id: 'hanko-seal', name: '朱紅落款', group: '印章', defaultText: '寫真' },
  { id: 'stamp-35mm', name: '底片橢圓章', group: '印章', defaultText: '35MM ARCHIVE' },
  { id: 'developed', name: '暗房郵戳', group: '印章', defaultText: 'TOKYO LAB' },
  { id: 'trip-tag', name: '復古車票', group: '旅拍', defaultText: 'KYOTO' },
  { id: 'quote-mark', name: '文青引號', group: '文字', defaultText: '日常片刻' },
  { id: 'time-stamp', name: '時刻標記', group: '文字', defaultText: 'PM 04:35' },
  { id: 'good-day', name: '詩意圓章', group: '文字', defaultText: 'SLOW DAY' },
  { id: 'botanical-leaf', name: '手繪葉枝', group: '植物' },
  { id: 'crescent-star', name: '新月微星', group: '自然' },
  { id: 'pour-over', name: '手沖喫茶', group: '生活' },
  { id: 'mini-cam', name: '細線旁軸', group: '相機' },
  { id: 'frame-no', name: '底片格碼', group: '相機' },
  { id: 'pick-circle', name: '暗房挑片', group: '相機' },
  { id: 'tape-linen', name: '亞麻膠帶', group: '手帳' },
  { id: 'tape-sage', name: '霧松膠帶', group: '手帳' },
  { id: 'sparkles', name: '微光星芒', group: '自然' },
];

export function isEditableStickerType(typeId) {
  return EDITABLE_TEXT_TYPES.has(typeId);
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function applyStickerFont(ctx, fontId, fallbackId, sizePx, weight = 500) {
  const eff = fontId && fontId !== 'auto' ? fontId : fallbackId;
  const st = FONT_STYLES.find((f) => f.id === eff) || FONT_STYLES[0];
  const slant = st.italic ? 'italic ' : '';
  const adjW = Math.round(weight * (st.weightMul || 1));
  ctx.font = `${slant}${adjW} ${Math.max(10, Math.round(sizePx))}px ${st.family}`;
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = st.spacing || '0.04em';
  }
}

function paintStickerGraphic(ctx, st, s, dateText = '2026.12.03', fontId = 'auto') {
  const typeId = typeof st === 'string' ? st : st.typeId;
  const customText = typeof st === 'object' && st.customText ? st.customText.trim() : '';
  const color = typeof st === 'object' && st.color ? st.color : null;

  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  let halfW = s * 0.55;
  let halfH = s * 0.36;

  if (typeId === 'text-box') {
    const label = customText || '靜待光影';
    const fontSize = Math.max(14, Math.round(s * 0.23));
    applyStickerFont(ctx, fontId, 'editorial', fontSize, 500);
    const measured = Math.max(s * 0.65, Math.min(s * 2.5, ctx.measureText(label).width));
    halfW = measured / 2 + s * 0.14;
    halfH = fontSize * 0.72;
    const ink = color || '#FAF6EE';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = ink === '#232528' ? 'rgba(255, 255, 255, 0.55)' : 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = Math.max(3, s * 0.05);
    ctx.shadowOffsetY = 1;
    ctx.fillText(label, 0, 0, halfW * 1.9);
  } else if (typeId === 'hanko-seal') {
    // Traditional vermilion square seal stamp (朱紅落款印章)
    const ink = color || '#B84A39';
    const label = (customText || '寫真').slice(0, 4);
    halfW = s * 0.28;
    halfH = s * 0.42;
    ctx.strokeStyle = ink;
    ctx.fillStyle = `${ink}14`;
    ctx.lineWidth = s * 0.032;
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 2, s * 0.05);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(label);
    const fSize = chars.length <= 2 ? s * 0.24 : s * 0.16;
    applyStickerFont(ctx, fontId, 'editorial', fSize, 600);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const step = (halfH * 1.45) / Math.max(1, chars.length);
    const startY = -((chars.length - 1) * step) / 2;
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 0, startY + idx * step);
    });
  } else if (typeId === 'stamp-35mm') {
    const ink = color || '#B84A39';
    halfW = s * 0.66;
    halfH = s * 0.30;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW, halfH, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = s * 0.011;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW * 0.90, halfH * 0.80, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    applyStickerFont(ctx, fontId, 'mono', s * 0.14, 600);
    ctx.fillText(customText || '35MM ARCHIVE', 0, -s * 0.03, halfW * 1.55);
    ctx.font = `500 ${Math.round(s * 0.085)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('FINE GRAIN · C-41', 0, s * 0.12);
  } else if (typeId === 'developed') {
    // Delicate Japanese postal cancellation stamp with wavy postmark lines
    const ink = color || '#FAF6EE';
    halfW = s * 0.72;
    halfH = s * 0.42;
    const cx = -s * 0.20;
    const r = s * 0.36;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.arc(cx, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = s * 0.012;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.92, -r * 0.28);
    ctx.lineTo(cx + r * 0.92, -r * 0.28);
    ctx.moveTo(cx - r * 0.92, r * 0.28);
    ctx.lineTo(cx + r * 0.92, r * 0.28);
    ctx.stroke();
    // Wavy cancellation lines to the right
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      const y = row * s * 0.13;
      ctx.moveTo(cx + r + s * 0.05, y);
      ctx.quadraticCurveTo(cx + r + s * 0.18, y - s * 0.06, cx + r + s * 0.30, y);
      ctx.quadraticCurveTo(cx + r + s * 0.42, y + s * 0.06, cx + r + s * 0.54, y);
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    applyStickerFont(ctx, fontId, 'mono', s * 0.095, 600);
    ctx.fillText(customText || 'TOKYO LAB', cx, -r * 0.56, r * 1.5);
    ctx.font = `600 ${Math.round(s * 0.095)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText(dateText, cx, 0, r * 1.6);
    ctx.font = `500 ${Math.round(s * 0.08)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('FILM', cx, r * 0.56);
  } else if (typeId === 'trip-tag') {
    // Minimalist Japanese local train stub ticket (復古車票)
    halfW = s * 0.68;
    halfH = s * 0.32;
    ctx.fillStyle = '#F7F1E3';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = s * 0.07;
    ctx.beginPath();
    // Notched ticket ends
    const notch = s * 0.08;
    ctx.moveTo(-halfW, -halfH);
    ctx.lineTo(halfW, -halfH);
    ctx.lineTo(halfW, -notch);
    ctx.arc(halfW, 0, notch, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(halfW, halfH);
    ctx.lineTo(-halfW, halfH);
    ctx.lineTo(-halfW, notch);
    ctx.arc(-halfW, 0, notch, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    const accent = color && color !== '#FAF6EE' ? color : '#2B3A42';
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = s * 0.014;
    ctx.strokeRect(-halfW * 0.84, -halfH * 0.78, halfW * 1.68, halfH * 1.56);

    // Perforation divider
    ctx.setLineDash([s * 0.03, s * 0.03]);
    ctx.beginPath();
    ctx.moveTo(halfW * 0.34, -halfH * 0.78);
    ctx.lineTo(halfW * 0.34, halfH * 0.78);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(s * 0.085)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('ONE WAY · 35MM', -halfW * 0.72, -halfH * 0.44);
    applyStickerFont(ctx, fontId, 'editorial', s * 0.175, 700);
    ctx.fillText(customText || 'KYOTO', -halfW * 0.72, s * 0.02, halfW * 0.96);
    ctx.fillStyle = '#7C756A';
    ctx.font = `500 ${Math.round(s * 0.085)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText(dateText, -halfW * 0.72, halfH * 0.46, halfW * 0.96);

    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(s * 0.11)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('036', halfW * 0.58, -s * 0.05);
    ctx.font = `500 ${Math.round(s * 0.075)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('KOMA', halfW * 0.58, s * 0.11);
  } else if (typeId === 'quote-mark') {
    // Minimal Japanese corner-bracket quote 「 日常片刻 」
    const ink = color || '#FAF6EE';
    const label = customText || '日常片刻';
    const fSize = Math.round(s * 0.19);
    applyStickerFont(ctx, fontId, 'editorial', fSize, 500);
    const tw = Math.max(s * 0.65, Math.min(s * 1.9, ctx.measureText(label).width));
    halfW = tw / 2 + s * 0.22;
    halfH = s * 0.24;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.022;
    const arm = s * 0.12;
    ctx.beginPath();
    // Top-left 「
    ctx.moveTo(-halfW + arm, -halfH);
    ctx.lineTo(-halfW, -halfH);
    ctx.lineTo(-halfW, -halfH + arm);
    // Bottom-right 」
    ctx.moveTo(halfW - arm, halfH);
    ctx.lineTo(halfW, halfH);
    ctx.lineTo(halfW, halfH - arm);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = ink === '#232528' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = s * 0.04;
    ctx.fillText(label, 0, 0, tw + s * 0.1);
  } else if (typeId === 'time-stamp') {
    const ink = color || '#FAF6EE';
    halfW = s * 0.62;
    halfH = s * 0.20;
    ctx.strokeStyle = `${ink}99`;
    ctx.lineWidth = s * 0.015;
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH);
    ctx.lineTo(halfW, -halfH);
    ctx.moveTo(-halfW, halfH);
    ctx.lineTo(halfW, halfH);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    applyStickerFont(ctx, fontId, 'mono', s * 0.15, 600);
    ctx.fillText(customText || 'PM 04:35', 0, s * 0.01, halfW * 1.85);
  } else if (typeId === 'good-day') {
    const ink = color || '#C9964B';
    halfW = s * 0.44;
    halfH = s * 0.44;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = s * 0.01;
    ctx.beginPath();
    ctx.arc(0, 0, halfW * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    applyStickerFont(ctx, fontId, 'gallery', s * 0.135, 500);
    ctx.fillText(customText || 'SLOW DAY', 0, 0, halfW * 1.5);
  } else if (typeId === 'botanical-leaf') {
    // Minimal fine-line eucalyptus / botanical sprig
    const ink = color || '#FAF6EE';
    halfW = s * 0.38;
    halfH = s * 0.56;
    ctx.strokeStyle = ink;
    ctx.fillStyle = `${ink}24`;
    ctx.lineWidth = s * 0.022;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.04, halfH * 0.88);
    ctx.quadraticCurveTo(-s * 0.08, 0, s * 0.06, -halfH * 0.85);
    ctx.stroke();
    const leaves = [
      [-s * 0.03, s * 0.22, -0.7, 0.20],
      [s * 0.02, s * 0.05, 0.65, 0.22],
      [-s * 0.02, -s * 0.14, -0.65, 0.19],
      [s * 0.04, -s * 0.28, 0.55, 0.17],
      [s * 0.06, -s * 0.44, 0.1, 0.14],
    ];
    for (const [lx, ly, ang, len] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * len * 0.55, -s * len * 0.45, 0, -s * len);
      ctx.quadraticCurveTo(-s * len * 0.55, -s * len * 0.45, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (typeId === 'crescent-star') {
    // Delicate literary crescent moon + tiny 4-point star
    const ink = color || '#E8C670';
    halfW = s * 0.42;
    halfH = s * 0.42;
    ctx.strokeStyle = ink;
    ctx.fillStyle = `${ink}28`;
    ctx.lineWidth = s * 0.024;
    ctx.beginPath();
    ctx.arc(-s * 0.04, 0, s * 0.30, 0.35 * Math.PI, 1.75 * Math.PI);
    ctx.quadraticCurveTo(-s * 0.06, -s * 0.02, -s * 0.04 + Math.cos(0.35 * Math.PI) * s * 0.30, Math.sin(0.35 * Math.PI) * s * 0.30);
    ctx.fill();
    ctx.stroke();
    // Small star beside crescent
    ctx.fillStyle = ink;
    const sx = s * 0.22; const sy = -s * 0.14; const sr = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.quadraticCurveTo(sx + sr * 0.16, sy - sr * 0.16, sx + sr, sy);
    ctx.quadraticCurveTo(sx + sr * 0.16, sy + sr * 0.16, sx, sy + sr);
    ctx.quadraticCurveTo(sx - sr * 0.16, sy + sr * 0.16, sx - sr, sy);
    ctx.quadraticCurveTo(sx - sr * 0.16, sy - sr * 0.16, sx, sy - sr);
    ctx.closePath();
    ctx.fill();
  } else if (typeId === 'pour-over') {
    // Fine-line minimalist Japanese kissaten pour-over coffee cup
    const ink = color || '#FAF6EE';
    halfW = s * 0.44;
    halfH = s * 0.44;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.024;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Delicate rising aroma lines
    ctx.beginPath();
    ctx.moveTo(-s * 0.10, -s * 0.16);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.27, -s * 0.07, -s * 0.36);
    ctx.moveTo(s * 0.06, -s * 0.16);
    ctx.quadraticCurveTo(s * 0.01, -s * 0.27, s * 0.09, -s * 0.36);
    ctx.stroke();
    // Minimal cup & saucer
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, -s * 0.06);
    ctx.lineTo(-s * 0.20, s * 0.26);
    ctx.lineTo(s * 0.18, s * 0.26);
    ctx.lineTo(s * 0.24, -s * 0.06);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.23, s * 0.09, s * 0.10, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, s * 0.32);
    ctx.lineTo(s * 0.34, s * 0.32);
    ctx.stroke();
  } else if (typeId === 'mini-cam') {
    // Minimal fine-line Leica rangefinder silhouette
    const ink = color || '#FAF6EE';
    halfW = s * 0.56;
    halfH = s * 0.36;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.024;
    roundRect(ctx, -halfW, -halfH * 0.72, halfW * 2, halfH * 1.52, s * 0.08);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH * 0.22);
    ctx.lineTo(halfW, -halfH * 0.22);
    ctx.stroke();
    // Viewfinder window
    ctx.strokeRect(-halfW * 0.76, -halfH * 0.56, s * 0.20, s * 0.12);
    // Lens
    ctx.beginPath();
    ctx.arc(s * 0.06, s * 0.08, s * 0.20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.06, s * 0.08, s * 0.11, 0, Math.PI * 2);
    ctx.stroke();
    // Tiny shutter release
    ctx.fillStyle = '#B84A39';
    ctx.beginPath();
    ctx.arc(halfW * 0.62, -halfH * 0.46, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (typeId === 'frame-no') {
    const ink = color || '#C9964B';
    halfW = s * 0.54;
    halfH = s * 0.18;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(s * 0.17)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('▸ 36A   ISO 400', 0, 0);
  } else if (typeId === 'pick-circle') {
    // Authentic darkroom red grease-pencil circle
    const ink = color || '#B84A39';
    halfW = s * 0.48;
    halfH = s * 0.42;
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.04;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 38; i++) {
      const t = (i / 36) * Math.PI * 2 + 0.15;
      const w = 1 + Math.sin(t * 3) * 0.045;
      const px = Math.cos(t) * halfW * 0.9 * w;
      const py = Math.sin(t) * halfH * 0.9 * w;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (typeId === 'tape-linen' || typeId === 'tape-sage') {
    halfW = s * 0.72;
    halfH = s * 0.20;
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = color || (typeId === 'tape-linen' ? '#CDBFA7' : '#8EA396');
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH);
    ctx.lineTo(halfW, -halfH);
    ctx.lineTo(halfW - s * 0.06, -halfH * 0.2);
    ctx.lineTo(halfW + s * 0.02, halfH * 0.3);
    ctx.lineTo(halfW - s * 0.05, halfH);
    ctx.lineTo(-halfW + s * 0.04, halfH);
    ctx.lineTo(-halfW - s * 0.02, halfH * 0.15);
    ctx.lineTo(-halfW + s * 0.05, -halfH * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = s * 0.015;
    for (let x = -halfW; x < halfW; x += s * 0.12) {
      ctx.beginPath();
      ctx.moveTo(x, -halfH);
      ctx.lineTo(x, halfH);
      ctx.stroke();
    }
  } else if (typeId === 'sparkles') {
    const ink = color || '#FAF6EE';
    halfW = s * 0.44;
    halfH = s * 0.44;
    const drawFourPoint = (cx, cy, r) => {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.11, cy - r * 0.11, cx + r, cy);
      ctx.quadraticCurveTo(cx + r * 0.11, cy + r * 0.11, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.11, cy + r * 0.11, cx - r, cy);
      ctx.quadraticCurveTo(cx - r * 0.11, cy - r * 0.11, cx, cy - r);
      ctx.closePath();
      ctx.fill();
    };
    drawFourPoint(-s * 0.08, -s * 0.04, s * 0.30);
    drawFourPoint(s * 0.24, -s * 0.22, s * 0.12);
    drawFourPoint(s * 0.20, s * 0.22, s * 0.16);
  }

  ctx.restore();
  return { halfW, halfH };
}

export function renderStickers(ctx, width, height, stickers, selectedStickerId, dateText, isExport, fontId = 'auto') {
  const hitBoxes = [];
  if (!stickers || !stickers.length) return hitBoxes;
  const baseUnit = Math.min(width, height) * 0.22;

  for (const st of stickers) {
    const cx = st.x * width;
    const cy = st.y * height;
    const size = baseUnit * Math.max(0.35, Math.min(2.6, st.scale || 1));
    const rad = ((st.rotation || 0) * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    const { halfW, halfH } = paintStickerGraphic(ctx, st, size, dateText, fontId);

    if (!isExport && st.id === selectedStickerId) {
      const pad = Math.max(6, size * 0.08);
      ctx.strokeStyle = '#D89648';
      ctx.lineWidth = Math.max(1.5, width * 0.0025);
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(-halfW - pad, -halfH - pad, (halfW + pad) * 2, (halfH + pad) * 2);
      ctx.setLineDash([]);
    }
    ctx.restore();

    hitBoxes.push({ id: st.id, cx, cy, halfW, halfH, rad });
  }
  return hitBoxes;
}

export function hitTestSticker(px, py, stickerBoxes) {
  for (let i = stickerBoxes.length - 1; i >= 0; i--) {
    const b = stickerBoxes[i];
    const dx = px - b.cx;
    const dy = py - b.cy;
    const cos = Math.cos(-b.rad);
    const sin = Math.sin(-b.rad);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    if (Math.abs(rx) <= b.halfW + 14 && Math.abs(ry) <= b.halfH + 14) {
      return b.id;
    }
  }
  return null;
}

export function renderStickerPreviewDataUrl(typeId) {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.translate(48, 32);
  paintStickerGraphic(ctx, typeId, 52, '26.12.03', 'auto');
  return c.toDataURL('image/png');
}
