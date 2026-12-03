// Local Auto-Color Analyzer (Histogram Exposure + Contrast + Guarded Gray-World WB)
// and Dominant 5-Color Palette Extractor for the Color Palette Frame

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function sampleImageData(source, maxDim) {
  const sw = source.naturalWidth || source.videoWidth || source.width;
  const sh = source.naturalHeight || source.videoHeight || source.height;
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * scale));
  const h = Math.max(1, Math.round(sh * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

/**
 * Pure computation from raw RGBA ImageData so it can be unit-tested directly
 * without needing DOM images.
 */
export function analyzePixels(data) {
  const hist = new Uint32Array(256);
  const totalPixels = Math.floor(data.length / 4);
  if (totalPixels === 0) {
    return { exposure: 0, contrast: 0, wbR: 1, wbG: 1, wbB: 1, stats: { p02: 0, p50: 0.5, p98: 1 } };
  }

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let wbCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    hist[lum < 0 ? 0 : lum > 255 ? 255 : lum]++;

    // Exclude near-black & clipped highlight pixels for clean white balance estimation
    if (lum >= 20 && lum <= 235) {
      sumR += r;
      sumG += g;
      sumB += b;
      wbCount++;
    }
  }

  const percentile = (ratio) => {
    const target = totalPixels * ratio;
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i / 255;
    }
    return 1;
  };

  const p02 = percentile(0.02);
  const p50 = percentile(0.50);
  const p98 = percentile(0.98);

  // 1. Soft Auto Exposure toward natural 0.48 midpoint, protecting bright skies
  let exposure = 0;
  if (p50 < 0.44) {
    exposure = (0.46 - p50) * 1.45;
  } else if (p50 > 0.54) {
    exposure = (0.52 - p50) * 1.35;
  }
  if (exposure > 0 && p98 > 0.94) {
    exposure *= clamp(1 - (p98 - 0.94) * 10, 0.25, 1);
  }
  exposure = clamp(exposure, -0.55, 0.65);

  // 2. Adaptive Contrast only when image is flat/hazy
  const dynamicSpan = p98 - p02;
  let contrast = 0;
  if (dynamicSpan < 0.72) {
    contrast = clamp((0.72 - dynamicSpan) * 0.55, 0, 0.22);
  }

  // 3. Guarded Gray-World White Balance (55% damping, max ±12% gain)
  let wbR = 1;
  let wbG = 1;
  let wbB = 1;
  if (wbCount > totalPixels * 0.05) {
    const avgR = sumR / wbCount;
    const avgG = sumG / wbCount;
    const avgB = sumB / wbCount;
    const gray = (avgR + avgG + avgB) / 3;
    if (gray > 10 && avgR > 1 && avgG > 1 && avgB > 1) {
      const rawR = gray / avgR;
      const rawG = gray / avgG;
      const rawB = gray / avgB;
      wbR = clamp(1 + (rawR - 1) * 0.55, 0.88, 1.12);
      wbG = clamp(1 + (rawG - 1) * 0.55, 0.92, 1.08);
      wbB = clamp(1 + (rawB - 1) * 0.55, 0.88, 1.12);
    }
  }

  return {
    exposure: Number(exposure.toFixed(3)),
    contrast: Number(contrast.toFixed(3)),
    wbR: Number(wbR.toFixed(4)),
    wbG: Number(wbG.toFixed(4)),
    wbB: Number(wbB.toFixed(4)),
    stats: { p02, p50, p98 },
  };
}

export function analyzeImage(source) {
  const imageData = sampleImageData(source, 256);
  return analyzePixels(imageData.data);
}

function rgbToHex(r, g, b) {
  const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/**
 * Deterministic k-means dominant palette extractor (5 representative colors)
 */
export function extractPalette(source, k = 5) {
  const { data } = sampleImageData(source, 72);
  const samples = [];
  for (let i = 0; i < data.length; i += 8) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 128) continue;
    samples.push([r, g, b]);
  }
  if (samples.length < k) {
    return ['#2b2e33', '#5c6670', '#8f989e', '#c7bca8', '#eae5dc'].slice(0, k);
  }

  // Deterministic spread initialization (sorted by luminance quantiles)
  const byLum = [...samples].sort(
    (a, b) => (0.21 * a[0] + 0.72 * a[1] + 0.07 * a[2]) - (0.21 * b[0] + 0.72 * b[1] + 0.07 * b[2])
  );
  const centroids = [];
  for (let c = 0; c < k; c++) {
    const idx = Math.floor(((c + 0.5) / k) * byLum.length);
    centroids.push([...byLum[idx]]);
  }

  for (let iter = 0; iter < 8; iter++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]);
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      let best = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const dr = p[0] - centroids[c][0];
        const dg = p[1] - centroids[c][1];
        const db = p[2] - centroids[c][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
      sums[best][3] += 1;
    }
    for (let c = 0; c < k; c++) {
      if (sums[c][3] > 0) {
        centroids[c][0] = sums[c][0] / sums[c][3];
        centroids[c][1] = sums[c][1] / sums[c][3];
        centroids[c][2] = sums[c][2] / sums[c][3];
      }
    }
  }

  // Sort dark -> light for clean visual rhythm on the palette frame
  centroids.sort(
    (a, b) => (0.21 * a[0] + 0.72 * a[1] + 0.07 * a[2]) - (0.21 * b[0] + 0.72 * b[1] + 0.07 * b[2])
  );
  return centroids.map(([r, g, b]) => rgbToHex(r, g, b));
}
