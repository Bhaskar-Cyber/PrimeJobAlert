import React, { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw, Upload } from 'lucide-react';
import {
  autoEnhanceCanvas,
  canvasToBlob,
  downloadBlob,
  encodeCanvasToTargetKB,
  formatBytes,
  loadImageFile,
  sanitizeBaseName,
} from '../../utils/imageTools.js';

export default function EditEffectsTool() {
  const [subTab, setSubTab] = useState('edit'); // 'edit' | 'join' | 'split'
  const [source, setSource] = useState(null);

  // Transform & Crop
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropShape, setCropShape] = useState('none'); // 'none' | 'square' | 'circle' | '3x4' | '35x45' | '4x5' | '16x9'
  const [roundRadius, setRoundRadius] = useState(0);

  // Color / Filters / Effects
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blurPx, setBlurPx] = useState(0);
  const [grayscale, setGrayscale] = useState(false);
  const [bwThreshold, setBwThreshold] = useState(0); // 0 = off
  const [sharpen, setSharpen] = useState(false);
  const [autoEnhance, setAutoEnhance] = useState(false);
  const [zoomOutMargin, setZoomOutMargin] = useState(0); // % white margin added outside

  // Logo / Stamp Overlay
  const [logoSrc, setLogoSrc] = useState(null);
  const [logoCorner, setLogoCorner] = useState('br');
  const [logoSizePct, setLogoSizePct] = useState(20);
  const [logoOpacity, setLogoOpacity] = useState(100);

  // Border / Text / Watermark
  const [borderW, setBorderW] = useState(0);
  const [borderColor, setBorderColor] = useState('#0b2a66');
  const [wmText, setWmText] = useState('');
  const [wmMode, setWmMode] = useState('diagonal'); // 'diagonal' | 'bottom'
  const [wmOpacity, setWmOpacity] = useState(30);
  const [wmColor, setWmColor] = useState('#0b2a66');

  // Privacy Censor (blur/pixelate) + Custom Drag Crop + Color Picker
  const [canvasMode, setCanvasMode] = useState('none'); // 'none' | 'cropBox' | 'pixelate' | 'blurRect' | 'pick'
  const [cropRect, setCropRect] = useState(null);
  const [censorRects, setCensorRects] = useState([]);
  const [dragStart, setDragStart] = useState(null);
  const [pickedColor, setPickedColor] = useState(null);

  // Output
  const [format, setFormat] = useState('image/jpeg');
  const [maxKB, setMaxKB] = useState(500);
  const [status, setStatus] = useState('');

  // Join multiple images
  const [joinFiles, setJoinFiles] = useState([]);
  const [joinDir, setJoinDir] = useState('vertical');
  const [joinGap, setJoinGap] = useState(8);

  // Split image
  const [splitRows, setSplitRows] = useState(2);
  const [splitCols, setSplitCols] = useState(2);
  const [splitTiles, setSplitTiles] = useState([]);

  const previewRef = useRef(null);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => logoSrc?.url && URL.revokeObjectURL(logoSrc.url), [logoSrc]);
  useEffect(() => () => joinFiles.forEach((f) => URL.revokeObjectURL(f.url)), [joinFiles]);
  useEffect(() => () => splitTiles.forEach((t) => URL.revokeObjectURL(t.url)), [splitTiles]);

  const resetEdits = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropShape('none');
    setRoundRadius(0);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setBlurPx(0);
    setGrayscale(false);
    setBwThreshold(0);
    setSharpen(false);
    setAutoEnhance(false);
    setZoomOutMargin(0);
    setLogoSrc(null);
    setLogoOpacity(100);
    setCropRect(null);
    setBorderW(0);
    setWmText('');
    setCensorRects([]);
    setPickedColor(null);
  };

  const renderEditedCanvas = () => {
    if (!source) return null;
    const rad = (rotation * Math.PI) / 180;
    const absCos = Math.abs(Math.cos(rad));
    const absSin = Math.abs(Math.sin(rad));

    // Step 1: Rotate & flip into base canvas
    const rotW = Math.round(source.width * absCos + source.height * absSin);
    const rotH = Math.round(source.width * absSin + source.height * absCos);
    const base = document.createElement('canvas');
    base.width = rotW;
    base.height = rotH;
    const bCtx = base.getContext('2d');
    if (format === 'image/jpeg') {
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(0, 0, rotW, rotH);
    }
    bCtx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${grayscale ? 0 : saturation}%)${blurPx > 0 ? ` blur(${blurPx}px)` : ''}`;
    bCtx.translate(rotW / 2, rotH / 2);
    bCtx.rotate(rad);
    bCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    bCtx.drawImage(source.img, -source.width / 2, -source.height / 2);
    bCtx.filter = 'none';

    // Optional strict Black & White threshold
    if (bwThreshold > 0) {
      const id = bCtx.getImageData(0, 0, rotW, rotH);
      const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const v = lum >= bwThreshold ? 255 : 0;
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
      }
      bCtx.putImageData(id, 0, 0);
    }

    // Step 2: Aspect crop rect
    let sx = 0;
    let sy = 0;
    let sw = rotW;
    let sh = rotH;
    const ratioMap = { square: 1, circle: 1, '3x4': 3 / 4, '35x45': 3.5 / 4.5, '4x5': 4 / 5, '16x9': 16 / 9 };
    const targetR = ratioMap[cropShape];
    if (targetR) {
      const currR = rotW / rotH;
      if (currR > targetR) {
        sw = Math.round(rotH * targetR);
        sx = Math.round((rotW - sw) / 2);
      } else {
        sh = Math.round(rotW / targetR);
        sy = Math.round((rotH - sh) / 2);
      }
    }

    // Step 3: Compose with border + zoom-out margin + rounded/circle mask
    const bw = Math.max(0, Number(borderW) || 0);
    const pad = Math.round((Math.min(sw, sh) * Math.max(0, Number(zoomOutMargin) || 0)) / 100);
    const out = document.createElement('canvas');
    out.width = sw + (bw + pad) * 2;
    out.height = sh + (bw + pad) * 2;
    const ctx = out.getContext('2d', { willReadFrequently: true });

    if (cropShape === 'circle' || roundRadius > 0) {
      ctx.save();
      ctx.beginPath();
      if (cropShape === 'circle') {
        ctx.arc(out.width / 2, out.height / 2, Math.min(sw, sh) / 2, 0, Math.PI * 2);
      } else {
        const r = Math.min(roundRadius, sw / 2, sh / 2);
        ctx.roundRect(bw + pad, bw + pad, sw, sh, r);
      }
      ctx.clip();
      ctx.drawImage(base, sx, sy, sw, sh, bw + pad, bw + pad, sw, sh);
      ctx.restore();
    } else {
      if (pad > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, out.width, out.height);
      }
      if (bw > 0) {
        ctx.fillStyle = borderColor;
        ctx.fillRect(pad, pad, sw + bw * 2, sh + bw * 2);
      }
      ctx.drawImage(base, sx, sy, sw, sh, bw + pad, bw + pad, sw, sh);
    }

    // Optional Auto-Enhance histogram stretch
    if (autoEnhance) {
      autoEnhanceCanvas(out);
    }

    // Optional 3x3 Sharpen kernel
    if (sharpen) {
      const w = out.width;
      const h = out.height;
      const srcImg = ctx.getImageData(0, 0, w, h);
      const dstImg = ctx.createImageData(w, h);
      const s = srcImg.data;
      const t = dstImg.data;
      t.set(s);
      const k = [0, -1, 0, -1, 5, -1, 0, -1, 0];
      for (let y = 1; y < h - 1; y += 1) {
        for (let x = 1; x < w - 1; x += 1) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c += 1) {
            const val =
              s[((y - 1) * w + x) * 4 + c] * k[1] +
              s[(y * w + (x - 1)) * 4 + c] * k[3] +
              s[i + c] * k[4] +
              s[(y * w + (x + 1)) * 4 + c] * k[5] +
              s[((y + 1) * w + x) * 4 + c] * k[7];
            t[i + c] = Math.max(0, Math.min(255, val));
          }
          t[i + 3] = s[i + 3];
        }
      }
      ctx.putImageData(dstImg, 0, 0);
    }

    // Optional Logo / Stamp overlay
    if (logoSrc) {
      const lw = Math.max(24, Math.round((out.width * logoSizePct) / 100));
      const lh = Math.round((logoSrc.height / logoSrc.width) * lw);
      const m = 16;
      const lx = logoCorner.includes('r') ? out.width - lw - m : m;
      const ly = logoCorner.includes('b') ? out.height - lh - m : m;
      ctx.save();
      ctx.globalAlpha = Math.max(0.1, Math.min(1, logoOpacity / 100));
      ctx.drawImage(logoSrc.img, lx, ly, lw, lh);
      ctx.restore();
    }

    // Step 4: Privacy censor boxes (pixelate / blur)
    for (const rect of censorRects) {
      const rx = Math.round(rect.x * out.width);
      const ry = Math.round(rect.y * out.height);
      const rw = Math.max(6, Math.round(rect.w * out.width));
      const rh = Math.max(6, Math.round(rect.h * out.height));
      if (rect.type === 'pixelate') {
        const pxSize = Math.max(8, Math.round(Math.min(rw, rh) / 6));
        const tiny = document.createElement('canvas');
        tiny.width = Math.max(1, Math.round(rw / pxSize));
        tiny.height = Math.max(1, Math.round(rh / pxSize));
        tiny.getContext('2d').drawImage(out, rx, ry, rw, rh, 0, 0, tiny.width, tiny.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, tiny.width, tiny.height, rx, ry, rw, rh);
        ctx.imageSmoothingEnabled = true;
      } else {
        const tmp = document.createElement('canvas');
        tmp.width = rw;
        tmp.height = rh;
        const tCtx = tmp.getContext('2d');
        tCtx.filter = 'blur(10px)';
        tCtx.drawImage(out, rx, ry, rw, rh, 0, 0, rw, rh);
        ctx.drawImage(tmp, rx, ry);
      }
    }

    // Step 5: Watermark / Text overlay
    if (wmText.trim()) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, wmOpacity / 100));
      ctx.fillStyle = wmColor;
      const fontSize = Math.max(14, Math.round(Math.min(out.width, out.height) * 0.055));
      ctx.font = `700 ${fontSize}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (wmMode === 'diagonal') {
        ctx.translate(out.width / 2, out.height / 2);
        ctx.rotate((-30 * Math.PI) / 180);
        const stepX = Math.max(160, ctx.measureText(wmText).width + 90);
        const stepY = Math.max(100, fontSize * 3);
        const span = Math.max(out.width, out.height) * 1.4;
        for (let y = -span; y <= span; y += stepY) {
          for (let x = -span; x <= span; x += stepX) {
            ctx.fillText(wmText, x, y);
          }
        }
      } else {
        ctx.fillText(wmText, out.width / 2, out.height - bw - fontSize * 0.9, out.width - 20);
      }
      ctx.restore();
    }

    if (cropRect) {
      const cx = Math.round(cropRect.x * out.width);
      const cy = Math.round(cropRect.y * out.height);
      const cw = Math.max(16, Math.round(cropRect.w * out.width));
      const ch = Math.max(16, Math.round(cropRect.h * out.height));
      const cropped = document.createElement('canvas');
      cropped.width = cw;
      cropped.height = ch;
      cropped.getContext('2d').drawImage(out, cx, cy, cw, ch, 0, 0, cw, ch);
      return cropped;
    }

    return out;
  };

  useEffect(() => {
    if (subTab !== 'edit' || !previewRef.current || !source) return;
    const out = renderEditedCanvas();
    if (!out) return;
    previewRef.current.width = out.width;
    previewRef.current.height = out.height;
    const ctx = previewRef.current.getContext('2d');
    ctx.clearRect(0, 0, out.width, out.height);
    ctx.drawImage(out, 0, 0);
  });

  const getRelPoint = (e) => {
    const rect = previewRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasDown = (e) => {
    if (!source || !previewRef.current) return;
    const pt = getRelPoint(e);
    if (canvasMode === 'pick') {
      const c = previewRef.current;
      const px = Math.min(c.width - 1, Math.floor(pt.x * c.width));
      const py = Math.min(c.height - 1, Math.floor(pt.y * c.height));
      const d = c.getContext('2d', { willReadFrequently: true }).getImageData(px, py, 1, 1).data;
      const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
      setPickedColor({ hex, rgb: `rgb(${d[0]}, ${d[1]}, ${d[2]})` });
      return;
    }
    if (canvasMode === 'cropBox' || canvasMode === 'pixelate' || canvasMode === 'blurRect') {
      setDragStart(pt);
    }
  };

  const handleCanvasUp = (e) => {
    if (!dragStart) return;
    const pt = getRelPoint(e);
    const x = Math.min(dragStart.x, pt.x);
    const y = Math.min(dragStart.y, pt.y);
    const w = Math.abs(pt.x - dragStart.x);
    const h = Math.abs(pt.y - dragStart.y);
    setDragStart(null);
    if (w > 0.03 && h > 0.03) {
      if (canvasMode === 'cropBox') {
        setCropRect({ x, y, w, h });
      } else {
        setCensorRects((prev) => [...prev, { x, y, w, h, type: canvasMode }]);
      }
    }
  };

  const handleDownloadEdit = async () => {
    const out = renderEditedCanvas();
    if (!out) return;
    const mime = cropShape === 'circle' || roundRadius > 0 ? 'image/png' : format;
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const enc = await encodeCanvasToTargetKB(out, {
      mime,
      targetKB: Math.max(10, Number(maxKB) || 500),
      allowDownscale: false,
    });
    downloadBlob(enc.blob, `${sanitizeBaseName(source.name)}_edited.${ext}`);
    setStatus(`Saved ${enc.width}×${enc.height} px • ${formatBytes(enc.blob.size)}`);
  };

  const handleJoinDownload = async () => {
    if (joinFiles.length < 2) return;
    const gap = Math.max(0, Number(joinGap) || 0);
    const isVert = joinDir === 'vertical';
    const maxDim = 1600;
    const scaled = joinFiles.map((f) => {
      if (isVert) {
        const w = Math.min(maxDim, Math.max(...joinFiles.map((x) => x.width)));
        return { img: f.img, w, h: Math.round((f.height / f.width) * w) };
      }
      const h = Math.min(maxDim, Math.max(...joinFiles.map((x) => x.height)));
      return { img: f.img, w: Math.round((f.width / f.height) * h), h };
    });
    const totalW = isVert
      ? Math.max(...scaled.map((s) => s.w))
      : scaled.reduce((sum, s) => sum + s.w, 0) + gap * (scaled.length - 1);
    const totalH = isVert
      ? scaled.reduce((sum, s) => sum + s.h, 0) + gap * (scaled.length - 1)
      : Math.max(...scaled.map((s) => s.h));

    const c = document.createElement('canvas');
    c.width = totalW;
    c.height = totalH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, totalW, totalH);
    let cursor = 0;
    scaled.forEach((s) => {
      if (isVert) {
        ctx.drawImage(s.img, (totalW - s.w) / 2, cursor, s.w, s.h);
        cursor += s.h + gap;
      } else {
        ctx.drawImage(s.img, cursor, (totalH - s.h) / 2, s.w, s.h);
        cursor += s.w + gap;
      }
    });
    const blob = await canvasToBlob(c, 'image/jpeg', 0.92);
    downloadBlob(blob, `joined_${joinFiles.length}_images.jpg`);
    setStatus(`Joined ${joinFiles.length} images (${totalW}×${totalH} px • ${formatBytes(blob.size)})`);
  };

  const handleSplitGenerate = async () => {
    if (!source) return;
    const rows = Math.max(1, Math.min(6, Number(splitRows) || 2));
    const cols = Math.max(1, Math.min(6, Number(splitCols) || 2));
    const tw = Math.floor(source.width / cols);
    const th = Math.floor(source.height / rows);
    const tiles = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const tileC = document.createElement('canvas');
        tileC.width = tw;
        tileC.height = th;
        tileC.getContext('2d').drawImage(source.img, c * tw, r * th, tw, th, 0, 0, tw, th);
        const blob = await canvasToBlob(tileC, 'image/png');
        tiles.push({
          label: `R${r + 1}C${c + 1}`,
          url: URL.createObjectURL(blob),
          filename: `${sanitizeBaseName(source.name)}_r${r + 1}c${c + 1}.png`,
        });
      }
    }
    setSplitTiles(tiles);
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Crop, Edit, Privacy Blur/Pixelate, Watermark, Join &amp; Split</h2>
        <p>
          Rotate, flip, crop (square, circle, 3.5:4.5, 3:4, 4:5, 16:9), round corners, grayscale/B&amp;W, borders, watermarks, censor Aadhaar/ID digits, pick colors, join or split images.
        </p>
      </div>

      <div className="pt-subtabs">
        <button type="button" className={`pt-subtab ${subTab === 'edit' ? 'active' : ''}`} onClick={() => setSubTab('edit')}>Crop / Edit / Effects</button>
        <button type="button" className={`pt-subtab ${subTab === 'join' ? 'active' : ''}`} onClick={() => setSubTab('join')}>Join Multiple Images</button>
        <button type="button" className={`pt-subtab ${subTab === 'split' ? 'active' : ''}`} onClick={() => setSubTab('split')}>Split Image Grid</button>
      </div>

      {subTab === 'edit' && (
        <div className="pt-grid-2">
          <div className="pt-controls">
            <label className="pt-dropzone" style={{ padding: 14 }}>
              <Upload size={20} color="#0b2a66" />
              <strong>{source ? source.name : 'Upload an image to edit'}</strong>
              <span>{source ? `${source.width} × ${source.height} px` : 'JPG, PNG, WebP'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const loaded = await loadImageFile(f);
                  setSource({ ...loaded, name: f.name });
                  resetEdits();
                }}
              />
            </label>

            <div className="pt-actions">
              <button type="button" className="pt-btn pt-btn-secondary" onClick={() => setRotation((r) => (r - 90 + 360) % 360)}><RotateCcw size={14} /> -90°</button>
              <button type="button" className="pt-btn pt-btn-secondary" onClick={() => setRotation((r) => (r + 90) % 360)}><RotateCw size={14} /> +90°</button>
              <button type="button" className={`pt-pill ${flipH ? 'active' : ''}`} onClick={() => setFlipH((v) => !v)}><FlipHorizontal size={13} style={{ verticalAlign: -2 }} /> Flip H</button>
              <button type="button" className={`pt-pill ${flipV ? 'active' : ''}`} onClick={() => setFlipV((v) => !v)}><FlipVertical size={13} style={{ verticalAlign: -2 }} /> Flip V</button>
              <button type="button" className="pt-btn pt-btn-secondary" onClick={resetEdits}>Reset</button>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="ed-crop">Crop Shape / Ratio</label>
                <select id="ed-crop" value={cropShape} onChange={(e) => setCropShape(e.target.value)}>
                  <option value="none">Original (No crop)</option>
                  <option value="square">Square (1:1)</option>
                  <option value="circle">Circle Crop (PNG)</option>
                  <option value="35x45">Passport (3.5:4.5)</option>
                  <option value="3x4">Portrait (3:4)</option>
                  <option value="4x5">4:5 Ratio</option>
                  <option value="16x9">16:9 Wide</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="ed-round">Round Corners ({roundRadius} px)</label>
                <input id="ed-round" type="range" min={0} max={120} value={roundRadius} onChange={(e) => setRoundRadius(Number(e.target.value))} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-rot">Fine Rotate ({rotation}°)</label>
                <input id="ed-rot" type="range" min={0} max={359} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} />
              </div>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="ed-br">Brightness ({brightness}%)</label>
                <input id="ed-br" type="range" min={40} max={180} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-co">Contrast ({contrast}%)</label>
                <input id="ed-co" type="range" min={40} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-bl">Full Blur ({blurPx} px)</label>
                <input id="ed-bl" type="range" min={0} max={20} value={blurPx} onChange={(e) => setBlurPx(Number(e.target.value))} />
              </div>
            </div>

            <div className="pt-check-row">
              <label className="pt-check">
                <input type="checkbox" checked={grayscale} onChange={(e) => setGrayscale(e.target.checked)} />
                Grayscale
              </label>
              <label className="pt-check">
                <input type="checkbox" checked={autoEnhance} onChange={(e) => setAutoEnhance(e.target.checked)} />
                Auto-Enhance
              </label>
              <label className="pt-check">
                <input type="checkbox" checked={sharpen} onChange={(e) => setSharpen(e.target.checked)} />
                Sharpen
              </label>
              <label className="pt-check">
                B&amp;W ({bwThreshold || 'Off'}):
                <input type="range" min={0} max={240} value={bwThreshold} onChange={(e) => setBwThreshold(Number(e.target.value))} style={{ width: 85 }} />
              </label>
              <label className="pt-check">
                Zoom Out Margin ({zoomOutMargin}%):
                <input type="range" min={0} max={40} value={zoomOutMargin} onChange={(e) => setZoomOutMargin(Number(e.target.value))} style={{ width: 85 }} />
              </label>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="ed-logo">Add Logo / Stamp</label>
                <input
                  id="ed-logo"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const loaded = await loadImageFile(f);
                    setLogoSrc({ ...loaded, name: f.name });
                  }}
                />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-lc">Logo Corner</label>
                <select id="ed-lc" value={logoCorner} onChange={(e) => setLogoCorner(e.target.value)} disabled={!logoSrc}>
                  <option value="br">Bottom Right</option>
                  <option value="bl">Bottom Left</option>
                  <option value="tr">Top Right</option>
                  <option value="tl">Top Left</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="ed-ls">Logo Size ({logoSizePct}%) / Opacity ({logoOpacity}%)</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input id="ed-ls" type="range" min={8} max={45} value={logoSizePct} disabled={!logoSrc} onChange={(e) => setLogoSizePct(Number(e.target.value))} />
                  <input type="range" min={15} max={100} value={logoOpacity} disabled={!logoSrc} onChange={(e) => setLogoOpacity(Number(e.target.value))} aria-label="Logo opacity" />
                </div>
              </div>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="ed-wm">Text / Watermark</label>
                <input id="ed-wm" type="text" placeholder="e.g. For SSC Use Only" value={wmText} onChange={(e) => setWmText(e.target.value)} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-wmm">Watermark Style</label>
                <select id="ed-wmm" value={wmMode} onChange={(e) => setWmMode(e.target.value)}>
                  <option value="diagonal">Diagonal Tiled</option>
                  <option value="bottom">Bottom Text</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="ed-wmo">Opacity ({wmOpacity}%)</label>
                <input id="ed-wmo" type="range" min={10} max={100} value={wmOpacity} onChange={(e) => setWmOpacity(Number(e.target.value))} />
              </div>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="ed-bw">Border (px)</label>
                <input id="ed-bw" type="number" min={0} max={60} value={borderW} onChange={(e) => setBorderW(Number(e.target.value))} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-bc">Border / Text Color</label>
                <input id="ed-bc" type="color" value={borderColor} onChange={(e) => { setBorderColor(e.target.value); setWmColor(e.target.value); }} />
              </div>
              <div className="pt-field">
                <label htmlFor="ed-fmt">Format</label>
                <select id="ed-fmt" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>
            </div>

            <div className="pt-field">
              <span className="pt-label">Click-on-Preview Tool (Censor Aadhaar / Color Picker)</span>
              <div className="pt-presets">
                <button type="button" className={`pt-pill ${canvasMode === 'none' ? 'active' : ''}`} onClick={() => setCanvasMode('none')}>View Only</button>
                <button type="button" className={`pt-pill ${canvasMode === 'cropBox' ? 'active' : ''}`} onClick={() => setCanvasMode('cropBox')}>Drag Custom Crop</button>
                <button type="button" className={`pt-pill ${canvasMode === 'pixelate' ? 'active' : ''}`} onClick={() => setCanvasMode('pixelate')}>Drag to Pixelate</button>
                <button type="button" className={`pt-pill ${canvasMode === 'blurRect' ? 'active' : ''}`} onClick={() => setCanvasMode('blurRect')}>Drag to Blur Area</button>
                <button type="button" className={`pt-pill ${canvasMode === 'pick' ? 'active' : ''}`} onClick={() => setCanvasMode('pick')}>Color Picker</button>
                {cropRect && (
                  <button type="button" className="pt-pill" onClick={() => setCropRect(null)}>Reset Crop</button>
                )}
                {censorRects.length > 0 && (
                  <button type="button" className="pt-pill" onClick={() => setCensorRects((p) => p.slice(0, -1))}>Undo Censor ({censorRects.length})</button>
                )}
              </div>
            </div>

            {pickedColor && (
              <div className="pt-color-swatch">
                <span className="pt-swatch-dot" style={{ background: pickedColor.hex }} />
                <span>{pickedColor.hex} • {pickedColor.rgb}</span>
                <button type="button" className="pt-pill" onClick={() => navigator.clipboard?.writeText(pickedColor.hex)}>Copy HEX</button>
              </div>
            )}

            <div className="pt-actions">
              <div className="pt-field" style={{ width: 110 }}>
                <input type="number" min={10} max={10240} value={maxKB} onChange={(e) => setMaxKB(e.target.value)} aria-label="Max KB" />
              </div>
              <span className="pt-note">KB max</span>
              <button type="button" className="pt-btn pt-btn-success" disabled={!source} onClick={handleDownloadEdit}>
                <Download size={15} /> Download Edited Image
              </button>
            </div>
          </div>

          <div className="pt-preview-panel">
            {source ? (
              <div className="pt-preview-box">
                <canvas
                  ref={previewRef}
                  className={canvasMode !== 'none' ? 'pt-interactive-canvas' : ''}
                  onPointerDown={handleCanvasDown}
                  onPointerUp={handleCanvasUp}
                />
              </div>
            ) : (
              <div className="pt-empty">Upload an image to start cropping, censoring, watermarking, or picking colors.</div>
            )}
            {canvasMode === 'pixelate' || canvasMode === 'blurRect' ? (
              <p className="pt-note">Click and drag a rectangle on the preview image to mask/censor sensitive info.</p>
            ) : canvasMode === 'pick' ? (
              <p className="pt-note">Click anywhere on the preview image to read its exact HEX &amp; RGB color.</p>
            ) : null}
          </div>
        </div>
      )}

      {subTab === 'join' && (
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} color="#0b2a66" />
            <strong>{joinFiles.length ? `${joinFiles.length} images loaded` : 'Select 2 or more images to join/stitch'}</strong>
            <span>Great for combining front &amp; back of ID cards or mark sheets</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={async (e) => {
                const picked = Array.from(e.target.files || []);
                if (!picked.length) return;
                const loaded = await Promise.all(picked.map(async (f) => ({ ...(await loadImageFile(f)), name: f.name })));
                setJoinFiles(loaded);
              }}
            />
          </label>
          <div className="pt-row">
            <div className="pt-field">
              <label htmlFor="jn-dir">Direction</label>
              <select id="jn-dir" value={joinDir} onChange={(e) => setJoinDir(e.target.value)}>
                <option value="vertical">Vertical (Top to Bottom)</option>
                <option value="horizontal">Horizontal (Side by Side)</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="jn-gap">Gap between images (px)</label>
              <input id="jn-gap" type="number" min={0} max={80} value={joinGap} onChange={(e) => setJoinGap(e.target.value)} />
            </div>
          </div>
          {joinFiles.length > 0 && (
            <div className="pt-file-list">
              {joinFiles.map((f, i) => (
                <div key={i} className="pt-file-item">
                  <div className="pt-file-meta">
                    <img src={f.url} alt={f.name} />
                    <div>
                      <div className="pt-file-name">{f.name}</div>
                      <div className="pt-file-sub">{f.width} × {f.height} px</div>
                    </div>
                  </div>
                  <button type="button" className="pt-btn pt-btn-danger" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => setJoinFiles((p) => p.filter((_, idx) => idx !== i))}>Remove</button>
                </div>
              ))}
            </div>
          )}
          <button type="button" className="pt-btn pt-btn-success" disabled={joinFiles.length < 2} onClick={handleJoinDownload}>
            <Download size={15} /> Join &amp; Download JPG
          </button>
        </div>
      )}

      {subTab === 'split' && (
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} color="#0b2a66" />
            <strong>{source ? source.name : 'Upload an image to split into equal grid tiles'}</strong>
            <span>Splits into Rows × Columns downloadable PNGs</span>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const loaded = await loadImageFile(f);
                setSource({ ...loaded, name: f.name });
                setSplitTiles([]);
              }}
            />
          </label>
          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="sp-r">Rows</label>
              <input id="sp-r" type="number" min={1} max={6} value={splitRows} onChange={(e) => setSplitRows(Number(e.target.value))} />
            </div>
            <div className="pt-field">
              <label htmlFor="sp-c">Columns</label>
              <input id="sp-c" type="number" min={1} max={6} value={splitCols} onChange={(e) => setSplitCols(Number(e.target.value))} />
            </div>
            <button type="button" className="pt-btn pt-btn-primary" style={{ alignSelf: 'end' }} disabled={!source} onClick={handleSplitGenerate}>
              Split Image
            </button>
          </div>
          {splitTiles.length > 0 && (
            <div className="pt-split-grid">
              {splitTiles.map((t) => (
                <div key={t.label} className="pt-split-tile">
                  <img src={t.url} alt={t.label} />
                  <button
                    type="button"
                    className="pt-btn pt-btn-success"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = t.url;
                      a.download = t.filename;
                      document.body.appendChild(a);
                      a.click();
                      a.remove();
                    }}
                  >
                    {t.label}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {status && <div className="pt-alert pt-alert-success" style={{ marginTop: 12 }}>{status}</div>}
    </div>
  );
}
