// 20 IG Collage, Editorial Zine, Museum Mat, Cinema Stack/Trio, Freestyle & Seamless Carousel Templates
// Supports adjustable Margin / Gap / Corner Radius, Per-Slot Size & Rotation,
// 8 Designed Offline Fonts (with bespoke letter-spacing), and Literary Vector Stickers.

import { FONT_STYLES } from './presets.js';
import { renderStickers } from './stickers.js';

export const ASPECT_OPTIONS = [
  { id: '4:5', label: '4:5', ratio: 4 / 5, exportW: 1600, exportH: 2000 },
  { id: '1:1', label: '1:1', ratio: 1, exportW: 1800, exportH: 1800 },
  { id: '9:16', label: '9:16', ratio: 9 / 16, exportW: 1440, exportH: 2560 },
  { id: 'original', label: '原圖', ratio: null, exportW: 0, exportH: 0 },
];

export const PAPER_THEMES = {
  white: { id: 'white', label: '純白', bg: '#F8F8F6', card: '#FFFFFF', ink: '#1E2023', muted: '#7A7F88', accent: '#B84A39' },
  cream: { id: 'cream', label: '和紙米', bg: '#F1EAD9', card: '#FAF6EC', ink: '#2B251F', muted: '#80766A', accent: '#B84A39' },
  black: { id: 'black', label: '暗房黑', bg: '#131417', card: '#191B1F', ink: '#F0EFEA', muted: '#8C9099', accent: '#D89648' },
  gray: { id: 'gray', label: '冷霧灰', bg: '#D6D8DC', card: '#E5E7EA', ink: '#25282D', muted: '#656B74', accent: '#B84A39' },
  caramel: { id: 'caramel', label: '亞麻褐', bg: '#C6A98F', card: '#D8C0A9', ink: '#2B1F16', muted: '#5D4838', accent: '#7D3E1C' },
  mist: { id: 'mist', label: '霧青藍', bg: '#C4D2DA', card: '#DCE6EC', ink: '#1E2C36', muted: '#596F7E', accent: '#366580' },
};

export const FREE_FRAME_STYLES = [
  { id: 'white', label: '白邊框' },
  { id: 'polaroid', label: '拍立得' },
  { id: 'tape', label: '膠帶貼' },
  { id: 'none', label: '無邊框' },
];

export const TEMPLATES = [
  { id: 'full', name: '無框純享', slots: 1, badge: '1張', options: ['date'], icon: '<rect x="3" y="3" width="28" height="34" rx="1.5" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.4"/>' },
  { id: 'cinema-stack', name: '電影雙格', slots: 2, badge: '2張', options: ['paper', 'caption', 'font'], papers: ['white', 'black', 'cream'], icon: '<rect x="2.5" y="3" width="29" height="34" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="4.5" y="5" width="25" height="14.2" fill="currentColor" opacity="0.34"/><rect x="4.5" y="20.8" width="25" height="14.2" fill="currentColor" opacity="0.34"/>' },
  { id: 'cinema-trio', name: '電影三格', slots: 3, badge: '3張', options: ['paper', 'caption', 'font'], papers: ['white', 'black', 'cream'], icon: '<rect x="2.5" y="3" width="29" height="34" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="4.5" y="5" width="25" height="9" fill="currentColor" opacity="0.34"/><rect x="4.5" y="15.5" width="25" height="9" fill="currentColor" opacity="0.34"/><rect x="4.5" y="26" width="25" height="9" fill="currentColor" opacity="0.34"/>' },
  { id: 'zine-cover', name: '日雜封面', slots: 1, badge: '文青', options: ['paper', 'caption', 'font'], papers: ['cream', 'white', 'black'], icon: '<rect x="3" y="3" width="28" height="34" fill="none" stroke="currentColor" stroke-width="1.3"/><line x1="6" y1="8" x2="28" y2="8" stroke="currentColor" stroke-width="1.8"/><rect x="6" y="11" width="22" height="20" fill="currentColor" opacity="0.32"/><line x1="6" y1="34" x2="18" y2="34" stroke="currentColor" stroke-width="1.1"/>' },
  { id: 'museum-mat', name: '美術館框', slots: 1, badge: '畫廊', options: ['paper', 'caption', 'font'], papers: ['cream', 'white', 'black'], icon: '<rect x="3" y="3" width="28" height="34" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="8.5" y="9.5" width="17" height="19" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="1"/><line x1="17" y1="32.5" x2="25.5" y2="32.5" stroke="currentColor" stroke-width="1"/>' },
  { id: 'freestyle', name: '自由拼貼', slots: 6, badge: '自由', options: ['paper', 'freeFrame', 'caption', 'font'], papers: ['cream', 'white', 'black', 'gray', 'mist'], icon: '<rect x="2.5" y="3" width="29" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2.5 2"/><rect x="5" y="7" width="13" height="14" transform="rotate(-7 11 14)" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="1.2"/><rect x="16" y="16" width="13" height="15" transform="rotate(6 22 23)" fill="currentColor" opacity="0.4" stroke="currentColor" stroke-width="1.2"/>' },
  { id: 'polaroid', name: '經典拍立得', slots: 1, badge: '1張', options: ['paper', 'caption', 'font'], papers: ['white', 'cream', 'black', 'gray'], icon: '<rect x="4" y="3" width="26" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="6" width="20" height="20" fill="currentColor" opacity="0.3"/><line x1="11" y1="31" x2="23" y2="31" stroke="currentColor" stroke-width="1.3"/>' },
  { id: 'camera-exif', name: '相機白邊', slots: 1, badge: 'EXIF', options: ['paper', 'caption', 'font'], papers: ['white', 'cream', 'black'], icon: '<rect x="3" y="3" width="28" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="6" y="6" width="22" height="22" fill="currentColor" opacity="0.3"/><circle cx="8" cy="32.5" r="1.4" fill="currentColor"/><line x1="18" y1="32.5" x2="28" y2="32.5" stroke="currentColor" stroke-width="1.2"/>' },
  { id: 'palette', name: '色票極簡', slots: 1, badge: '色票', options: ['paper', 'font'], papers: ['white', 'cream', 'black'], icon: '<rect x="3" y="3" width="28" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="6" y="6" width="22" height="20" fill="currentColor" opacity="0.3"/><rect x="6" y="29" width="3.5" height="5" fill="currentColor"/><rect x="10.6" y="29" width="3.5" height="5" fill="currentColor" opacity="0.8"/><rect x="15.2" y="29" width="3.5" height="5" fill="currentColor" opacity="0.6"/><rect x="19.8" y="29" width="3.5" height="5" fill="currentColor" opacity="0.4"/><rect x="24.4" y="29" width="3.5" height="5" fill="currentColor" opacity="0.25"/>' },
  { id: 'blur-card', name: '畫中畫浮卡', slots: 1, badge: '1張', options: ['caption', 'font'], icon: '<rect x="2" y="3" width="30" height="34" rx="2" fill="currentColor" opacity="0.15" stroke="currentColor" stroke-width="1.2"/><rect x="7" y="8" width="20" height="20" rx="1" fill="currentColor" opacity="0.4" stroke="currentColor" stroke-width="1.4"/><line x1="11" y1="32" x2="23" y2="32" stroke="currentColor" stroke-width="1.2"/>' },
  { id: 'viewfinder', name: '復古觀景窗', slots: 1, badge: '趣味', options: [], icon: '<rect x="3" y="4" width="28" height="32" rx="1.5" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.3"/><path d="M8 13V9h4M26 13V9h-4M8 27v4h4M26 27v4h-4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="20" r="3" fill="none" stroke="currentColor" stroke-width="1.2"/>' },
  { id: 'carousel-split', name: 'IG無縫輪播', slots: 1, badge: '輪播', options: ['slices'], icon: '<rect x="2" y="8" width="14" height="24" rx="1" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.3"/><rect x="18" y="8" width="14" height="24" rx="1" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.3"/><line x1="17" y1="5" x2="17" y2="35" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/>' },
  { id: 'split-duo', name: '雜誌雙拼', slots: 2, badge: '2張', options: ['paper', 'direction'], papers: ['white', 'cream', 'black'], icon: '<rect x="3" y="4" width="13" height="32" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.3"/><rect x="18" y="4" width="13" height="32" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.3"/>' },
  { id: 'polaroid-scatter', name: '雙拍立得', slots: 2, badge: '2張', options: ['paper', 'caption', 'font'], papers: ['cream', 'white', 'gray', 'black'], icon: '<g transform="rotate(-8 13 18)"><rect x="4" y="6" width="17" height="21" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.3"/></g><g transform="rotate(7 22 23)"><rect x="13" y="13" width="17" height="21" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="1.3"/></g>' },
  { id: 'editorial-trio', name: '一大兩小', slots: 3, badge: '3張', options: ['paper'], papers: ['white', 'cream', 'black'], icon: '<rect x="3" y="4" width="28" height="17" rx="1" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="1.3"/><rect x="3" y="23" width="13" height="13" rx="1" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.3"/><rect x="18" y="23" width="13" height="13" rx="1" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.3"/>' },
  { id: 'film-strip', name: '35mm膠捲', slots: 3, badge: '3張', options: [], icon: '<rect x="5" y="2" width="24" height="36" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="5" width="16" height="8.5" fill="currentColor" opacity="0.35"/><rect x="9" y="15.7" width="16" height="8.5" fill="currentColor" opacity="0.35"/><rect x="9" y="26.4" width="16" height="8.5" fill="currentColor" opacity="0.35"/>' },
  { id: 'washi-scrapbook', name: '膠帶手帳', slots: 3, badge: '3張', options: ['caption', 'font'], icon: '<rect x="3" y="3" width="28" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="6" y="7" width="12" height="12" transform="rotate(-4 12 13)" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.1"/><rect x="17" y="11" width="11" height="12" transform="rotate(4 22 17)" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.1"/><rect x="9" y="23" width="15" height="10" transform="rotate(-2 16 28)" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.1"/>' },
  { id: 'quad-grid', name: '極簡四格', slots: 4, badge: '4張', options: ['paper'], papers: ['white', 'cream', 'black'], icon: '<rect x="3" y="4" width="13" height="15" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/><rect x="18" y="4" width="13" height="15" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/><rect x="3" y="21" width="13" height="15" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/><rect x="18" y="21" width="13" height="15" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.2"/>' },
  { id: 'photo-booth', name: '人生四格', slots: 4, badge: '4張', options: ['paper', 'boothMode', 'caption', 'font'], papers: ['cream', 'black', 'gray', 'caramel', 'mist'], icon: '<rect x="7" y="2" width="20" height="36" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="10" y="5" width="14" height="6.2" fill="currentColor" opacity="0.35"/><rect x="10" y="12.5" width="14" height="6.2" fill="currentColor" opacity="0.35"/><rect x="10" y="20" width="14" height="6.2" fill="currentColor" opacity="0.35"/><rect x="10" y="27.5" width="14" height="6.2" fill="currentColor" opacity="0.35"/>' },
  { id: 'contact-sheet', name: '暗房印樣', slots: 6, badge: '6張', options: ['caption', 'font'], icon: '<rect x="2" y="3" width="30" height="34" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="5" y="7" width="10" height="7" fill="currentColor" opacity="0.3"/><rect x="19" y="7" width="10" height="7" fill="currentColor" opacity="0.3"/><rect x="5" y="17" width="10" height="7" fill="currentColor" opacity="0.3"/><rect x="19" y="17" width="10" height="7" fill="currentColor" opacity="0.3"/><rect x="5" y="27" width="10" height="7" fill="currentColor" opacity="0.3"/><rect x="19" y="27" width="10" height="7" fill="currentColor" opacity="0.3"/>' },
];

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

