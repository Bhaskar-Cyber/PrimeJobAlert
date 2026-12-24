/**
 * Client-side binary & canvas helpers for AlphaBetaCareers Photo & PDF Tools.
 * Zero external packages, 100% local in-browser processing.
 */

export const UNIT_TO_INCHES = {
  px: 1,
  in: 1,
  cm: 1 / 2.54,
  mm: 1 / 25.4,
};

export function unitToPixels(value, unit, dpi = 300) {
  const v = Number(value);
  const d = Math.max(1, Number(dpi) || 300);
  if (!Number.isFinite(v) || v <= 0) return 0;
  if (unit === 'px') return Math.max(1, Math.round(v));
  return Math.max(1, Math.round(v * UNIT_TO_INCHES[unit] * d));
}

export function pixelsToUnit(px, unit, dpi = 300) {
  const p = Number(px);
  const d = Math.max(1, Number(dpi) || 300);
  if (!Number.isFinite(p) || p <= 0) return 0;
  if (unit === 'px') return Math.round(p);
  return Number(((p / d) / UNIT_TO_INCHES[unit]).toFixed(2));
}

export function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  const kb = b / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 1 : 2)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ img, url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not decode image: ${file.name}`));
    };
    img.src = url;
  });
}

export function loadImageFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode generated image.'));
    img.src = dataUrl;
  });
}

export function canvasToBlob(canvas, mime = 'image/jpeg', quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Failed to encode canvas image.'));
        resolve(blob);
      },
      mime,
      mime === 'image/png' ? undefined : quality
    );
  });
}

export function readFileAsArrayBuffer(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file bytes.'));
    reader.readAsArrayBuffer(fileOrBlob);
  });
}

export function readFileAsDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file data URL.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function sanitizeBaseName(name, fallback = 'image') {
  const clean = String(name || fallback).replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
  return clean.slice(0, 60) || fallback;
}

function readU16BE(u8, offset) {
  return (u8[offset] << 8) | u8[offset + 1];
}

function readU32BE(u8, offset) {
  return ((u8[offset] << 24) >>> 0) + (u8[offset + 1] << 16) + (u8[offset + 2] << 8) + u8[offset + 3];
}

function readU16LE(u8, offset) {
  return u8[offset] | (u8[offset + 1] << 8);
}

function readU32LE(u8, offset) {
  return (u8[offset] + (u8[offset + 1] << 8) + (u8[offset + 2] << 16) + ((u8[offset + 3] << 24) >>> 0));
}

/**
 * Reads JPEG JFIF / EXIF metadata summary and PNG pHYs DPI from raw bytes.
 */
export function inspectImageMetadata(arrayBuffer, mimeType = '') {
  const u8 = new Uint8Array(arrayBuffer);
  const info = {
    format: 'Unknown',
    dpiX: null,
    dpiY: null,
    dpiSource: 'Not embedded (browsers assume 96 DPI)',
    hasExif: false,
    hasIcc: false,
    hasXmp: false,
    hasGps: false,
    exifTags: [],
    comments: [],
    segments: [],
  };

  if (u8.length >= 2 && u8[0] === 0xff && u8[1] === 0xd8) {
    info.format = 'JPEG';
    let offset = 2;
    while (offset + 4 < u8.length) {
      if (u8[offset] !== 0xff) break;
      const marker = u8[offset + 1];
      if (marker === 0xda || marker === 0xd9) break; // SOS / EOI
      if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const len = readU16BE(u8, offset + 2);
      if (len < 2 || offset + 2 + len > u8.length) break;
      const segStart = offset + 4;
      const segLen = len - 2;

      if (marker === 0xe0 && segLen >= 12) {
        const id = String.fromCharCode(...u8.slice(segStart, segStart + 5));
        if (id === 'JFIF\0') {
          info.segments.push('APP0 (JFIF)');
          const units = u8[segStart + 7];
          const xDen = readU16BE(u8, segStart + 8);
          const yDen = readU16BE(u8, segStart + 10);
          if (xDen > 0 && yDen > 0) {
            if (units === 1) {
              info.dpiX = xDen;
              info.dpiY = yDen;
              info.dpiSource = 'JFIF APP0 (dots/inch)';
            } else if (units === 2) {
              info.dpiX = Math.round(xDen * 2.54);
              info.dpiY = Math.round(yDen * 2.54);
              info.dpiSource = 'JFIF APP0 (converted from dots/cm)';
            }
          }
        }
      } else if (marker === 0xe1 && segLen >= 6) {
        const id6 = String.fromCharCode(...u8.slice(segStart, segStart + 6));
        if (id6 === 'Exif\0\0') {
          info.hasExif = true;
          info.segments.push('APP1 (EXIF)');
          parseExifSummary(u8, segStart + 6, segLen - 6, info);
        } else {
          const head = String.fromCharCode(...u8.slice(segStart, Math.min(segStart + 28, segStart + segLen)));
          if (head.includes('http://ns.adobe.com/xap')) {
            info.hasXmp = true;
            info.segments.push('APP1 (XMP)');
          }
        }
      } else if (marker === 0xe2) {
        info.hasIcc = true;
        info.segments.push('APP2 (ICC Profile)');
      } else if (marker === 0xfe) {
        info.segments.push(`COM (${segLen} B comment)`);
        const raw = new TextDecoder('utf-8', { fatal: false })
          .decode(u8.subarray(segStart, segStart + segLen))
          .trim();
        if (raw) info.comments.push(raw.slice(0, 300));
      } else if (marker >= 0xe3 && marker <= 0xef) {
        info.segments.push(`APP${marker - 0xe0} (${segLen} B)`);
      }
      offset += 2 + len;
    }
  } else if (
    u8.length >= 8 &&
    u8[0] === 0x89 &&
    u8[1] === 0x50 &&
    u8[2] === 0x4e &&
    u8[3] === 0x47
  ) {
    info.format = 'PNG';
    let offset = 8;
    while (offset + 8 <= u8.length) {
      const len = readU32BE(u8, offset);
      const type = String.fromCharCode(...u8.slice(offset + 4, offset + 8));
      info.segments.push(type);
      if (type === 'pHYs' && len === 9 && offset + 17 <= u8.length) {
        const ppmX = readU32BE(u8, offset + 8);
        const ppmY = readU32BE(u8, offset + 12);
        const unit = u8[offset + 16];
        if (unit === 1 && ppmX > 0 && ppmY > 0) {
          info.dpiX = Math.round(ppmX * 0.0254);
          info.dpiY = Math.round(ppmY * 0.0254);
          info.dpiSource = 'PNG pHYs (converted from px/meter)';
        }
      } else if (type === 'eXIf') {
        info.hasExif = true;
      } else if (type === 'iCCP') {
        info.hasIcc = true;
      } else if (type === 'tEXt' || type === 'iTXt') {
        info.hasXmp = true;
      }
      if (type === 'IEND') break;
      offset += 12 + len;
    }
  } else if (mimeType) {
    info.format = mimeType.replace('image/', '').toUpperCase();
  }

  return info;
}

function parseExifSummary(u8, tiffStart, maxLen, info) {
  if (maxLen < 8) return;
  const endian = String.fromCharCode(u8[tiffStart], u8[tiffStart + 1]);
  const le = endian === 'II';
  if (!le && endian !== 'MM') return;
  const r16 = (o) => (le ? readU16LE(u8, o) : readU16BE(u8, o));
  const r32 = (o) => (le ? readU32LE(u8, o) : readU32BE(u8, o));
  if (r16(tiffStart + 2) !== 42) return;
  const ifd0Offset = r32(tiffStart + 4);
  if (ifd0Offset < 8 || ifd0Offset + 2 > maxLen) return;
  const count = r16(tiffStart + ifd0Offset);
  let xRes = null;
  let yRes = null;
  let resUnit = 2;

  const TAG_NAMES = {
    0x010f: 'Camera Make',
    0x0110: 'Camera Model',
    0x0112: 'Orientation',
    0x0131: 'Software',
    0x0132: 'Date / Time',
  };

  for (let i = 0; i < count; i += 1) {
    const entry = tiffStart + ifd0Offset + 2 + i * 12;
    if (entry + 12 > tiffStart + maxLen) break;
    const tag = r16(entry);
    const type = r16(entry + 2);
    const num = r32(entry + 4);
    const valOff = r32(entry + 8);

    if (tag === 0x8825) {
      info.hasGps = true;
      info.exifTags.push({ name: 'GPS Location', value: 'Present (strip for privacy)' });
    } else if (tag === 0x0128) {
      resUnit = r16(entry + 8);
    } else if ((tag === 0x011a || tag === 0x011b) && type === 5 && valOff + 8 <= maxLen) {
      const n = r32(tiffStart + valOff);
      const d = r32(tiffStart + valOff + 4);
      if (d > 0) {
        if (tag === 0x011a) xRes = n / d;
        else yRes = n / d;
      }
    } else if (TAG_NAMES[tag]) {
      let value = '';
      if (type === 2 && num > 0 && num < 80) {
        const strStart = num <= 4 ? entry + 8 : tiffStart + valOff;
        if (strStart + num <= tiffStart + maxLen) {
          value = String.fromCharCode(...u8.slice(strStart, strStart + num)).replace(/\0+$/, '').trim();
        }
      } else if (type === 3) {
        value = String(r16(entry + 8));
      }
      if (value) info.exifTags.push({ name: TAG_NAMES[tag], value });
    }
  }

  if (info.dpiX == null && xRes && yRes) {
    const factor = resUnit === 3 ? 2.54 : 1;
    info.dpiX = Math.round(xRes * factor);
    info.dpiY = Math.round(yRes * factor);
    info.dpiSource = 'EXIF APP1';
  }
}

/**
 * Sets or inserts JFIF APP0 DPI density inside a JPEG Blob.
 */
export async function setJpegDpi(jpegBlob, dpi) {
  const targetDpi = Math.max(1, Math.min(2400, Math.round(Number(dpi) || 300)));
  const buf = await readFileAsArrayBuffer(jpegBlob);
  const u8 = new Uint8Array(buf);
  if (u8.length < 4 || u8[0] !== 0xff || u8[1] !== 0xd8) return jpegBlob;

  const hi = (targetDpi >> 8) & 0xff;
  const lo = targetDpi & 0xff;

  if (
    u8[2] === 0xff &&
    u8[3] === 0xe0 &&
    u8.length >= 18 &&
    u8[6] === 0x4a && // J
    u8[7] === 0x46 && // F
    u8[8] === 0x49 && // I
    u8[9] === 0x46 && // F
    u8[10] === 0x00
  ) {
    const out = new Uint8Array(u8);
    out[13] = 1; // dots per inch
    out[14] = hi;
    out[15] = lo;
    out[16] = hi;
    out[17] = lo;
    return new Blob([out], { type: 'image/jpeg' });
  }

  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x02,
    0x01, // units = DPI
    hi, lo, hi, lo,
    0x00, 0x00,
  ]);
  const out = new Uint8Array(u8.length + app0.length);
  out.set(u8.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(u8.subarray(2), 2 + app0.length);
  return new Blob([out], { type: 'image/jpeg' });
}

/**
 * Sets or inserts a PNG pHYs chunk (dots/meter) right after IHDR with valid CRC32.
 */
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c ^= bytes[i];
    for (let j = 0; j < 8; j += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function writeU32BE(arr, offset, val) {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

export async function setPngDpi(pngBlob, dpi) {
  const targetDpi = Math.max(1, Math.min(2400, Math.round(Number(dpi) || 300)));
  const buf = await readFileAsArrayBuffer(pngBlob);
  const u8 = new Uint8Array(buf);
  if (u8.length < 33 || u8[0] !== 0x89 || u8[1] !== 0x50) return pngBlob;

  const ppm = Math.round(targetDpi / 0.0254);
  const physData = new Uint8Array(9);
  writeU32BE(physData, 0, ppm);
  writeU32BE(physData, 4, ppm);
  physData[8] = 1; // meter

  const chunk = new Uint8Array(21);
  writeU32BE(chunk, 0, 9);
  chunk[4] = 0x70; // p
  chunk[5] = 0x48; // H
  chunk[6] = 0x59; // Y
  chunk[7] = 0x73; // s
  chunk.set(physData, 8);
  writeU32BE(chunk, 17, crc32(chunk.subarray(4, 17)));

  // Copy chunks, replacing existing pHYs or inserting after IHDR
  const parts = [u8.subarray(0, 8)];
  let offset = 8;
  let inserted = false;
  while (offset + 8 <= u8.length) {
    const len = readU32BE(u8, offset);
    const type = String.fromCharCode(...u8.slice(offset + 4, offset + 8));
    const total = 12 + len;
    if (offset + total > u8.length) break;
    if (type === 'pHYs') {
      parts.push(chunk);
      inserted = true;
    } else {
      parts.push(u8.subarray(offset, offset + total));
      if (type === 'IHDR' && !inserted) {
        parts.push(chunk);
        inserted = true;
      }
    }
    offset += total;
    if (type === 'IEND') break;
  }
  return new Blob(parts, { type: 'image/png' });
}

/**
 * Pads a valid JPEG Blob upward to targetBytes using standard 0xFF 0xFE (COM) segments.
 * Preserves full visual quality and decoder compatibility.
 */
export async function padJpegToTargetBytes(jpegBlob, targetBytes) {
  const buf = await readFileAsArrayBuffer(jpegBlob);
  const u8 = new Uint8Array(buf);
  const diff = Math.round(targetBytes) - u8.length;
  if (diff <= 4 || u8[0] !== 0xff || u8[1] !== 0xd8) return jpegBlob;

  // Find Start of Scan (0xFF 0xDA) or insert right after APP0/SOI
  let insertAt = 2;
  let offset = 2;
  while (offset + 4 < u8.length) {
    if (u8[offset] !== 0xff) break;
    const m = u8[offset + 1];
    if (m === 0xda) {
      insertAt = offset;
      break;
    }
    const len = readU16BE(u8, offset + 2);
    if (len < 2 || offset + 2 + len > u8.length) break;
    offset += 2 + len;
    insertAt = offset;
  }

  const comChunks = [];
  let remaining = diff;
  while (remaining >= 4) {
    const segTotal = Math.min(remaining, 65000);
    if (remaining - segTotal > 0 && remaining - segTotal < 4) {
      // Leave room for final valid COM header
      const adjusted = segTotal - 4;
      if (adjusted < 4) break;
      const payload = adjusted - 4;
      const seg = new Uint8Array(adjusted);
      seg[0] = 0xff;
      seg[1] = 0xfe;
      seg[2] = ((payload + 2) >> 8) & 0xff;
      seg[3] = (payload + 2) & 0xff;
      seg.fill(0x20, 4);
      comChunks.push(seg);
      remaining -= adjusted;
      continue;
    }
    const payload = segTotal - 4;
    const seg = new Uint8Array(segTotal);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = ((payload + 2) >> 8) & 0xff;
    seg[3] = (payload + 2) & 0xff;
    seg.fill(0x20, 4);
    comChunks.push(seg);
    remaining -= segTotal;
  }

  if (!comChunks.length) return jpegBlob;
  return new Blob([u8.subarray(0, insertAt), ...comChunks, u8.subarray(insertAt)], {
    type: 'image/jpeg',
  });
}

/**
 * Compresses canvas to fit under targetKB (and optionally pads up to minKB for exact/range modes).
 */
export async function encodeCanvasToTargetKB(
  canvas,
  {
    mime = 'image/jpeg',
    targetKB = 50,
    minKB = 0,
    dpi = 0,
    allowDownscale = true,
    padToTarget = false,
  } = {}
) {
  const maxBytes = Math.max(1024, Math.round(Number(targetKB) * 1024));
  const minBytes = Math.max(0, Math.round(Number(minKB) * 1024));

  // PNG has no lossy quality knob: downscale if needed to stay under maxBytes
  if (mime === 'image/png') {
    let work = canvas;
    let blob = await canvasToBlob(work, 'image/png');
    if (dpi > 0) blob = await setPngDpi(blob, dpi);
    let scale = 1;
    let tries = 0;
    while (blob.size > maxBytes && allowDownscale && tries < 10) {
      scale *= 0.84;
      const w = Math.max(40, Math.round(canvas.width * scale));
      const h = Math.max(40, Math.round(canvas.height * scale));
      const next = document.createElement('canvas');
      next.width = w;
      next.height = h;
      const ctx = next.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, w, h);
      work = next;
      blob = await canvasToBlob(work, 'image/png');
      if (dpi > 0) blob = await setPngDpi(blob, dpi);
      tries += 1;
    }
    return { blob, width: work.width, height: work.height, quality: 1, padded: false };
  }

  // Lossy JPEG / WebP: binary search quality 0.10 .. 0.96, then downscale if still over target
  const attempt = async (srcCanvas) => {
    let lo = 0.08;
    let hi = 0.96;
    let bestBlob = null;
    let bestQ = 0.8;

    // First test high quality
    const hiBlob = await canvasToBlob(srcCanvas, mime, hi);
    if (hiBlob.size <= maxBytes) {
      return { blob: hiBlob, quality: hi, fits: true };
    }

    for (let i = 0; i < 8; i += 1) {
      const mid = (lo + hi) / 2;
      const b = await canvasToBlob(srcCanvas, mime, mid);
      if (b.size <= maxBytes) {
        bestBlob = b;
        bestQ = mid;
        lo = mid;
      } else {
        hi = mid;
      }
    }

    if (bestBlob) return { blob: bestBlob, quality: bestQ, fits: true };
    const minBlob = await canvasToBlob(srcCanvas, mime, 0.08);
    return { blob: minBlob, quality: 0.08, fits: minBlob.size <= maxBytes };
  };

  let work = canvas;
  let res = await attempt(work);
  let scale = 1;
  let tries = 0;

  while (!res.fits && allowDownscale && tries < 12) {
    scale *= 0.85;
    const w = Math.max(40, Math.round(canvas.width * scale));
    const h = Math.max(40, Math.round(canvas.height * scale));
    const next = document.createElement('canvas');
    next.width = w;
    next.height = h;
    const ctx = next.getContext('2d');
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, w, h);
    work = next;
    res = await attempt(work);
    tries += 1;
  }

  let finalBlob = res.blob;
  if (mime === 'image/jpeg' && dpi > 0) {
    finalBlob = await setJpegDpi(finalBlob, dpi);
  }

  let padded = false;
  if (mime === 'image/jpeg' && (padToTarget || minBytes > 0)) {
    const goal = padToTarget ? maxBytes : minBytes;
    if (finalBlob.size < goal) {
      finalBlob = await padJpegToTargetBytes(finalBlob, goal);
      padded = true;
    }
  }

  return {
    blob: finalBlob,
    width: work.width,
    height: work.height,
    quality: res.quality,
    padded,
  };
}

/**
 * Draws an image onto a canvas of exact targetW × targetH using cover/contain/stretch.
 */
export function drawImageFitted(img, targetW, targetH, mode = 'cover', bgColor = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetW));
  canvas.height = Math.max(1, Math.round(targetH));
  const ctx = canvas.getContext('2d');
  if (bgColor !== 'transparent') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;

  if (mode === 'stretch') {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } else if (mode === 'contain') {
    const s = Math.min(canvas.width / sw, canvas.height / sh);
    const dw = sw * s;
    const dh = sh * s;
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  } else {
    const s = Math.max(canvas.width / sw, canvas.height / sh);
    const dw = sw * s;
    const dh = sh * s;
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  }
  return canvas;
}

/**
 * Replaces background connected to all 4 image corners with bgHex using color tolerance.
 * Works cleanly on solid/studio photo backgrounds (never fakes AI cutout).
 */
export function replaceCornerBackground(canvas, bgHex = '#ffffff', tolerance = 38) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Parse target hex
  const cleanHex = bgHex.replace('#', '');
  const tr = parseInt(cleanHex.slice(0, 2), 16) || 255;
  const tg = parseInt(cleanHex.slice(2, 4), 16) || 255;
  const tb = parseInt(cleanHex.slice(4, 6), 16) || 255;

  // Average the 4 corner pixels (top-left, top-right) as seed
  const sample = (x, y) => {
    const idx = (y * w + x) * 4;
    return [d[idx], d[idx + 1], d[idx + 2]];
  };
  const seeds = [
    sample(0, 0),
    sample(w - 1, 0),
    sample(Math.floor(w * 0.1), 0),
    sample(Math.floor(w * 0.9), 0),
  ];

  const colorDist = (r, g, b, ref) => {
    const dr = r - ref[0];
    const dg = g - ref[1];
    const db = b - ref[2];
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const tol = Math.max(5, Number(tolerance) || 38);
  const visited = new Uint8Array(w * h);
  const stack = [0, w - 1, Math.floor(w / 2), (h - 1) * w, h * w - 1];
  for (const s of stack) visited[s] = 1;

  while (stack.length) {
    const p = stack.pop();
    const x = p % w;
    const y = (p - x) / w;
    const idx = p * 4;
    const r = d[idx];
    const g = d[idx + 1];
    const b = d[idx + 2];

    let minDist = 999;
    for (let i = 0; i < seeds.length; i += 1) {
      const dist = colorDist(r, g, b, seeds[i]);
      if (dist < minDist) minDist = dist;
    }

    if (minDist <= tol) {
      const blend = minDist <= tol * 0.65 ? 1 : 1 - (minDist - tol * 0.65) / (tol * 0.35);
      d[idx] = Math.round(r * (1 - blend) + tr * blend);
      d[idx + 1] = Math.round(g * (1 - blend) + tg * blend);
      d[idx + 2] = Math.round(b * (1 - blend) + tb * blend);

      if (x > 0 && !visited[p - 1]) {
        visited[p - 1] = 1;
        stack.push(p - 1);
      }
      if (x + 1 < w && !visited[p + 1]) {
        visited[p + 1] = 1;
        stack.push(p + 1);
      }
      if (y > 0 && !visited[p - w]) {
        visited[p - w] = 1;
        stack.push(p - w);
      }
      if (y + 1 < h && !visited[p + w]) {
        visited[p + w] = 1;
        stack.push(p + w);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Pure-JS multi-page JPEG -> PDF 1.3 builder with exact xref offsets.
 * pageSize: 'a4' | 'letter' | 'fit'
 * orientation: 'portrait' | 'landscape' | 'auto'
 */
export function buildPdfFromJpegs(
  pages,
  { pageSize = 'a4', orientation = 'portrait', marginPt = 18, title = '', author = '' } = {}
) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let cursor = 0;

  const pushStr = (s) => {
    const b = encoder.encode(s);
    chunks.push(b);
    cursor += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    cursor += b.length;
  };
  const startObj = (num) => {
    offsets[num] = cursor;
    pushStr(`${num} 0 obj\n`);
  };
  const endObj = () => pushStr('\nendobj\n');

  const escapePdfStr = (s) => String(s || '').replace(/([()\\])/g, '\\$1').replace(/[^\x20-\x7E]/g, '');

  pushStr('%PDF-1.3\n%\xE2\xE3\xCF\xD3\n');

  const n = pages.length;
  const kidsRefs = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  const hasInfo = Boolean((title && title.trim()) || (author && author.trim()));
  const infoObjNum = hasInfo ? 3 + n * 3 : null;

  // 1: Catalog
  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  // 2: Pages
  startObj(2);
  pushStr(`<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${n} >>`);
  endObj();

  pages.forEach((pg, i) => {
    const pageObj = 3 + i * 3;
    const imgObj = 4 + i * 3;
    const contentObj = 5 + i * 3;

    let pW = 595.28;
    let pH = 841.89;
    let effMargin = marginPt;
    if (pageSize === 'letter') {
      pW = 612;
      pH = 792;
    } else if (pageSize === 'fit') {
      pW = Math.max(72, pg.width * 0.75);
      pH = Math.max(72, pg.height * 0.75);
      effMargin = 0;
    }

    if (pageSize !== 'fit') {
      const isLand =
        orientation === 'landscape' || (orientation === 'auto' && pg.width > pg.height);
      if (isLand) {
        const tmp = pW;
        pW = pH;
        pH = tmp;
      }
    }

    const availW = Math.max(10, pW - effMargin * 2);
    const availH = Math.max(10, pH - effMargin * 2);
    const scale = Math.min(availW / pg.width, availH / pg.height);
    const drawW = pg.width * scale;
    const drawH = pg.height * scale;
    const x = (pW - drawW) / 2;
    const y = (pH - drawH) / 2;

    // Page object
    startObj(pageObj);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im${i} ${imgObj} 0 R >> >> /MediaBox [0 0 ${pW.toFixed(2)} ${pH.toFixed(2)}] /Contents ${contentObj} 0 R >>`
    );
    endObj();

    // Image XObject
    startObj(imgObj);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${pg.width} /Height ${pg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`
    );
    pushBytes(pg.bytes);
    pushStr('\nendstream');
    endObj();

    // Content stream
    const stream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im${i} Do\nQ`;
    startObj(contentObj);
    pushStr(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    endObj();
  });

  if (infoObjNum) {
    const fields = [];
    if (title && title.trim()) fields.push(`/Title (${escapePdfStr(title.trim())})`);
    if (author && author.trim()) fields.push(`/Author (${escapePdfStr(author.trim())})`);
    fields.push('/Producer (AlphaBetaCareers Photo & PDF Studio)');
    startObj(infoObjNum);
    pushStr(`<< ${fields.join(' ')} >>`);
    endObj();
  }

  const xrefOffset = cursor;
  const totalObjs = 2 + n * 3 + (infoObjNum ? 1 : 0);
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjs; id += 1) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R${infoObjNum ? ` /Info ${infoObjNum} 0 R` : ''} >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

