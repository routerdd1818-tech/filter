// Pure-JS Standard Adobe .cube 3D LUT Parser & 2D Strip Texture Packer
// Supports common 17x17x17, 32x32x32, 33x33x33, and 64x64x64 .cube LUTs with safe validation.

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function rgbHex(r, g, b) {
  const h = (n) => Math.max(0, Math.min(255, Math.round(n * 255))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/**
 * Parses a .cube 3D LUT text string into { title, size, data (Uint8Array of size*size*size*4 RGBA), swatches }.
 * Packed as a 2D horizontal strip of width = size*size, height = size (slice B across X, R within slice X, G along Y).
 */
export function parseCubeLut(text, fallbackName = '3D LUT') {
  if (!text || typeof text !== 'string') return null;

  let title = fallbackName.replace(/\.cube$/i, '').trim() || '3D LUT';
  let size = 0;
  let domainMin = [0, 0, 0];
  let domainMax = [1, 1, 1];
  const entries = [];

  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;

    if (line.startsWith('TITLE')) {
      const m = line.match(/^TITLE\s+"?([^"]+)"?/i);
      if (m && m[1].trim()) title = m[1].trim().slice(0, 20);
      continue;
    }
    if (line.startsWith('LUT_3D_SIZE')) {
      const n = parseInt(line.split(/\s+/)[1], 10);
      if (Number.isFinite(n) && n >= 2 && n <= 65) size = n;
      continue;
    }
    if (line.startsWith('DOMAIN_MIN')) {
      const parts = line.split(/\s+/).slice(1, 4).map(Number);
      if (parts.length === 3 && parts.every(Number.isFinite)) domainMin = parts;
      continue;
    }
    if (line.startsWith('DOMAIN_MAX')) {
      const parts = line.split(/\s+/).slice(1, 4).map(Number);
      if (parts.length === 3 && parts.every(Number.isFinite)) domainMax = parts;
      continue;
    }
    // Skip 1D LUT headers or other metadata keywords
    if (/^[A-Z_]+/.test(line)) continue;

    const parts = line.split(/\s+/);
    if (parts.length >= 3) {
      const r = Number(parts[0]);
      const g = Number(parts[1]);
      const b = Number(parts[2]);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        entries.push([r, g, b]);
      }
    }
  }

  const expected = size * size * size;
  if (!size || entries.length < expected) return null;

  // Pack into 2D strip: width = size * size, height = size
  // Standard .cube ordering: R changes fastest, then G, then B slowest.
  // In 2D strip (x = b * size + r, y = g): index = (g * (size * size) + (b * size + r)) * 4
  const width = size * size;
  const height = size;
  const rgba = new Uint8Array(width * height * 4);
  const spanR = Math.max(0.0001, domainMax[0] - domainMin[0]);
  const spanG = Math.max(0.0001, domainMax[1] - domainMin[1]);
  const spanB = Math.max(0.0001, domainMax[2] - domainMin[2]);

  let idx = 0;
  for (let b = 0; b < size; b++) {
    for (let g = 0; g < size; g++) {
      for (let r = 0; r < size; r++) {
        const [vr, vg, vb] = entries[idx++];
        const nr = clamp01((vr - domainMin[0]) / spanR);
        const ng = clamp01((vg - domainMin[1]) / spanG);
        const nb = clamp01((vb - domainMin[2]) / spanB);
        const px = (g * width + (b * size + r)) * 4;
        rgba[px] = Math.round(nr * 255);
        rgba[px + 1] = Math.round(ng * 255);
        rgba[px + 2] = Math.round(nb * 255);
        rgba[px + 3] = 255;
      }
    }
  }

  // Derive 3 representative tone swatches by sampling shadow / mid / highlight gray points in the LUT
  const sampleAt = (t) => {
    const c = Math.round(t * (size - 1));
    const px = (c * width + (c * size + c)) * 4;
    return rgbHex(rgba[px] / 255, rgba[px + 1] / 255, rgba[px + 2] / 255);
  };

  return {
    title,
    size,
    width,
    height,
    rgba,
    swatches: [sampleAt(0.18), sampleAt(0.5), sampleAt(0.86)],
  };
}

/**
 * Software trilinear 3D LUT lookup for Canvas 2D fallback parity.
 */
export function applyLutSample2D(r, g, b, lut) {
  const size = lut.size;
  const maxI = size - 1;
  const width = size * size;
  const d = lut.rgba;

  const fr = clamp01(r) * maxI;
  const fg = clamp01(g) * maxI;
  const fb = clamp01(b) * maxI;

  const r0 = Math.floor(fr);
  const g0 = Math.floor(fg);
  const b0 = Math.floor(fb);
  const r1 = Math.min(maxI, r0 + 1);
  const g1 = Math.min(maxI, g0 + 1);
  const b1 = Math.min(maxI, b0 + 1);

  const dr = fr - r0;
  const dg = fg - g0;
  const db = fb - b0;

  const fetch = (ri, gi, bi) => {
    const p = (gi * width + (bi * size + ri)) * 4;
    return [d[p] / 255, d[p + 1] / 255, d[p + 2] / 255];
  };

  const mix3 = (a, b3, t) => [
    a[0] + (b3[0] - a[0]) * t,
    a[1] + (b3[1] - a[1]) * t,
    a[2] + (b3[2] - a[2]) * t,
  ];

  const c000 = fetch(r0, g0, b0);
  const c100 = fetch(r1, g0, b0);
  const c010 = fetch(r0, g1, b0);
  const c110 = fetch(r1, g1, b0);
  const c001 = fetch(r0, g0, b1);
  const c101 = fetch(r1, g0, b1);
  const c011 = fetch(r0, g1, b1);
  const c111 = fetch(r1, g1, b1);

  const c00 = mix3(c000, c100, dr);
  const c10 = mix3(c010, c110, dr);
  const c01 = mix3(c001, c101, dr);
  const c11 = mix3(c011, c111, dr);
  const c0 = mix3(c00, c10, dg);
  const c1 = mix3(c01, c11, dg);
  return mix3(c0, c1, db);
}