export function defaultFreeItem(index, total) {
  const presets = [
    { fx: 0.36, fy: 0.34, scale: 0.56, rot: -5 },
    { fx: 0.65, fy: 0.58, scale: 0.54, rot: 4.5 },
    { fx: 0.34, fy: 0.68, scale: 0.46, rot: -3.5 },
    { fx: 0.67, fy: 0.27, scale: 0.46, rot: 5.5 },
    { fx: 0.50, fy: 0.48, scale: 0.44, rot: -2 },
    { fx: 0.52, fy: 0.76, scale: 0.42, rot: 3 },
  ];
  if (total <= 1 && index === 0) {
    return { fx: 0.5, fy: 0.48, scale: 0.74, rot: 0, z: 1 };
  }
  const p = presets[index % presets.length];
  return { fx: p.fx, fy: p.fy, scale: p.scale, rot: p.rot, z: index + 1 };
}

function setTemplateFont(ctx, selectedFontId, fallbackId, sizePx, weight = 500) {
  const effectiveId = selectedFontId && selectedFontId !== 'auto' ? selectedFontId : fallbackId;
  const style = FONT_STYLES.find((f) => f.id === effectiveId) || FONT_STYLES[0];
  const slant = style.italic ? 'italic ' : '';
  const adjWeight = Math.round(weight * (style.weightMul || 1));
  ctx.font = `${slant}${adjWeight} ${Math.max(10, Math.round(sizePx))}px ${style.family}`;
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = style.spacing || '0.04em';
  }
}

export function getCanvasDimensions(templateId, aspectId, firstPhoto, layoutOpts, isExport = false) {
  if (templateId === 'carousel-split') {
    const slices = layoutOpts.carouselSlices === 3 ? 3 : 2;
    const sliceW = isExport ? 1600 : 480;
    const sliceH = isExport ? 2000 : 600;
    return { w: sliceW * slices, h: sliceH, slices };
  }

  if (aspectId === 'original' && templateId === 'full' && firstPhoto) {
    const pw = firstPhoto.width;
    const ph = firstPhoto.height;
    const maxDim = isExport ? 2800 : 1200;
    const scale = Math.min(1, maxDim / Math.max(pw, ph));
    return { w: Math.max(1, Math.round(pw * scale)), h: Math.max(1, Math.round(ph * scale)), slices: 1 };
  }

  const aspect = ASPECT_OPTIONS.find((a) => a.id === aspectId && a.ratio) || ASPECT_OPTIONS[0];
  if (isExport) {
    return { w: aspect.exportW, h: aspect.exportH, slices: 1 };
  }
  const previewMax = 1080;
  if (aspect.ratio >= 1) {
    return { w: previewMax, h: Math.round(previewMax / aspect.ratio), slices: 1 };
  }
  return { w: Math.round(previewMax * aspect.ratio), h: previewMax, slices: 1 };
}