/**
 * Builds a valid multi-size Windows/Browser .ico file containing PNG payloads.
 */
export async function buildIcoFromCanvas(canvas, sizes = [16, 32, 48, 64]) {
  const entries = [];
  for (const s of sizes) {
    const c = drawImageFitted(canvas, s, s, 'contain', 'transparent');
    const blob = await canvasToBlob(c, 'image/png');
    const bytes = new Uint8Array(await readFileAsArrayBuffer(blob));
    entries.push({ size: s, bytes });
  }

  const headerSize = 6;
  const dirSize = entries.length * 16;
  let offset = headerSize + dirSize;
  const totalBytes = offset + entries.reduce((sum, e) => sum + e.bytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = ICO
  view.setUint16(4, entries.length, true);

  entries.forEach((e, idx) => {
    const p = headerSize + idx * 16;
    out[p] = e.size >= 256 ? 0 : e.size;
    out[p + 1] = e.size >= 256 ? 0 : e.size;
    out[p + 2] = 0; // palette
    out[p + 3] = 0; // reserved
    view.setUint16(p + 4, 1, true); // color planes
    view.setUint16(p + 6, 32, true); // bpp
    view.setUint32(p + 8, e.bytes.length, true);
    view.setUint32(p + 12, offset, true);
    out.set(e.bytes, offset);
    offset += e.bytes.length;
  });

  return new Blob([out], { type: 'image/x-icon' });
}

/**
 * Inserts a valid UTF-8 JPEG COM (0xFF 0xFE) comment/description tag before SOS.
 */
export async function writeJpegComment(jpegBlob, commentText) {
  const text = String(commentText || '').trim();
  if (!text) return jpegBlob;
  const buf = await readFileAsArrayBuffer(jpegBlob);
  const u8 = new Uint8Array(buf);
  if (u8.length < 4 || u8[0] !== 0xff || u8[1] !== 0xd8) return jpegBlob;

  let insertAt = 2;
  let offset = 2;
  while (offset + 4 < u8.length) {
    if (u8[offset] !== 0xff) break;
    const m = u8[offset + 1];
    if (m === 0xda) {
      insertAt = offset;
      break;
    }
    const len = readU16BE(u8, offset + 2);
    if (len < 2 || offset + 2 + len > u8.length) break;
    offset += 2 + len;
    insertAt = offset;
  }

  const payload = new TextEncoder().encode(text.slice(0, 4000));
  const seg = new Uint8Array(payload.length + 4);
  seg[0] = 0xff;
  seg[1] = 0xfe;
  seg[2] = ((payload.length + 2) >> 8) & 0xff;
  seg[3] = (payload.length + 2) & 0xff;
  seg.set(payload, 4);

  return new Blob([u8.subarray(0, insertAt), seg, u8.subarray(insertAt)], { type: 'image/jpeg' });
}

/**
 * Pure-JS 24-bit Windows BMP encoder.
 */
export function encodeCanvasToBmp(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = ctx.getImageData(0, 0, w, h).data;
  const rowStride = Math.ceil((w * 3) / 4) * 4;
  const pixelBytes = rowStride * h;
  const totalBytes = 54 + pixelBytes;
  const buf = new ArrayBuffer(totalBytes);
  const view = new DataView(buf);
  const u8 = new Uint8Array(buf);

  // BITMAPFILEHEADER (14 bytes)
  u8[0] = 0x42; // B
  u8[1] = 0x4d; // M
  view.setUint32(2, totalBytes, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, w, true);
  view.setInt32(22, h, true); // bottom-up
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // 24-bit BGR
  view.setUint32(34, pixelBytes, true);

  for (let y = 0; y < h; y += 1) {
    const srcY = h - 1 - y;
    const rowOff = 54 + y * rowStride;
    for (let x = 0; x < w; x += 1) {
      const si = (srcY * w + x) * 4;
      const a = rgba[si + 3] / 255;
      const r = Math.round(rgba[si] * a + 255 * (1 - a));
      const g = Math.round(rgba[si + 1] * a + 255 * (1 - a));
      const b = Math.round(rgba[si + 2] * a + 255 * (1 - a));
      u8[rowOff + x * 3] = b;
      u8[rowOff + x * 3 + 1] = g;
      u8[rowOff + x * 3 + 2] = r;
    }
  }
  return new Blob([buf], { type: 'image/bmp' });
}

/**
 * Tightly trims near-white / transparent outer margins around a signature or scan.
 */
export function autoCropCanvas(canvas, padding = 12, whiteThreshold = 242) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const d = ctx.getImageData(0, 0, w, h).data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const isTransparent = d[i + 3] < 20;
      const isWhite = d[i] >= whiteThreshold && d[i + 1] >= whiteThreshold && d[i + 2] >= whiteThreshold;
      if (!isTransparent && !isWhite) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return canvas;

  const x0 = Math.max(0, minX - padding);
  const y0 = Math.max(0, minY - padding);
  const cw = Math.min(w - x0, maxX - minX + 1 + padding * 2);
  const ch = Math.min(h - y0, maxY - minY + 1 + padding * 2);

  const out = document.createElement('canvas');
  out.width = Math.max(1, cw);
  out.height = Math.max(1, ch);
  out.getContext('2d').drawImage(canvas, x0, y0, cw, ch, 0, 0, cw, ch);
  return out;
}

