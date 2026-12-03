// 11 Mainstream Film Presets (including Fuji Sora 100 & Fuji Mist 200) + Original Mode,
// Light Leak options, Blur modes, Offline Font styles & Custom Preset normalizer.

export const FILM_PRESETS = [
  {
    id: 'original',
    name: '原色自調',
    shortName: 'ORIGINAL',
    filmCode: 'DIGITAL AUTO',
    tag: '自動校色',
    swatches: ['#2b2e34', '#7e8694', '#e3e6ec'],
    exposure: 0.0,
    contrast: 0.0,
    saturation: 0.0,
    warmth: 0.0,
    tint: 0.0,
    fade: 0.0,
    blackPoint: 0.0,
    highlights: 0.0,
    shadows: 0.0,
    shadowTint: [0.0, 0.0, 0.0],
    highlightTint: [0.0, 0.0, 0.0],
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    grain: 0.0,
    vignette: 0.0,
    halation: 0.0,
    clarity: 0.0,
    isBW: false,
  },
  {
    id: 'fuji-sora',
    name: 'Fuji Sora 100',
    shortName: 'SORA 100',
    filmCode: 'FUJI SORA AIR 100',
    tag: '青空清冷富士',
    swatches: ['#1c2d38', '#6b8ea3', '#e8eef2'],
    exposure: -0.06,
    contrast: -0.06,
    saturation: -0.14,
    warmth: -0.16,
    tint: -0.02,
    fade: 0.0,
    blackPoint: 0.045,
    highlights: 0.22,
    shadows: -0.14,
    shadowTint: [-0.025, 0.012, 0.038],
    highlightTint: [-0.008, 0.012, 0.022],
    matrix: [
      0.99, -0.01, 0.02,
      -0.01, 1.02, 0.01,
      -0.01, 0.04, 1.04,
    ],
    grain: 0.12,
    vignette: 0.18,
    halation: 0.0,
    clarity: 0.14,
    isBW: false,
  },
  {
    id: 'fuji-mist',
    name: 'Fuji Mist 200',
    shortName: 'MIST 200',
    filmCode: 'FUJI MIST 200',
    tag: '微富士淡雅冷灰',
    swatches: ['#222c33', '#71828c', '#dfe4e7'],
    exposure: -0.04,
    contrast: 0.08,
    saturation: -0.18,
    warmth: -0.11,
    tint: -0.015,
    fade: 0.012,
    blackPoint: 0.03,
    highlights: 0.16,
    shadows: -0.18,
    shadowTint: [-0.018, 0.010, 0.028],
    highlightTint: [-0.004, 0.008, 0.014],
    matrix: [
      1.00, -0.01, 0.01,
      -0.01, 1.01, 0.01,
      -0.02, 0.03, 1.02,
    ],
    grain: 0.14,
    vignette: 0.16,
    halation: 0.0,
    clarity: 0.12,
    isBW: false,
  },
  {
    id: 'fuji-chrome',
    name: 'Classic Chrome',
    shortName: 'CHROME',
    filmCode: 'FUJI CLASSIC CHROME',
    tag: '富士街拍風景',
    swatches: ['#243138', '#687d82', '#d7d5cc'],
    exposure: -0.04,
    contrast: 0.16,
    saturation: -0.18,
    warmth: -0.04,
    tint: -0.02,
    fade: 0.024,
    blackPoint: 0.0,
    highlights: -0.12,
    shadows: -0.10,
    shadowTint: [-0.02, 0.015, 0.03],
    highlightTint: [0.02, 0.012, -0.015],
    matrix: [
      1.03, -0.02, -0.01,
      -0.01, 1.01, 0.01,
      -0.03, 0.05, 0.96,
    ],
    grain: 0.18,
    vignette: 0.22,
    halation: 0.0,
    clarity: 0.08,
    isBW: false,
  },
  {
    id: 'fuji-neg',
    name: 'Classic Neg',
    shortName: 'C-NEG',
    filmCode: 'FUJI CLASSIC NEG 400',
    tag: '日系街拍人像',
    swatches: ['#1d322c', '#9e5d49', '#e8d9c4'],
    exposure: 0.02,
    contrast: 0.20,
    saturation: -0.04,
    warmth: 0.05,
    tint: -0.03,
    fade: 0.028,
    blackPoint: 0.0,
    highlights: -0.08,
    shadows: -0.06,
    shadowTint: [-0.035, 0.032, 0.024],
    highlightTint: [0.04, 0.02, -0.022],
    matrix: [
      1.08, -0.04, -0.03,
      -0.02, 1.02, 0.02,
      -0.04, 0.06, 0.94,
    ],
    grain: 0.24,
    vignette: 0.24,
    halation: 0.06,
    clarity: 0.06,
    isBW: false,
  },
  {
    id: 'fuji-400h',
    name: 'Fuji Pro 400H',
    shortName: 'PRO 400H',
    filmCode: 'FUJI PRO 400H',
    tag: '清透日系粉彩',
    swatches: ['#465e5b', '#8fb3ab', '#eef2ec'],
    exposure: 0.12,
    contrast: -0.08,
    saturation: -0.08,
    warmth: -0.06,
    tint: -0.04,
    fade: 0.045,
    blackPoint: 0.0,
    highlights: -0.10,
    shadows: 0.14,
    shadowTint: [-0.02, 0.032, 0.028],
    highlightTint: [0.01, 0.02, 0.012],
    matrix: [
      0.99, 0.02, -0.01,
      -0.01, 1.04, 0.01,
      -0.02, 0.05, 1.01,
    ],
    grain: 0.16,
    vignette: 0.12,
    halation: 0.0,
    clarity: -0.04,
    isBW: false,
  },
  {
    id: 'kodak-portra',
    name: 'Portra 400',
    shortName: 'PORTRA',
    filmCode: 'KODAK PORTRA 400',
    tag: '暖調奶油人像',
    swatches: ['#4a3c33', '#c89b79', '#f5e7d3'],
    exposure: 0.08,
    contrast: -0.04,
    saturation: 0.04,
    warmth: 0.11,
    tint: 0.02,
    fade: 0.032,
    blackPoint: 0.0,
    highlights: -0.12,
    shadows: 0.10,
    shadowTint: [0.015, 0.01, -0.01],
    highlightTint: [0.045, 0.026, -0.018],
    matrix: [
      1.05, 0.02, -0.03,
      0.01, 1.01, -0.01,
      -0.03, 0.02, 0.96,
    ],
    grain: 0.20,
    vignette: 0.15,
    halation: 0.05,
    clarity: -0.03,
    isBW: false,
  },
  {
    id: 'kodak-gold',
    name: 'Kodak Gold 200',
    shortName: 'GOLD 200',
    filmCode: 'KODAK GOLD 200',
    tag: '復古暖陽風景',
    swatches: ['#4a3420', '#d69745', '#fae4a8'],
    exposure: 0.04,
    contrast: 0.10,
    saturation: 0.14,
    warmth: 0.20,
    tint: 0.02,
    fade: 0.022,
    blackPoint: 0.0,
    highlights: -0.06,
    shadows: 0.04,
    shadowTint: [0.022, 0.012, -0.02],
    highlightTint: [0.06, 0.038, -0.035],
    matrix: [
      1.09, 0.02, -0.04,
      0.02, 1.02, -0.02,
      -0.05, 0.01, 0.91,
    ],
    grain: 0.28,
    vignette: 0.24,
    halation: 0.10,
    clarity: 0.04,
    isBW: false,
  },
  {
    id: 'polaroid-sx70',
    name: 'Polaroid SX-70',
    shortName: 'SX-70',
    filmCode: 'POLAROID SX-70',
    tag: '拍立得復古感',
    swatches: ['#424a46', '#9ea68c', '#ede4cb'],
    exposure: 0.05,
    contrast: -0.06,
    saturation: -0.14,
    warmth: 0.09,
    tint: -0.04,
    fade: 0.078,
    blackPoint: 0.0,
    highlights: -0.14,
    shadows: 0.12,
    shadowTint: [-0.012, 0.032, 0.022],
    highlightTint: [0.045, 0.032, -0.025],
    matrix: [
      1.02, 0.03, -0.02,
      0.01, 1.03, -0.01,
      -0.04, 0.05, 0.92,
    ],
    grain: 0.22,
    vignette: 0.34,
    halation: 0.08,
    clarity: -0.06,
    isBW: false,
  },
  {
    id: 'ccd-2000s',
    name: 'CCD 2000s',
    shortName: 'CCD-04',
    filmCode: 'DIGITAL CCD 2004',
    tag: '千禧數位冷調',
    swatches: ['#212c38', '#6e94ad', '#e6f2f6'],
    exposure: 0.06,
    contrast: 0.14,
    saturation: 0.08,
    warmth: -0.12,
    tint: -0.04,
    fade: 0.012,
    blackPoint: 0.0,
    highlights: 0.06,
    shadows: -0.04,
    shadowTint: [-0.015, 0.01, 0.038],
    highlightTint: [-0.01, 0.022, 0.032],
    matrix: [
      0.98, -0.01, 0.02,
      -0.01, 1.03, 0.02,
      0.01, 0.04, 1.06,
    ],
    grain: 0.12,
    vignette: 0.16,
    halation: 0.0,
    clarity: 0.18,
    isBW: false,
  },
  {
    id: 'cinestill-800t',
    name: 'CineStill 800T',
    shortName: '800T',
    filmCode: 'CINESTILL 800T',
    tag: '夜景霓虹紅暈',
    swatches: ['#102838', '#2f6d7d', '#ea664b'],
    exposure: 0.0,
    contrast: 0.18,
    saturation: 0.10,
    warmth: -0.18,
    tint: -0.03,
    fade: 0.026,
    blackPoint: 0.0,
    highlights: 0.04,
    shadows: -0.05,
    shadowTint: [-0.04, 0.025, 0.055],
    highlightTint: [0.05, 0.012, -0.015],
    matrix: [
      1.04, -0.03, 0.0,
      -0.02, 1.02, 0.03,
      -0.02, 0.04, 1.08,
    ],
    grain: 0.30,
    vignette: 0.28,
    halation: 0.65,
    clarity: 0.06,
    isBW: false,
  },
  {
    id: 'gr-bw',
    name: 'GR High B&W',
    shortName: 'GR B&W',
    filmCode: 'RICOH GR HI-BW',
    tag: '高反差街拍黑白',
    swatches: ['#0d0d0e', '#636569', '#efefef'],
    exposure: 0.0,
    contrast: 0.36,
    saturation: -1.0,
    warmth: 0.0,
    tint: 0.0,
    fade: 0.018,
    blackPoint: 0.02,
    highlights: 0.05,
    shadows: -0.16,
    shadowTint: [0.0, 0.0, 0.0],
    highlightTint: [0.006, 0.004, 0.0],
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    grain: 0.42,
    vignette: 0.32,
    halation: 0.0,
    clarity: 0.16,
    isBW: true,
  },
];