function drawCoverImage(ctx, img, rect, transform, radius = 0) {
  const { x, y, w, h } = rect;
  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }

  if (!img) {
    ctx.fillStyle = 'rgba(130, 138, 150, 0.14)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(160, 168, 180, 0.42)';
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.008);
    ctx.setLineDash([Math.max(8, w * 0.04), Math.max(6, w * 0.03)]);
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(180, 188, 200, 0.72)';
    const fontSize = Math.max(16, Math.min(w, h) * 0.12);
    ctx.font = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('＋ 加入照片', x + w / 2, y + h / 2, w * 0.85);
    ctx.restore();
    return;
  }

  const iw = img.width;
  const ih = img.height;
  const rotDeg = transform?.rotation || 0;
  const rotRad = (rotDeg * Math.PI) / 180;

  const rotCoverage = Math.abs(Math.cos(rotRad)) + Math.abs(Math.sin(rotRad));
  const baseScale = Math.max(w / iw, h / ih) * (rotDeg !== 0 ? rotCoverage : 1);
  const zoom = Math.max(0.6, Math.min(3.0, transform?.zoom || 1));
  const drawW = iw * baseScale * zoom;
  const drawH = ih * baseScale * zoom;
  const maxPanX = Math.max(w * 0.35, (drawW - w) / 2);
  const maxPanY = Math.max(h * 0.35, (drawH - h) / 2);
  const panX = Math.max(-1, Math.min(1, transform?.panX || 0)) * maxPanX;
  const panY = Math.max(-1, Math.min(1, transform?.panY || 0)) * maxPanY;

  ctx.translate(x + w / 2 + panX, y + h / 2 + panY);
  if (rotRad !== 0) ctx.rotate(rotRad);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawPaperNoise(ctx, w, h, alpha = 0.03) {
  ctx.save();
  ctx.fillStyle = `rgba(40, 32, 20, ${alpha})`;
  const step = Math.max(6, Math.round(Math.min(w, h) / 140));
  for (let y = 0; y < h; y += step * 2) {
    for (let x = ((y * 7) % (step * 3)); x < w; x += step * 3) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  ctx.restore();
}

function drawDateStamp(ctx, rect, stampText) {
  if (!stampText) return;
  const size = Math.max(18, Math.round(Math.min(rect.w, rect.h) * 0.044));
  const padX = rect.w * 0.055;
  const padY = rect.h * 0.05;
  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0.06em';
  ctx.font = `700 ${size}px ui-monospace, "SF Mono", Menlo, monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.shadowColor = 'rgba(255, 68, 12, 0.85)';
  ctx.shadowBlur = size * 0.45;
  ctx.fillStyle = '#FF6A2B';
  ctx.fillText(stampText, rect.x + rect.w - padX, rect.y + rect.h - padY);
  ctx.shadowBlur = size * 0.14;
  ctx.fillStyle = '#FFAE5C';
  ctx.fillText(stampText, rect.x + rect.w - padX, rect.y + rect.h - padY);
  ctx.restore();
}

function drawWashiTape(ctx, cx, cy, length, thickness, angle, color, striped = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  const hw = length / 2;
  const hh = thickness / 2;
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  ctx.lineTo(hw - thickness * 0.16, -hh * 0.25);
  ctx.lineTo(hw + thickness * 0.06, hh * 0.35);
  ctx.lineTo(hw - thickness * 0.1, hh);
  ctx.lineTo(-hw + thickness * 0.08, hh);
  ctx.lineTo(-hw - thickness * 0.05, hh * 0.2);
  ctx.lineTo(-hw + thickness * 0.14, -hh * 0.4);
  ctx.closePath();
  ctx.fill();

  if (striped) {
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = Math.max(1.5, thickness * 0.1);
    for (let x = -hw - thickness; x < hw + thickness; x += thickness * 0.55) {
      ctx.beginPath();
      ctx.moveTo(x, -hh);
      ctx.lineTo(x + thickness * 0.5, hh);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGreasePencilCircle(ctx, rect) {
  ctx.save();
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const rx = rect.w * 0.54;
  const ry = rect.h * 0.55;
  ctx.strokeStyle = '#C84432';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(4, Math.min(rect.w, rect.h) * 0.036);
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  for (let i = 0; i <= 42; i++) {
    const t = (i / 40) * Math.PI * 2 + 0.2;
    const wobble = 1 + Math.sin(t * 3.0) * 0.035 + Math.cos(t * 5.0) * 0.02;
    const px = cx + Math.cos(t) * rx * wobble;
    const py = cy + Math.sin(t) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function renderTemplate(ctx, width, height, params) {
  const {
    templateId,
    gradedCanvases,
    slotTransforms,
    preset,
    exif,
    palette,
    layoutOpts,
    dateStampEnabled,
    selectedSlot,
    stickers,
    selectedStickerId,
    isExport,
  } = params;

  const theme = PAPER_THEMES[layoutOpts.paper || 'white'] || PAPER_THEMES.white;
  const fontId = layoutOpts.fontId || 'auto';
  const slotRects = [];
  const primaryExif = exif || { camera: 'KOMA 35MM', displayDate: '2026.12.03', stampDate: "'26 12 03", summaryLine: '35mm  f/2.0  1/250s  ISO 400' };
  const caption = (layoutOpts.caption || '').trim();

  const marginMul = (layoutOpts.marginScale ?? 50) / 50;
  const gapMul = (layoutOpts.gapScale ?? 50) / 50;
  const userRadius = ((layoutOpts.cornerRadius ?? 0) / 100) * Math.min(width, height) * 0.065;

  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.clearRect(0, 0, width, height);

  if (templateId === 'full') {
    const pad = Math.round(Math.min(width, height) * 0.045 * Math.max(0, marginMul - 1));
    if (pad > 0) {
      ctx.fillStyle = theme.card;
      ctx.fillRect(0, 0, width, height);
    }
    const rect = { index: 0, x: pad, y: pad, w: width - pad * 2, h: height - pad * 2, angle: 0 };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], userRadius);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);
  } else if (templateId === 'zine-cover') {
    // Japanese independent zine / photo journal cover (Kinfolk / BRUTUS minimal print aesthetic)
    ctx.fillStyle = theme.card;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.022);

    const padX = width * 0.075 * Math.max(0.45, marginMul);
    const headerH = height * 0.165;
    const footerH = height * 0.115;

    // Top issue hairline & masthead
    ctx.strokeStyle = `${theme.ink}28`;
    ctx.lineWidth = Math.max(1, width * 0.0014);
    ctx.beginPath();
    ctx.moveTo(padX, height * 0.062);
    ctx.lineTo(width - padX, height * 0.062);
    ctx.stroke();

    ctx.fillStyle = theme.muted;
    ctx.textBaseline = 'bottom';
    setTemplateFont(ctx, fontId, 'mono', width * 0.019, 500);
    ctx.textAlign = 'left';
    ctx.fillText('ISSUE NO. 04', padX, height * 0.054);
    ctx.textAlign = 'right';
    ctx.fillText(primaryExif.displayDate, width - padX, height * 0.054);

    // Editorial serif title
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'gallery', width * 0.052, 500);
    ctx.fillText(caption || 'KOMA JOURNAL', width / 2, height * 0.118, width - padX * 2);

    const rect = {
      index: 0,
      x: padX,
      y: headerH,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - headerH - footerH),
      angle: 0,
    };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], userRadius);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    // Quiet colophon footer
    const footY = rect.y + rect.h + footerH * 0.50;
    ctx.fillStyle = theme.muted;
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'editorial', width * 0.022, 400);
    ctx.textAlign = 'left';
    ctx.fillText(`Photographed on ${preset.name}`, padX, footY, (width - padX * 2) * 0.58);
    setTemplateFont(ctx, fontId, 'mono', width * 0.019, 500);
    ctx.textAlign = 'right';
    ctx.fillText(primaryExif.focalLength + ' · ' + primaryExif.fNumber, width - padX, footY, (width - padX * 2) * 0.38);
  } else if (templateId === 'museum-mat') {
    // Wide gallery museum mat board with delicate recessed bevel cut & placard
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.024);

    const padX = width * 0.145 * Math.max(0.4, marginMul);
    const padTop = height * 0.135 * Math.max(0.4, marginMul);
    const padBot = height * 0.185 * Math.max(0.4, marginMul);
    const rect = {
      index: 0,
      x: padX,
      y: padTop,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - padTop - padBot),
      angle: 0,
    };

    // Subtle recessed mat-board bevel shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = width * 0.018;
    ctx.shadowOffsetY = width * 0.004;
    ctx.fillStyle = theme.card;
    ctx.fillRect(rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6);
    ctx.restore();

    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], userRadius);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    // Subtle beveled mat border
    ctx.strokeStyle = `${theme.ink}22`;
    ctx.lineWidth = Math.max(1, width * 0.0016);
    ctx.strokeRect(rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2);

    // Small gallery exhibition placard bottom-right
    const labelY = rect.y + rect.h + padBot * 0.44;
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'editorial', width * 0.024, 500);
    ctx.fillText(caption || `Untitled · ${preset.name}`, rect.x + rect.w, labelY, rect.w);

    ctx.fillStyle = theme.muted;
    setTemplateFont(ctx, fontId, 'mono', width * 0.017, 400);
    ctx.fillText(`Archival Print  /  ${primaryExif.displayDate}`, rect.x + rect.w, labelY + width * 0.032, rect.w);
  } else if (templateId === 'cinema-trio') {
    // 3-frame vertical widescreen cinema storyboard (ultra-clean thin borders, 0px corners)
    ctx.fillStyle = layoutOpts.paper === 'black' ? '#101114' : theme.card;
    ctx.fillRect(0, 0, width, height);

    const padX = Math.round(width * 0.022 * marginMul);
    const gap = Math.round(Math.min(width, height) * 0.015 * gapMul);
    const cellW = Math.max(40, width - padX * 2);

    const padY = padX;
    const cellH = Math.max(30, Math.round((height - padY * 2 - gap * 2) / 3));
    for (let i = 0; i < 3; i++) {
      const r = { index: i, x: padX, y: padY + i * (cellH + gap), w: cellW, h: cellH, angle: 0 };
      drawCoverImage(ctx, gradedCanvases[i], r, slotTransforms[i], userRadius);
      if (dateStampEnabled && i === 2 && gradedCanvases[i]) drawDateStamp(ctx, r, primaryExif.stampDate);
      slotRects.push(r);
    }

    if (caption) {
      const last = slotRects[2];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = Math.max(4, width * 0.01);
      ctx.shadowOffsetY = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      setTemplateFont(ctx, fontId, 'cinema', width * 0.030, 500);
      ctx.fillText(caption, width / 2, last.y + last.h - cellH * 0.07, cellW * 0.88);
      ctx.restore();
    }
  } else if (templateId === 'quad-grid') {
    // Minimal clean 2x2 editorial grid (no heavy photobooth footer)
    ctx.fillStyle = layoutOpts.paper === 'black' ? '#101114' : theme.card;
    ctx.fillRect(0, 0, width, height);
    const pad = Math.round(Math.min(width, height) * 0.028 * marginMul);
    const gap = Math.round(Math.min(width, height) * 0.018 * gapMul);
    const cellW = Math.max(30, (width - pad * 2 - gap) / 2);
    const cellH = Math.max(30, (height - pad * 2 - gap) / 2);
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const r = {
        index: i,
        x: pad + col * (cellW + gap),
        y: pad + row * (cellH + gap),
        w: cellW,
        h: cellH,
        angle: 0,
      };
      drawCoverImage(ctx, gradedCanvases[i], r, slotTransforms[i], userRadius);
      slotRects.push(r);
    }
    if (dateStampEnabled && gradedCanvases[3]) drawDateStamp(ctx, slotRects[3], primaryExif.stampDate);
  } else if (templateId === 'freestyle') {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.028);

    const frameStyle = layoutOpts.freeFrame || 'white';
    const loadedCount = gradedCanvases.filter(Boolean).length;
    const renderCount = Math.max(1, loadedCount);
    const tapeColors = ['#CDBFA7', '#8EA396', '#D4B88B', '#B89E9A', '#8DA3B0', '#C49A7C'];

    const order = [];
    for (let i = 0; i < renderCount; i++) {
      const tr = slotTransforms[i] || {};
      const def = defaultFreeItem(i, renderCount);
      order.push({
        index: i,
        fx: tr.fx ?? def.fx,
        fy: tr.fy ?? def.fy,
        scale: Math.max(0.24, Math.min(1.5, (tr.scale ?? def.scale) * (tr.zoom || 1))),
        rot: (tr.rot ?? def.rot) + (tr.rotation || 0),
        z: tr.z ?? def.z,
      });
    }
    order.sort((a, b) => a.z - b.z);

    for (const item of order) {
      const img = gradedCanvases[item.index];
      const imgRatio = img ? Math.max(0.6, Math.min(1.75, img.width / img.height)) : 0.85;
      const baseW = width * item.scale;
      const photoW = baseW;
      const photoH = baseW / imgRatio;
      const cx = item.fx * width;
      const cy = item.fy * height;
      const angleRad = (item.rot * Math.PI) / 180;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleRad);

      const border = frameStyle === 'none'
        ? 0
        : Math.max(6, photoW * (0.045 * Math.max(0.35, marginMul)));
      const chin = frameStyle === 'polaroid' ? photoW * 0.20 : border;

      if (frameStyle !== 'none') {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.26)';
        ctx.shadowBlur = width * 0.036;
        ctx.shadowOffsetY = height * 0.012;
        ctx.fillStyle = frameStyle === 'polaroid' ? '#FCFBF8' : '#FFFFFF';
        roundRectPath(
          ctx,
          -photoW / 2 - border,
          -photoH / 2 - border,
          photoW + border * 2,
          photoH + border + chin,
          Math.max(userRadius * 0.4, width * 0.004)
        );
        ctx.fill();
        ctx.restore();
      }

      const localRect = { x: -photoW / 2, y: -photoH / 2, w: photoW, h: photoH };
      drawCoverImage(ctx, img, localRect, { zoom: 1, panX: 0, panY: 0, rotation: 0 }, userRadius);

      if (frameStyle === 'polaroid') {
        ctx.fillStyle = '#38342F';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        setTemplateFont(ctx, fontId, 'handwriting', photoW * 0.064, 500);
        ctx.fillText(primaryExif.displayDate, 0, photoH / 2 + chin * 0.52, photoW);
      } else if (frameStyle === 'tape') {
        drawWashiTape(ctx, 0, -photoH / 2 - border * 0.55, photoW * 0.44, width * 0.042, -0.05, tapeColors[item.index % tapeColors.length], item.index % 2 === 0);
      }

      ctx.restore();

      slotRects.push({
        index: item.index,
        x: cx - photoW / 2 - border,
        y: cy - photoH / 2 - border,
        w: photoW + border * 2,
        h: photoH + border + chin,
        angle: angleRad,
        isFreestyle: true,
      });
    }

    if (caption) {
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      setTemplateFont(ctx, fontId, 'editorial', width * 0.034, 500);
      ctx.fillText(caption, width / 2, height * 0.955, width * 0.88);
    }
  } else if (templateId === 'cinema-stack') {
    ctx.fillStyle = layoutOpts.paper === 'black' ? '#101114' : theme.card;
    ctx.fillRect(0, 0, width, height);

    const padX = Math.round(width * 0.021 * marginMul);
    const gap = Math.round(Math.min(width, height) * 0.016 * gapMul);
    const cellW = Math.max(40, width - padX * 2);

    let cellH;
    let startY;
    if (height / width > 1.45) {
      cellH = Math.round(cellW / 1.56);
      const totalH = cellH * 2 + gap;
      startY = Math.round((height - totalH) / 2);
    } else {
      const padY = padX;
      cellH = Math.max(40, Math.round((height - padY * 2 - gap) / 2));
      startY = padY;
    }

    const r0 = { index: 0, x: padX, y: startY, w: cellW, h: cellH, angle: 0 };
    const r1 = { index: 1, x: padX, y: startY + cellH + gap, w: cellW, h: cellH, angle: 0 };
    drawCoverImage(ctx, gradedCanvases[0], r0, slotTransforms[0], userRadius);
    drawCoverImage(ctx, gradedCanvases[1], r1, slotTransforms[1], userRadius);
    if (dateStampEnabled && gradedCanvases[1]) drawDateStamp(ctx, r1, primaryExif.stampDate);
    slotRects.push(r0, r1);

    if (caption) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = Math.max(4, width * 0.01);
      ctx.shadowOffsetY = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      setTemplateFont(ctx, fontId, 'cinema', width * 0.030, 500);
      ctx.fillText(caption, width / 2, r1.y + r1.h - cellH * 0.055, cellW * 0.88);
      ctx.restore();
    }
  } else if (templateId === 'polaroid') {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.025);

    const cardPadX = width * 0.08 * Math.max(0.25, marginMul);
    const cardPadY = height * 0.07 * Math.max(0.25, marginMul);
    const cw = width - cardPadX * 2;
    const ch = height - cardPadY * 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.20)';
    ctx.shadowBlur = width * 0.05;
    ctx.shadowOffsetY = height * 0.014;
    ctx.fillStyle = theme.card;
    roundRectPath(ctx, cardPadX, cardPadY, cw, ch, width * 0.010);
    ctx.fill();
    ctx.restore();

    const innerPad = cw * 0.065;
    const chinH = ch * 0.21;
    const rect = {
      index: 0,
      x: cardPadX + innerPad,
      y: cardPadY + innerPad,
      w: cw - innerPad * 2,
      h: ch - innerPad - chinH,
      angle: 0,
    };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], Math.max(2, userRadius));
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    const chinCenterY = rect.y + rect.h + chinH * 0.52;
    const maxTextW = cw - innerPad * 2;
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const noteText = caption || `${preset.name}  ·  ${primaryExif.displayDate}`;
    setTemplateFont(ctx, fontId, 'handwriting', width * 0.034, 500);
    ctx.fillText(noteText, width / 2, chinCenterY - (caption ? width * 0.014 : 0), maxTextW);
    if (caption) {
      ctx.fillStyle = theme.muted;
      setTemplateFont(ctx, fontId, 'mono', width * 0.021, 500);
      ctx.fillText(`${preset.shortName} · ${primaryExif.displayDate}`, width / 2, chinCenterY + width * 0.032, maxTextW);
    }
  } else if (templateId === 'camera-exif') {
    ctx.fillStyle = theme.card;
    ctx.fillRect(0, 0, width, height);

    const padX = width * 0.055 * marginMul;
    const padTop = width * 0.055 * marginMul;
    const footerH = height * 0.145;
    const rect = {
      index: 0,
      x: padX,
      y: padTop,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - padTop - footerH),
      angle: 0,
    };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], userRadius);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    const footY = rect.y + rect.h + footerH * 0.52;
    const leftX = Math.max(width * 0.04, padX);
    const rightX = width - leftX;
    const halfW = (rightX - leftX) * 0.48;

    const dotR = width * 0.008;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(leftX + dotR, footY - width * 0.014, dotR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'modern', width * 0.030, 700);
    ctx.fillText(caption || primaryExif.camera, leftX + dotR * 3.2, footY - width * 0.014, halfW - dotR * 3.2);

    ctx.fillStyle = theme.muted;
    setTemplateFont(ctx, fontId, 'mono', width * 0.020, 500);
    ctx.fillText(preset.filmCode, leftX, footY + width * 0.024, halfW);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.ink;
    setTemplateFont(ctx, fontId, 'mono', width * 0.023, 600);
    ctx.fillText(primaryExif.summaryLine, rightX, footY - width * 0.014, halfW);

    ctx.fillStyle = theme.muted;
    setTemplateFont(ctx, fontId, 'mono', width * 0.019, 400);
    ctx.fillText(primaryExif.displayDate, rightX, footY + width * 0.024, halfW);
  } else if (templateId === 'palette') {
    ctx.fillStyle = theme.card;
    ctx.fillRect(0, 0, width, height);

    const padX = width * 0.055 * marginMul;
    const padTop = width * 0.055 * marginMul;
    const footerH = height * 0.19;
    const rect = {
      index: 0,
      x: padX,
      y: padTop,
      w: Math.max(40, width - padX * 2),
      h: Math.max(40, height - padTop - footerH),
      angle: 0,
    };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], userRadius);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    const colors = (palette && palette.length === 5)
      ? palette
      : ['#2c3035', '#58626b', '#8d969c', '#c7baa7', '#eae4d8'];
    const swLeft = Math.max(width * 0.04, padX);
    const swTotalW = width - swLeft * 2;
    const gap = width * 0.022 * Math.max(0.3, gapMul);
    const swatchW = (swTotalW - gap * 4) / 5;
    const swatchH = footerH * 0.36;
    const swatchY = rect.y + rect.h + footerH * 0.22;

    colors.forEach((hex, idx) => {
      const sx = swLeft + idx * (swatchW + gap);
      ctx.fillStyle = hex;
      roundRectPath(ctx, sx, swatchY, swatchW, swatchH, width * 0.008);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = theme.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      setTemplateFont(ctx, fontId, 'mono', width * 0.017, 500);
      ctx.fillText(hex.toUpperCase(), sx + swatchW / 2, swatchY + swatchH + footerH * 0.08, swatchW);
    });

    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    setTemplateFont(ctx, fontId, 'mono', width * 0.018, 500);
    ctx.fillText(`${preset.filmCode}  ·  ${primaryExif.displayDate}`, swLeft + swTotalW, height - width * 0.024, swTotalW);
  } else if (templateId === 'blur-card') {
    if (gradedCanvases[0]) {
      ctx.save();
      ctx.filter = `blur(${Math.round(width * 0.032)}px) brightness(0.55) saturate(1.1)`;
      const bleed = width * 0.08;
      drawCoverImage(ctx, gradedCanvases[0], { x: -bleed, y: -bleed, w: width + bleed * 2, h: height + bleed * 2 }, { zoom: 1.05, panX: 0, panY: 0 });
      ctx.restore();
    } else {
      ctx.fillStyle = '#181a1e';
      ctx.fillRect(0, 0, width, height);
    }

    const cardScale = 0.88 - 0.10 * marginMul;
    const cardW = width * Math.max(0.56, Math.min(0.88, cardScale));
    const cardH = Math.min(height * 0.66, cardW * 1.2);
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2 - height * 0.035;
    const border = width * 0.022;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = width * 0.07;
    ctx.shadowOffsetY = height * 0.025;
    ctx.fillStyle = '#FBFBF9';
    roundRectPath(ctx, cardX - border, cardY - border, cardW + border * 2, cardH + border * 2, Math.max(width * 0.014, userRadius));
    ctx.fill();
    ctx.restore();

    const rect = { index: 0, x: cardX, y: cardY, w: cardW, h: cardH, angle: 0 };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0], Math.max(width * 0.005, userRadius * 0.8));
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    const textY = cardY + cardH + border + height * 0.055;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'editorial', width * 0.031, 500);
    ctx.fillText(caption || preset.name, width / 2, textY, width * 0.86);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.66)';
    setTemplateFont(ctx, fontId, 'mono', width * 0.020, 500);
    ctx.fillText(`${primaryExif.summaryLine}  ·  ${primaryExif.displayDate}`, width / 2, textY + height * 0.034, width * 0.88);
  } else if (templateId === 'viewfinder') {
    const rect = { index: 0, x: 0, y: 0, w: width, h: height, angle: 0 };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0]);
    slotRects.push(rect);

    ctx.save();
    const hudPadX = width * 0.065;
    const hudPadY = height * 0.065;
    const lw = Math.max(2, width * 0.004);
    const arm = width * 0.065;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = lw;

    const corners = [
      [hudPadX, hudPadY, 1, 1],
      [width - hudPadX, hudPadY, -1, 1],
      [hudPadX, height - hudPadY - height * 0.05, 1, -1],
      [width - hudPadX, height - hudPadY - height * 0.05, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * arm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * arm, cy);
      ctx.stroke();
    }

    const midX = width / 2;
    const midY = height / 2 - height * 0.02;
    const r = width * 0.058;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = Math.max(1.5, width * 0.0025);
    ctx.beginPath();
    ctx.arc(midX, midY, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(midX - r * 1.45, midY);
    ctx.lineTo(midX - r * 0.35, midY);
    ctx.moveTo(midX + r * 0.35, midY);
    ctx.lineTo(midX + r * 1.45, midY);
    ctx.moveTo(midX, midY - r * 1.45);
    ctx.lineTo(midX, midY - r * 0.35);
    ctx.moveTo(midX, midY + r * 0.35);
    ctx.lineTo(midX, midY + r * 1.45);
    ctx.stroke();

    const hudFont = Math.round(width * 0.027);
    ctx.font = `600 ${hudFont}px ui-monospace, "SF Mono", monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#E84A3C';
    ctx.beginPath();
    ctx.arc(hudPadX + width * 0.015, hudPadY + hudFont * 0.52, width * 0.009, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText(`AF-S  ${preset.shortName}`, hudPadX + width * 0.036, hudPadY, width * 0.55);

    ctx.textAlign = 'right';
    ctx.fillText(primaryExif.stampDate, width - hudPadX, hudPadY, width * 0.35);

    const barH = height * 0.068;
    ctx.fillStyle = 'rgba(8, 10, 11, 0.72)';
    ctx.fillRect(0, height - barH, width, barH);
    ctx.shadowColor = 'rgba(80, 255, 140, 0.65)';
    ctx.shadowBlur = width * 0.014;
    ctx.fillStyle = '#6CF79F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(width * 0.028)}px ui-monospace, "SF Mono", monospace`;
    ctx.fillText(`${primaryExif.fNumber.toUpperCase()}   ${primaryExif.exposureTime.toUpperCase()}   ${primaryExif.iso}   [36]`, width / 2, height - barH / 2, width * 0.92);
    ctx.restore();
  } else if (templateId === 'carousel-split') {
    const slices = layoutOpts.carouselSlices === 3 ? 3 : 2;
    const rect = { index: 0, x: 0, y: 0, w: width, h: height, angle: 0 };
    drawCoverImage(ctx, gradedCanvases[0], rect, slotTransforms[0]);
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, rect, primaryExif.stampDate);
    slotRects.push(rect);

    if (!isExport) {
      ctx.save();
      const sliceW = width / slices;
      ctx.strokeStyle = 'rgba(216, 150, 72, 0.85)';
      ctx.lineWidth = Math.max(2, width * 0.003);
      ctx.setLineDash([10, 8]);
      for (let i = 1; i < slices; i++) {
        ctx.beginPath();
        ctx.moveTo(sliceW * i, 0);
        ctx.lineTo(sliceW * i, height);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      const badgeFont = Math.max(16, Math.round(height * 0.032));
      ctx.font = `700 ${badgeFont}px ui-monospace, "SF Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < slices; i++) {
        const bx = sliceW * i + sliceW / 2;
        const by = height * 0.06;
        ctx.fillStyle = 'rgba(14, 15, 18, 0.78)';
        roundRectPath(ctx, bx - badgeFont * 1.4, by - badgeFont * 0.72, badgeFont * 2.8, badgeFont * 1.44, 999);
        ctx.fill();
        ctx.fillStyle = '#D89648';
        ctx.fillText(`${i + 1}/${slices}`, bx, by);
      }
      ctx.restore();
    }
  } else if (templateId === 'split-duo') {
    ctx.fillStyle = theme.card;
    ctx.fillRect(0, 0, width, height);
    const pad = Math.min(width, height) * 0.045 * marginMul;
    const gap = Math.min(width, height) * 0.025 * gapMul;
    const vertical = layoutOpts.duoDirection === 'vertical';

    if (vertical) {
      const sw = Math.max(40, width - pad * 2);
      const sh = Math.max(40, (height - pad * 2 - gap) / 2);
      const r0 = { index: 0, x: pad, y: pad, w: sw, h: sh, angle: 0 };
      const r1 = { index: 1, x: pad, y: pad + sh + gap, w: sw, h: sh, angle: 0 };
      drawCoverImage(ctx, gradedCanvases[0], r0, slotTransforms[0], userRadius);
      drawCoverImage(ctx, gradedCanvases[1], r1, slotTransforms[1], userRadius);
      slotRects.push(r0, r1);
    } else {
      const sw = Math.max(40, (width - pad * 2 - gap) / 2);
      const sh = Math.max(40, height - pad * 2);
      const r0 = { index: 0, x: pad, y: pad, w: sw, h: sh, angle: 0 };
      const r1 = { index: 1, x: pad + sw + gap, y: pad, w: sw, h: sh, angle: 0 };
      drawCoverImage(ctx, gradedCanvases[0], r0, slotTransforms[0], userRadius);
      drawCoverImage(ctx, gradedCanvases[1], r1, slotTransforms[1], userRadius);
      slotRects.push(r0, r1);
    }
    if (dateStampEnabled && gradedCanvases[1]) drawDateStamp(ctx, slotRects[1], primaryExif.stampDate);
  } else if (templateId === 'polaroid-scatter') {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.032);

    const cardW = width * 0.56;
    const cardH = cardW * 1.22;
    const cards = [
      { idx: 0, cx: width * 0.37, cy: height * 0.34, angle: -0.095, label: primaryExif.displayDate },
      { idx: 1, cx: width * 0.63, cy: height * 0.65, angle: 0.082, label: caption || preset.shortName },
    ];

    for (const c of cards) {
      const extraRad = (((slotTransforms[c.idx]?.rotation) || 0) * Math.PI) / 180;
      const finalAngle = c.angle + extraRad;
      ctx.save();
      ctx.translate(c.cx, c.cy);
      ctx.rotate(finalAngle);

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
      ctx.shadowBlur = width * 0.045;
      ctx.shadowOffsetY = height * 0.015;
      ctx.fillStyle = '#FCFBF8';
      roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, width * 0.008);
      ctx.fill();
      ctx.restore();

      const innerPad = cardW * 0.065;
      const chinH = cardH * 0.21;
      const localRect = {
        x: -cardW / 2 + innerPad,
        y: -cardH / 2 + innerPad,
        w: cardW - innerPad * 2,
        h: cardH - innerPad - chinH,
      };
      drawCoverImage(ctx, gradedCanvases[c.idx], localRect, { ...slotTransforms[c.idx], rotation: 0 }, Math.max(2, userRadius * 0.5));

      ctx.fillStyle = '#3A3631';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setTemplateFont(ctx, fontId, 'handwriting', cardW * 0.054, 500);
      ctx.fillText(c.label, 0, localRect.y + localRect.h + chinH * 0.52, localRect.w);

      ctx.restore();
      slotRects.push({
        index: c.idx,
        x: c.cx - localRect.w / 2,
        y: c.cy - cardH / 2 + innerPad,
        w: localRect.w,
        h: localRect.h,
        angle: finalAngle,
      });
    }
  } else if (templateId === 'editorial-trio') {
    ctx.fillStyle = theme.card;
    ctx.fillRect(0, 0, width, height);
    const pad = Math.min(width, height) * 0.045 * marginMul;
    const gap = Math.min(width, height) * 0.022 * gapMul;
    const innerW = Math.max(60, width - pad * 2);
    const innerH = Math.max(60, height - pad * 2);

    if (width >= height) {
      const leftW = innerW * 0.58;
      const rightW = innerW - leftW - gap;
      const rightH = (innerH - gap) / 2;
      slotRects.push(
        { index: 0, x: pad, y: pad, w: leftW, h: innerH, angle: 0 },
        { index: 1, x: pad + leftW + gap, y: pad, w: rightW, h: rightH, angle: 0 },
        { index: 2, x: pad + leftW + gap, y: pad + rightH + gap, w: rightW, h: rightH, angle: 0 }
      );
    } else {
      const topH = innerH * 0.58;
      const botH = innerH - topH - gap;
      const botW = (innerW - gap) / 2;
      slotRects.push(
        { index: 0, x: pad, y: pad, w: innerW, h: topH, angle: 0 },
        { index: 1, x: pad, y: pad + topH + gap, w: botW, h: botH, angle: 0 },
        { index: 2, x: pad + botW + gap, y: pad + topH + gap, w: botW, h: botH, angle: 0 }
      );
    }
    slotRects.forEach((r) => drawCoverImage(ctx, gradedCanvases[r.index], r, slotTransforms[r.index], userRadius));
    if (dateStampEnabled && gradedCanvases[0]) drawDateStamp(ctx, slotRects[0], primaryExif.stampDate);
  } else if (templateId === 'film-strip') {
    ctx.fillStyle = '#0F1012';
    ctx.fillRect(0, 0, width, height);

    const railW = width * 0.125;
    const frameX = railW + width * 0.02;
    const frameW = width - frameX * 2;
    const topMargin = height * 0.04;
    const gap = height * 0.028 * Math.max(0.3, gapMul);
    const frameH = (height - topMargin * 2 - gap * 2) / 3;

    const holeW = railW * 0.44;
    const holeH = height * 0.024;
    const holeStep = height * 0.052;
    ctx.fillStyle = '#25272C';
    for (let y = height * 0.02; y < height - holeH; y += holeStep) {
      roundRectPath(ctx, (railW - holeW) / 2, y, holeW, holeH, holeW * 0.22);
      ctx.fill();
      roundRectPath(ctx, width - railW + (railW - holeW) / 2, y, holeW, holeH, holeW * 0.22);
      ctx.fill();
    }

    ctx.save();
    ctx.fillStyle = '#D89648';
    ctx.font = `700 ${Math.max(12, Math.round(width * 0.021))}px ui-monospace, "SF Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const frames = ['34A', '35A', '36A'];
    for (let i = 0; i < 3; i++) {
      const fy = topMargin + i * (frameH + gap);
      const rect = { index: i, x: frameX, y: fy, w: frameW, h: frameH, angle: 0 };
      drawCoverImage(ctx, gradedCanvases[i], rect, slotTransforms[i], Math.max(width * 0.008, userRadius));
      if (dateStampEnabled && i === 2 && gradedCanvases[i]) drawDateStamp(ctx, rect, primaryExif.stampDate);
      slotRects.push(rect);

      ctx.save();
      ctx.translate(railW * 0.94, fy + frameH * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(preset.filmCode, 0, 0, frameH * 0.9);
      ctx.restore();

      ctx.save();
      ctx.translate(width - railW * 0.94, fy + frameH * 0.5);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(`▸ ${frames[i]}   ${primaryExif.stampDate}`, 0, 0, frameH * 0.9);
      ctx.restore();
    }
    ctx.restore();
  } else if (templateId === 'washi-scrapbook') {
    ctx.fillStyle = '#F3ECE0';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(130, 114, 92, 0.18)';
    const dotGap = Math.max(18, Math.round(width / 24));
    for (let y = dotGap; y < height; y += dotGap) {
      for (let x = dotGap; x < width; x += dotGap) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, width * 0.0014), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const items = [
      { idx: 0, cx: width * 0.34, cy: height * 0.25, w: width * 0.48, h: height * 0.32, angle: -0.055, tapeColor: '#CDBFA7', striped: true },
      { idx: 1, cx: width * 0.68, cy: height * 0.45, w: width * 0.46, h: height * 0.31, angle: 0.06, tapeColor: '#8EA396', striped: false },
      { idx: 2, cx: width * 0.42, cy: height * 0.72, w: width * 0.56, h: height * 0.27, angle: -0.03, tapeColor: '#D4B88B', striped: true },
    ];

    for (const item of items) {
      const border = width * 0.022;
      const extraRad = (((slotTransforms[item.idx]?.rotation) || 0) * Math.PI) / 180;
      const finalAngle = item.angle + extraRad;
      ctx.save();
      ctx.translate(item.cx, item.cy);
      ctx.rotate(finalAngle);

      ctx.save();
      ctx.shadowColor = 'rgba(42, 32, 18, 0.22)';
      ctx.shadowBlur = width * 0.032;
      ctx.shadowOffsetY = height * 0.01;
      ctx.fillStyle = '#FFFDFA';
      ctx.fillRect(-item.w / 2 - border, -item.h / 2 - border, item.w + border * 2, item.h + border * 2);
      ctx.restore();

      const localRect = { x: -item.w / 2, y: -item.h / 2, w: item.w, h: item.h };
      drawCoverImage(ctx, gradedCanvases[item.idx], localRect, { ...slotTransforms[item.idx], rotation: 0 }, userRadius * 0.5);
      drawWashiTape(ctx, 0, -item.h / 2 - border * 0.6, item.w * 0.42, width * 0.048, -0.06, item.tapeColor, item.striped);
      ctx.restore();

      slotRects.push({
        index: item.idx,
        x: item.cx - item.w / 2,
        y: item.cy - item.h / 2,
        w: item.w,
        h: item.h,
        angle: finalAngle,
      });
    }

    ctx.fillStyle = '#4B3E31';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    setTemplateFont(ctx, fontId, 'handwriting', width * 0.032, 500);
    ctx.fillText(caption || `Field Notes · ${primaryExif.displayDate}`, width / 2, height * 0.93, width * 0.86);
  } else if (templateId === 'photo-booth') {
    const isGrid = layoutOpts.boothMode === '2x2';
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
    drawPaperNoise(ctx, width, height, 0.02);

    if (isGrid) {
      const pad = width * 0.06 * marginMul;
      const gap = width * 0.03 * gapMul;
      const footH = height * 0.13;
      const cellW = Math.max(40, (width - pad * 2 - gap) / 2);
      const cellH = Math.max(40, (height - pad - footH - gap) / 2);
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const r = {
          index: i,
          x: pad + col * (cellW + gap),
          y: pad + row * (cellH + gap),
          w: cellW,
          h: cellH,
          angle: 0,
        };
        drawCoverImage(ctx, gradedCanvases[i], r, slotTransforms[i], Math.max(width * 0.006, userRadius));
        slotRects.push(r);
      }
      const footY = height - footH * 0.5;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setTemplateFont(ctx, fontId, 'modern', width * 0.032, 700);
      ctx.fillText(caption || 'KOMA FOUR-CUT', width / 2, footY - height * 0.012, width * 0.86);
      ctx.fillStyle = theme.muted;
      setTemplateFont(ctx, fontId, 'mono', width * 0.019, 500);
      ctx.fillText(`${primaryExif.displayDate}  ·  ${preset.shortName}`, width / 2, footY + height * 0.022, width * 0.86);
    } else {
      const stripW = Math.min(width * 0.62, height * 0.36);
      const stripH = height * 0.92;
      const stripX = (width - stripW) / 2;
      const stripY = (height - stripH) / 2;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = width * 0.05;
      ctx.shadowOffsetY = height * 0.015;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, stripX, stripY, stripW, stripH, width * 0.010);
      ctx.fill();
      ctx.restore();

      const padX = stripW * 0.08 * Math.max(0.35, marginMul);
      const padTop = stripW * 0.08 * Math.max(0.35, marginMul);
      const gap = stripH * 0.018 * gapMul;
      const footH = stripH * 0.115;
      const cellW = Math.max(30, stripW - padX * 2);
      const cellH = Math.max(30, (stripH - padTop - footH - gap * 3) / 4);

      for (let i = 0; i < 4; i++) {
        const r = {
          index: i,
          x: stripX + padX,
          y: stripY + padTop + i * (cellH + gap),
          w: cellW,
          h: cellH,
          angle: 0,
        };
        drawCoverImage(ctx, gradedCanvases[i], r, slotTransforms[i], Math.max(3, userRadius * 0.6));
        slotRects.push(r);
      }

      const footY = stripY + stripH - footH * 0.5;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setTemplateFont(ctx, fontId, 'modern', stripW * 0.065, 700);
      ctx.fillText(caption || 'KOMA BOOTH', width / 2, footY - stripH * 0.012, cellW);
      ctx.fillStyle = theme.muted;
      setTemplateFont(ctx, fontId, 'mono', stripW * 0.042, 500);
      ctx.fillText(primaryExif.displayDate, width / 2, footY + stripH * 0.02, cellW);
    }
  } else if (templateId === 'contact-sheet') {
    ctx.fillStyle = '#0F1012';
    ctx.fillRect(0, 0, width, height);

    const headerH = height * 0.085;
    const footerH = height * 0.065;
    const padX = width * 0.055 * Math.max(0.35, marginMul);
    const gapX = width * 0.036 * Math.max(0.25, gapMul);
    const gapY = height * 0.045 * Math.max(0.45, gapMul);

    ctx.fillStyle = '#D89648';
    setTemplateFont(ctx, fontId, 'mono', width * 0.022, 700);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CONTACT SHEET  //  ${preset.filmCode}`, padX, headerH * 0.55, width * 0.62);

    ctx.fillStyle = '#8C929C';
    ctx.textAlign = 'right';
    ctx.fillText(caption || primaryExif.displayDate, width - padX, headerH * 0.55, width * 0.30);

    const cols = width >= height ? 3 : 2;
    const rows = width >= height ? 2 : 3;
    const gridH = height - headerH - footerH;
    const cellW = (width - padX * 2 - gapX * (cols - 1)) / cols;
    const cellH = (gridH - gapY * (rows - 1)) / rows;
    const pickedSet = new Set(layoutOpts.pickedSlots || []);

    for (let i = 0; i < 6; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const r = {
        index: i,
        x: padX + col * (cellW + gapX),
        y: headerH + row * (cellH + gapY),
        w: cellW,
        h: cellH,
        angle: 0,
      };
      drawCoverImage(ctx, gradedCanvases[i], r, slotTransforms[i], Math.max(2, userRadius * 0.5));
      slotRects.push(r);

      ctx.fillStyle = '#C97B35';
      ctx.font = `600 ${Math.round(width * 0.019)}px ui-monospace, "SF Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`▸ 0${i + 1}A`, r.x, r.y + r.h + gapY * 0.18);

      if (pickedSet.has(i)) {
        drawGreasePencilCircle(ctx, r);
      }
    }

    const spW = width * 0.032;
    const spH = footerH * 0.34;
    ctx.fillStyle = '#25272C';
    for (let x = padX; x < width - padX - spW; x += spW * 1.85) {
      roundRectPath(ctx, x, height - footerH * 0.62, spW, spH, 3);
      ctx.fill();
    }
  }

  if (!isExport && !selectedStickerId && slotRects.length > 0 && selectedSlot >= 0) {
    const sel = slotRects.find((s) => s.index === selectedSlot);
    if (sel && (slotRects.length > 1 || templateId === 'freestyle')) {
      ctx.save();
      ctx.translate(sel.x + sel.w / 2, sel.y + sel.h / 2);
      ctx.rotate(sel.angle || 0);
      ctx.strokeStyle = '#D89648';
      ctx.lineWidth = Math.max(2.5, width * 0.004);
      ctx.strokeRect(-sel.w / 2, -sel.h / 2, sel.w, sel.h);
      ctx.restore();
    }
  }

  const stickerBoxes = renderStickers(
    ctx,
    width,
    height,
    stickers || [],
    selectedStickerId || null,
    primaryExif.displayDate,
    isExport,
    fontId
  );

  ctx.restore();
  return { slotRects, stickerBoxes };
}

export function sliceCarouselCanvas(panoramicCanvas, slices) {
  const sliceW = Math.floor(panoramicCanvas.width / slices);
  const sliceH = panoramicCanvas.height;
  const results = [];
  for (let i = 0; i < slices; i++) {
    const c = document.createElement('canvas');
    c.width = sliceW;
    c.height = sliceH;
    const ctx = c.getContext('2d');
    ctx.drawImage(panoramicCanvas, i * sliceW, 0, sliceW, sliceH, 0, 0, sliceW, sliceH);
    results.push(c);
  }
  return results;
}