/**
 * Real luminance histogram stretch (1st–99th percentile) for clearer photos & dark scans.
 */
export function autoEnhanceCanvas(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const hist = new Uint32Array(256);
  const total = w * h;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.min(255, Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]));
    hist[lum] += 1;
  }

  let acc = 0;
  let lo = 0;
  for (let i = 0; i < 256; i += 1) {
    acc += hist[i];
    if (acc >= total * 0.01) {
      lo = i;
      break;
    }
  }
  acc = 0;
  let hi = 255;
  for (let i = 255; i >= 0; i -= 1) {
    acc += hist[i];
    if (acc >= total * 0.01) {
      hi = i;
      break;
    }
  }
  if (hi - lo < 20) return canvas;

  const scale = 255 / (hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.max(0, Math.min(255, Math.round((d[i] - lo) * scale)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round((d[i + 1] - lo) * scale)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round((d[i + 2] - lo) * scale)));
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Extracts valid embedded JPEG streams (FF D8 FF ... FF D9) directly from a PDF buffer.
 * Works zero-dependency for scanned/image-based PDFs (e.g., CamScanner, Image-to-PDF outputs).
 */
export async function extractJpegsFromPdf(arrayBuffer) {
  const u8 = new Uint8Array(arrayBuffer);
  const found = [];
  let i = 0;

  while (i < u8.length - 4) {
    // Look for JPEG SOI + APP/DQT/SOF marker (FF D8 FF)
    if (u8[i] === 0xff && u8[i + 1] === 0xd8 && u8[i + 2] === 0xff) {
      const m3 = u8[i + 3];
      if (m3 === 0xe0 || m3 === 0xe1 || m3 === 0xdb || m3 === 0xc0 || m3 === 0xc2 || m3 === 0xee) {
        let j = i + 3;
        let endIdx = -1;
        while (j < u8.length - 1) {
          if (u8[j] === 0xff && u8[j + 1] === 0xd9) {
            endIdx = j + 2;
            break;
          }
          j += 1;
        }
        if (endIdx > i + 1024 && endIdx - i < 20 * 1024 * 1024) {
          const slice = u8.slice(i, endIdx);
          const blob = new Blob([slice], { type: 'image/jpeg' });
          try {
            const url = URL.createObjectURL(blob);
            const ok = await new Promise((resolve) => {
              const img = new Image();
              img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, url });
              img.onerror = () => {
                URL.revokeObjectURL(url);
                resolve(null);
              };
              img.src = url;
            });
            if (ok && ok.width > 40 && ok.height > 40) {
              found.push({ blob, url: ok.url, width: ok.width, height: ok.height, size: blob.size });
              i = endIdx;
              continue;
            }
          } catch {
            // Skip invalid candidate
          }
        }
      }
    }
    i += 1;
  }
  return found;
}