export const LIGHT_LEAKS = [
  { id: 0, key: 'none', name: '關' },
  { id: 1, key: 'edge-warm', name: '邊緣橘' },
  { id: 2, key: 'corner-amber', name: '角落琥珀' },
  { id: 3, key: 'burn-strip', name: '捲頭燒片' },
];

export const BLUR_MODES = [
  { id: 0, key: 'none', name: '關' },
  { id: 1, key: 'soft-glow', name: '黑柔鏡' },
  { id: 2, key: 'depth-bokeh', name: '景深散景' },
  { id: 3, key: 'full-blur', name: '全圖柔霧' },
];

export const FONT_STYLES = [
  {
    id: 'handwriting',
    name: '手寫楷韻',
    family: '"Bradley Hand", "Kaiti TC", "STKaiti", "BiauKai", Georgia, serif',
    italic: true,
  },
  {
    id: 'editorial',
    name: '雜誌襯線',
    family: '"Songti TC", "STSong", "Noto Serif TC", Georgia, "Times New Roman", serif',
    italic: false,
  },
  {
    id: 'modern',
    name: '極簡無襯',
    family: '-apple-system, BlinkMacSystemFont, "PingFang TC", "Helvetica Neue", sans-serif',
    italic: false,
  },
  {
    id: 'mono',
    name: '底片等寬',
    family: 'ui-monospace, "SF Mono", Menlo, "Courier New", monospace',
    italic: false,
  },
  {
    id: 'typewriter',
    name: '復古打字',
    family: '"American Typewriter", "Courier New", "Songti TC", serif',
    italic: false,
  },
];

