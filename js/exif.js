// Pure-JS zero-dependency EXIF parser (supports JPEG APP1 + HEIC/PNG embedded Exif TIFF blocks)
// Extracts Make, Model, DateTimeOriginal, FocalLength, FNumber, ExposureTime, ISO

function readString(view, offset, length) {
  let out = '';
  for (let i = 0; i < length && offset + i < view.byteLength; i++) {
    const c = view.getUint8(offset + i);
    if (c === 0) break;
    out += String.fromCharCode(c);
  }
  return out.trim();
}

function readRational(view, offset, little) {
  if (offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, little);
  const den = view.getUint32(offset + 4, little);
  if (!den) return null;
  return num / den;
}

function parseIFD(view, tiffStart, ifdOffset, little) {
  const tags = {};
  const start = tiffStart + ifdOffset;
  if (start + 2 > view.byteLength) return tags;
  const count = view.getUint16(start, little);
  if (count > 256) return tags;
  for (let i = 0; i < count; i++) {
    const entry = start + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, little);
    const type = view.getUint16(entry + 2, little);
    const numValues = view.getUint32(entry + 4, little);
    const valueOffsetField = entry + 8;

    if (type === 2) {
      const strOffset = numValues > 4 ? tiffStart + view.getUint32(valueOffsetField, little) : valueOffsetField;
      tags[tag] = readString(view, strOffset, numValues);
    } else if (type === 3) {
      tags[tag] = view.getUint16(valueOffsetField, little);
    } else if (type === 4) {
      tags[tag] = view.getUint32(valueOffsetField, little);
    } else if (type === 5) {
      const rOffset = tiffStart + view.getUint32(valueOffsetField, little);
      tags[tag] = readRational(view, rOffset, little);
    }
  }
  return tags;
}

export function formatDateStamp(dateObj) {
  const yy = String(dateObj.getFullYear()).slice(-2);
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

export function formatDisplayDate(dateObj) {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd}`;
}

function parseExifDate(str) {
  if (!str || typeof str !== 'string') return null;
  const m = str.match(/^(\d{4}):(\d{2}):(\d{2})/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatExposureTime(sec) {
  if (!sec || sec <= 0) return null;
  if (sec >= 1) return `${sec.toFixed(sec % 1 === 0 ? 0 : 1)}s`;
  const denom = Math.round(1 / sec);
  return `1/${denom}s`;
}

export function buildFallbackExif(dateObj = new Date()) {
  return {
    hasExif: false,
    camera: 'KOMA 35MM',
    focalLength: '35mm',
    fNumber: 'f/2.0',
    exposureTime: '1/250s',
    iso: 'ISO 400',
    displayDate: formatDisplayDate(dateObj),
    stampDate: formatDateStamp(dateObj),
    summaryLine: '35mm  f/2.0  1/250s  ISO 400',
  };
}

function parseTiffAt(view, tiffStart, fallback) {
  if (tiffStart + 8 > view.byteLength) return null;
  const endianMark = view.getUint16(tiffStart, false);
  const little = endianMark === 0x4949;
  if (!little && endianMark !== 0x4d4d) return null;
  if (view.getUint16(tiffStart + 2, little) !== 42) return null;

  const firstIfdOffset = view.getUint32(tiffStart + 4, little);
  const ifd0 = parseIFD(view, tiffStart, firstIfdOffset, little);
  const exifPtr = ifd0[0x8769];
  const exifIfd = exifPtr ? parseIFD(view, tiffStart, exifPtr, little) : {};

  const make = ifd0[0x010f] || '';
  const model = ifd0[0x0110] || '';
  let camera = model || make || '';
  if (make && model && !model.toLowerCase().includes(make.toLowerCase())) {
    camera = `${make} ${model}`;
  }

  const focal35 = exifIfd[0xa405];
  const focalRaw = exifIfd[0x920a];
  const focalVal = focal35 || (focalRaw ? Math.round(focalRaw) : null);
  const focalLength = focalVal ? `${focalVal}mm` : null;

  const fNumRaw = exifIfd[0x829d];
  const fNumber = fNumRaw ? `f/${Number(fNumRaw.toFixed(1))}` : null;

  const expText = formatExposureTime(exifIfd[0x829a]);
  const isoRaw = exifIfd[0x8827];
  const iso = isoRaw ? `ISO ${isoRaw}` : null;

  const dateObj = parseExifDate(exifIfd[0x9003] || ifd0[0x0132]) || new Date();
  const parts = [focalLength, fNumber, expText, iso].filter(Boolean);
  const hasRealData = Boolean(camera || parts.length > 0);
  if (!hasRealData) return null;

  return {
    hasExif: true,
    camera: camera || fallback.camera,
    focalLength: focalLength || fallback.focalLength,
    fNumber: fNumber || fallback.fNumber,
    exposureTime: expText || fallback.exposureTime,
    iso: iso || fallback.iso,
    displayDate: formatDisplayDate(dateObj),
    stampDate: formatDateStamp(dateObj),
    summaryLine: parts.length ? parts.join('  ') : fallback.summaryLine,
  };
}

export function parseExifFromBuffer(buffer) {
  const fallback = buildFallbackExif();
  if (!buffer || buffer.byteLength < 12) return fallback;

  const view = new DataView(buffer);

  // Fast path: standard JPEG APP1 Exif segment
  if (view.getUint16(0, false) === 0xffd8) {
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      if (view.getUint8(offset) !== 0xff) break;
      const marker = view.getUint8(offset + 1);
      if (marker === 0xda || marker === 0xd9) break;
      const segLen = view.getUint16(offset + 2, false);
      if (segLen < 2) break;

      if (marker === 0xe1 && offset + 10 < view.byteLength) {
        if (readString(view, offset + 4, 6) === 'Exif') {
          const res = parseTiffAt(view, offset + 10, fallback);
          if (res) return res;
        }
      }
      offset += 2 + segLen;
    }
    return fallback;
  }

  // Fallback scan for HEIC (iPhone ISOBMFF) or PNG eXIf chunks containing "Exif\0\0" + TIFF header
  const bytes = new Uint8Array(buffer);
  const limit = Math.min(bytes.length - 14, 262144);
  for (let i = 0; i < limit; i++) {
    if (
      bytes[i] === 0x45 &&
      bytes[i + 1] === 0x78 &&
      bytes[i + 2] === 0x69 &&
      bytes[i + 3] === 0x66 &&
      bytes[i + 4] === 0x00 &&
      bytes[i + 5] === 0x00
    ) {
      const res = parseTiffAt(view, i + 6, fallback);
      if (res) return res;
    }
  }

  return fallback;
}

export async function parseExifFromFile(file) {
  try {
    if (!file || typeof file.slice !== 'function') return buildFallbackExif();
    const slice = file.slice(0, 262144);
    const buffer = await slice.arrayBuffer();
    const parsed = parseExifFromBuffer(buffer);
    if (!parsed.hasExif && file.lastModified) {
      const d = new Date(file.lastModified);
      if (!Number.isNaN(d.getTime())) {
        parsed.displayDate = formatDisplayDate(d);
        parsed.stampDate = formatDateStamp(d);
      }
    }
    return parsed;
  } catch {
    return buildFallbackExif();
  }
}
