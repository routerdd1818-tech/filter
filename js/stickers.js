// 16 Offline Procedural Vector Stickers + Free-Draggable Text Box
// Supports custom text editing, 6 text/ink colors, and offline font styles.

import { FONT_STYLES } from './presets.js';

export const STICKER_COLORS = [
  { id: '#FAF8F4', name: '象牙白' },
  { id: '#1A1C20', name: '炭黑' },
  { id: '#E89B3C', name: '琥珀橘' },
  { id: '#D94B38', name: '暗房紅' },
  { id: '#7FA7B8', name: '青空藍' },
  { id: '#E8C670', name: '復古金' },
];

export const EDITABLE_TEXT_TYPES = new Set([
  'text-box',
  'trip-tag',
  'nice-shot',
  'good-day',
  'stamp-35mm',
  'developed',
  'analog-bar',
]);

export const STICKER_CATALOG = [
  { id: 'stamp-35mm', name: '35MM章', group: '底片', defaultText: '35MM FILM' },
  { id: 'iso-400', name: 'ISO 400', group: '底片' },
  { id: 'developed', name: '沖洗郵戳', group: '底片', defaultText: 'DEVELOPED' },
  { id: 'pick-star', name: '暗房紅星', group: '底片' },
  { id: 'rec-dot', name: 'REC 錄影', group: '底片' },
  { id: 'analog-bar', name: '底片膠條', group: '底片', defaultText: '100% ANALOG' },
  { id: 'tape-amber', name: '焦糖膠帶', group: '手帳' },
  { id: 'tape-sage', name: '森綠膠帶', group: '手帳' },
  { id: 'trip-tag', name: '旅行票根', group: '手帳', defaultText: 'TRIP LOG' },
  { id: 'sparkles', name: '手繪星芒', group: '手帳' },
  { id: 'crayon-heart', name: '蠟筆愛心', group: '手帳' },
  { id: 'good-day', name: '好日圓章', group: '手帳', defaultText: 'GOOD DAY' },
  { id: 'mini-cam', name: '底片相機', group: '趣味' },
  { id: 'smiley', name: '復古笑臉', group: '趣味' },
  { id: 'coffee', name: '日系咖啡', group: '趣味' },
  { id: 'nice-shot', name: '對話氣泡', group: '趣味', defaultText: 'NICE SHOT!' },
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

function resolveStickerFont(fontId, fallbackId, sizePx, weight = 700) {
  const eff = fontId && fontId !== 'auto' ? fontId : fallbackId;
  const st = FONT_STYLES.find((f) => f.id === eff) || FONT_STYLES[2];
  const slant = st.italic ? 'italic ' : '';
  return `${slant}${weight} ${Math.max(10, Math.round(sizePx))}px ${st.family}`;
}

function paintStickerGraphic(ctx, st, s, dateText = '2026.12.03', fontId = 'auto') {
  const typeId = typeof st === 'string' ? st : st.typeId;
  const customText = typeof st === 'object' && st.customText ? st.customText.trim() : '';
  const color = typeof st === 'object' && st.color ? st.color : null;

  ctx.save();
  let halfW = s * 0.55;
  let halfH = s * 0.36;

  if (typeId === 'text-box') {
    const label = customText || '點擊輸入文字';
    const fontSize = Math.max(14, Math.round(s * 0.24));
    ctx.font = resolveStickerFont(fontId, 'editorial', fontSize, 600);
    const measured = Math.max(s * 0.65, Math.min(s * 2.4, ctx.measureText(label).width));
    halfW = measured / 2 + s * 0.14;
    halfH = fontSize * 0.72;
    const ink = color || '#FAF8F4';
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = ink === '#1A1C20' ? 'rgba(255, 255, 255, 0.55)' : 'rgba(0, 0, 0, 0.68)';
    ctx.shadowBlur = Math.max(3, s * 0.06);
    ctx.shadowOffsetY = 1;
    ctx.fillText(label, 0, 0, halfW * 1.9);
  } else if (typeId === 'stamp-35mm') {
    const ink = color || '#D94B38';
    halfW = s * 0.62;
    halfH = s * 0.34;
    ctx.strokeStyle = ink;
    ctx.fillStyle = `${ink}20`;
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW, halfH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = s * 0.016;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW * 0.87, halfH * 0.80, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = resolveStickerFont(fontId, 'mono', s * 0.20, 800);
    ctx.fillText(customText || '35MM FILM', 0, -s * 0.03, halfW * 1.5);
    ctx.font = `600 ${Math.round(s * 0.10)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('PROCESS C-41', 0, s * 0.15);
  } else if (typeId === 'iso-400') {
    halfW = s * 0.50;
    halfH = s * 0.32;
    ctx.fillStyle = '#191B20';
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 2, s * 0.08);
    ctx.fill();
    ctx.fillStyle = color || '#E89B3C';
    roundRect(ctx, -halfW, -halfH, halfW * 0.82, halfH * 2, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#18140E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(s * 0.17)}px -apple-system, sans-serif`;
    ctx.fillText('ISO', -halfW * 0.58, 0);
    ctx.fillStyle = '#F3F4F6';
    ctx.font = `800 ${Math.round(s * 0.24)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('400', halfW * 0.36, 0);
  } else if (typeId === 'developed') {
    const ink = color || '#C84432';
    halfW = s * 0.48;
    halfH = s * 0.48;
    ctx.strokeStyle = ink;
    ctx.fillStyle = `${ink}1c`;
    ctx.lineWidth = s * 0.032;
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([s * 0.04, s * 0.03]);
    ctx.lineWidth = s * 0.015;
    ctx.beginPath();
    ctx.arc(0, 0, halfW * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = resolveStickerFont(fontId, 'mono', s * 0.125, 800);
    ctx.fillText(customText || 'DEVELOPED', 0, -s * 0.14, halfW * 1.45);
    ctx.font = `700 ${Math.round(s * 0.11)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText(dateText, 0, s * 0.03);
    ctx.font = `600 ${Math.round(s * 0.09)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('KOMA LAB', 0, s * 0.19);
  } else if (typeId === 'pick-star') {
    halfW = s * 0.46;
    halfH = s * 0.46;
    ctx.fillStyle = color || '#E23E30';
    ctx.strokeStyle = '#FFF7F2';
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? halfW * 0.94 : halfW * 0.44;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (typeId === 'rec-dot') {
    halfW = s * 0.56;
    halfH = s * 0.25;
    ctx.fillStyle = 'rgba(12, 13, 16, 0.82)';
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 2, s * 0.08);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = s * 0.015;
    ctx.stroke();
    ctx.fillStyle = '#EF3E32';
    ctx.beginPath();
    ctx.arc(-halfW * 0.56, 0, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color || '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(s * 0.21)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('REC', -halfW * 0.24, s * 0.01);
  } else if (typeId === 'analog-bar') {
    halfW = s * 0.72;
    halfH = s * 0.22;
    ctx.fillStyle = color || '#F2BC42';
    ctx.fillRect(-halfW, -halfH, halfW * 2, halfH * 2);
    ctx.fillStyle = '#18181A';
    ctx.fillRect(-halfW, -halfH, halfW * 2, halfH * 0.24);
    ctx.fillRect(-halfW, halfH * 0.76, halfW * 2, halfH * 0.24);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = resolveStickerFont(fontId, 'mono', s * 0.155, 800);
    ctx.fillText(customText || '100% ANALOG', 0, s * 0.01, halfW * 1.8);
  } else if (typeId === 'tape-amber' || typeId === 'tape-sage') {
    halfW = s * 0.72;
    halfH = s * 0.22;
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = color || (typeId === 'tape-amber' ? '#D69F7E' : '#8FAEA1');
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH);
    ctx.lineTo(halfW, -halfH);
    ctx.lineTo(halfW - s * 0.07, -halfH * 0.2);
    ctx.lineTo(halfW + s * 0.02, halfH * 0.35);
    ctx.lineTo(halfW - s * 0.05, halfH);
    ctx.lineTo(-halfW + s * 0.04, halfH);
    ctx.lineTo(-halfW - s * 0.02, halfH * 0.15);
    ctx.lineTo(-halfW + s * 0.06, -halfH * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = s * 0.035;
    for (let x = -halfW - s * 0.4; x < halfW + s * 0.4; x += s * 0.2) {
      ctx.beginPath();
      ctx.moveTo(x, -halfH);
      ctx.lineTo(x + s * 0.16, halfH);
      ctx.stroke();
    }
  } else if (typeId === 'trip-tag') {
    halfW = s * 0.68;
    halfH = s * 0.34;
    ctx.fillStyle = '#FAF5E8';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = s * 0.08;
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 2, s * 0.06);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = color && color !== '#FAF8F4' ? color : '#2F4D63';
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 0.62, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#FAF5E8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(s * 0.12)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText('BOARDING PASS', -halfW * 0.84, -halfH * 0.68);
    ctx.fillStyle = '#232830';
    ctx.font = resolveStickerFont(fontId, 'modern', s * 0.165, 800);
    ctx.fillText(customText || 'TRIP LOG', -halfW * 0.84, halfH * 0.10, halfW * 1.12);
    ctx.fillStyle = '#7E8690';
    ctx.font = `600 ${Math.round(s * 0.10)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText(dateText, -halfW * 0.84, halfH * 0.62, halfW * 1.12);
    ctx.fillStyle = '#232830';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(halfW * 0.44 + i * s * 0.046, -halfH * 0.14, i % 2 === 0 ? s * 0.026 : s * 0.015, halfH * 0.85);
    }
  } else if (typeId === 'sparkles') {
    halfW = s * 0.48;
    halfH = s * 0.48;
    const drawFourPoint = (cx, cy, r, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.14, cy - r * 0.14, cx + r, cy);
      ctx.quadraticCurveTo(cx + r * 0.14, cy + r * 0.14, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.14, cx - r, cy);
      ctx.quadraticCurveTo(cx - r * 0.14, cy - r * 0.14, cx, cy - r);
      ctx.closePath();
      ctx.fill();
    };
    ctx.shadowColor = 'rgba(255, 210, 90, 0.55)';
    ctx.shadowBlur = s * 0.08;
    drawFourPoint(-s * 0.06, -s * 0.04, s * 0.36, color || '#FFE07D');
    drawFourPoint(s * 0.28, -s * 0.26, s * 0.16, '#FFF7D6');
    drawFourPoint(s * 0.26, s * 0.24, s * 0.19, color || '#F5B841');
  } else if (typeId === 'crayon-heart') {
    halfW = s * 0.46;
    halfH = s * 0.44;
    ctx.fillStyle = color || '#E55353';
    ctx.strokeStyle = '#FFF5F2';
    ctx.lineWidth = s * 0.036;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.34);
    ctx.bezierCurveTo(-s * 0.55, s * 0.02, -s * 0.46, -s * 0.46, 0, -s * 0.15);
    ctx.bezierCurveTo(s * 0.46, -s * 0.46, s * 0.55, s * 0.02, 0, s * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (typeId === 'good-day') {
    const ink = color && color !== '#FAF8F4' ? color : '#D46E24';
    halfW = s * 0.46;
    halfH = s * 0.46;
    ctx.fillStyle = '#FAF2DF';
    ctx.strokeStyle = ink;
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (customText) {
      ctx.font = resolveStickerFont(fontId, 'modern', s * 0.16, 800);
      ctx.fillText(customText, 0, 0, halfW * 1.5);
    } else {
      ctx.font = resolveStickerFont(fontId, 'modern', s * 0.17, 800);
      ctx.fillText('GOOD', 0, -s * 0.10, halfW * 1.4);
      ctx.fillText('DAY!', 0, s * 0.12, halfW * 1.4);
    }
  } else if (typeId === 'mini-cam') {
    halfW = s * 0.56;
    halfH = s * 0.40;
    ctx.fillStyle = '#262930';
    ctx.strokeStyle = '#F5F5F2';
    ctx.lineWidth = s * 0.036;
    roundRect(ctx, -halfW, -halfH * 0.78, halfW * 2, halfH * 1.72, s * 0.12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3B404B';
    roundRect(ctx, -halfW * 0.36, -halfH, halfW * 0.72, halfH * 0.34, s * 0.06);
    ctx.fill();
    ctx.fillStyle = '#D8DDE6';
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141A22';
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color || '#E89B3C';
    ctx.beginPath();
    ctx.arc(halfW * 0.62, -halfH * 0.36, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (typeId === 'smiley') {
    halfW = s * 0.45;
    halfH = s * 0.45;
    ctx.fillStyle = color || '#F5C84C';
    ctx.strokeStyle = '#241F16';
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.arc(0, 0, halfW, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241F16';
    ctx.beginPath();
    ctx.ellipse(-s * 0.15, -s * 0.09, s * 0.05, s * 0.08, 0, 0, Math.PI * 2);
    ctx.ellipse(s * 0.15, -s * 0.09, s * 0.05, s * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, s * 0.03, s * 0.22, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  } else if (typeId === 'coffee') {
    halfW = s * 0.46;
    halfH = s * 0.46;
    ctx.strokeStyle = '#6B4830';
    ctx.lineWidth = s * 0.04;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, -s * 0.20);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.32, -s * 0.08, -s * 0.40);
    ctx.moveTo(s * 0.08, -s * 0.20);
    ctx.quadraticCurveTo(s * 0.02, -s * 0.32, s * 0.12, -s * 0.40);
    ctx.stroke();
    ctx.fillStyle = '#F7F1E5';
    roundRect(ctx, -s * 0.32, -s * 0.10, s * 0.56, s * 0.48, s * 0.10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.25, s * 0.12, s * 0.13, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#8B5A3C';
    ctx.fillRect(-s * 0.28, s * 0.06, s * 0.48, s * 0.14);
  } else if (typeId === 'nice-shot') {
    const label = customText || 'NICE SHOT!';
    halfW = Math.max(s * 0.66, Math.min(s * 1.15, s * 0.25 + label.length * s * 0.052));
    halfH = s * 0.30;
    ctx.fillStyle = '#FAF8F4';
    ctx.strokeStyle = '#202226';
    ctx.lineWidth = s * 0.035;
    roundRect(ctx, -halfW, -halfH, halfW * 2, halfH * 1.82, s * 0.14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color && color !== '#FAF8F4' ? color : '#202226';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = resolveStickerFont(fontId, 'modern', s * 0.165, 800);
    ctx.fillText(label, 0, -s * 0.02, halfW * 1.75);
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
      ctx.strokeStyle = '#E89B3C';
      ctx.lineWidth = Math.max(2, width * 0.003);
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-halfW - pad, -halfH - pad, (halfW + pad) * 2, (halfH + pad) * 2);
      ctx.setLineDash([]);
      ctx.fillStyle = '#E89B3C';
      const dotR = Math.max(4, width * 0.006);
      [
        [-halfW - pad, -halfH - pad],
        [halfW + pad, -halfH - pad],
        [-halfW - pad, halfH + pad],
        [halfW + pad, halfH + pad],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
      });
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