function clampNum(v, lo, hi, fallback = 0) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return n < lo ? lo : n > hi ? hi : n;
}

function rgbHex(r, g, b) {
  const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

function deriveSwatches(warmth, isBW, saturation, fade) {
  if (isBW) return ['#141517', '#6c7076', '#ebebee'];
  const sat = 1 + clampNum(saturation, -0.8, 0.6, 0);
  const w = clampNum(warmth, -0.5, 0.5, 0);
  const floor = 28 + clampNum(fade, 0, 0.2, 0) * 180;
  const s1 = rgbHex(floor + w * 28, floor + 8, floor + 14 - w * 32);
  const s2 = rgbHex(126 + w * 62 * sat, 128 + w * 8, 128 - w * 60 * sat);
  const s3 = rgbHex(232 + w * 18, 232 + w * 6, 230 - w * 24);
  return [s1, s2, s3];
}

/**
 * Validates and normalizes a user-created or JSON-imported custom film preset.
 * Guarantees safe finite ranges so invalid JSON never breaks WebGL2 uniforms.
 */
export function normalizeCustomPreset(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').trim().slice(0, 20);
  if (!name) return null;

  const isBW = Boolean(raw.isBW);
  const warmth = clampNum(raw.warmth, -0.5, 0.5, 0);
  const saturation = isBW ? -1.0 : clampNum(raw.saturation, -1.0, 0.6, 0);
  const fade = clampNum(raw.fade, 0.0, 0.2, 0);

  const safeVec3 = (arr, def) => {
    if (!Array.isArray(arr) || arr.length !== 3) return def;
    return arr.map((x) => clampNum(x, -0.15, 0.15, 0));
  };

  const safeMatrix = (arr) => {
    if (!Array.isArray(arr) || arr.length !== 9) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const m = arr.map((x, idx) => clampNum(x, -0.5, 1.5, idx % 4 === 0 ? 1 : 0));
    return m;
  };

  const cleanId = typeof raw.id === 'string' && raw.id.startsWith('custom-')
    ? raw.id.slice(0, 40)
    : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const shortName = String(raw.shortName || name).trim().toUpperCase().slice(0, 10) || 'CUSTOM';
  const filmCode = String(raw.filmCode || `KOMA ${shortName}`).trim().toUpperCase().slice(0, 24);
  const tag = String(raw.tag || '自訂底片檔').trim().slice(0, 12) || '自訂底片檔';

  const swatches = Array.isArray(raw.swatches) && raw.swatches.length === 3 && raw.swatches.every((s) => /^#[0-9a-fA-F]{6}$/.test(s))
    ? raw.swatches
    : deriveSwatches(warmth, isBW, saturation, fade);

  return {
    id: cleanId,
    isCustom: true,
    name,
    shortName,
    filmCode,
    tag,
    swatches,
    exposure: clampNum(raw.exposure, -0.8, 0.8, 0),
    contrast: clampNum(raw.contrast, -0.5, 0.6, 0),
    saturation,
    warmth,
    tint: clampNum(raw.tint, -0.3, 0.3, 0),
    fade,
    blackPoint: clampNum(raw.blackPoint, 0.0, 0.15, 0),
    highlights: clampNum(raw.highlights, -0.4, 0.4, 0),
    shadows: clampNum(raw.shadows, -0.4, 0.4, 0),
    shadowTint: safeVec3(raw.shadowTint, [0, 0, 0]),
    highlightTint: safeVec3(raw.highlightTint, [0, 0, 0]),
    matrix: safeMatrix(raw.matrix),
    grain: clampNum(raw.grain, 0, 1, 0.16),
    vignette: clampNum(raw.vignette, 0, 1, 0.18),
    halation: clampNum(raw.halation, 0, 1, 0),
    clarity: clampNum(raw.clarity, -0.3, 0.4, 0),
    isBW,
    // Optional tune defaults carried inside a custom preset file
    leakMode: Math.round(clampNum(raw.leakMode, 0, 3, 0)),
    leakStrength: clampNum(raw.leakStrength, 0, 1, 0.5),
    blurMode: Math.round(clampNum(raw.blurMode, 0, 3, 0)),
    blurStrength: clampNum(raw.blurStrength, 0, 1, 0.35),
  };
}

export function getPresetById(id, customPresets = []) {
  return (
    customPresets.find((p) => p.id === id) ||
    FILM_PRESETS.find((p) => p.id === id) ||
    FILM_PRESETS[1]
  );
}
