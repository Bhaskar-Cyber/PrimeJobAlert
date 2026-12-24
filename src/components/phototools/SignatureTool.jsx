import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser, Undo2, Upload } from 'lucide-react';
import {
  autoCropCanvas,
  downloadBlob,
  drawImageFitted,
  encodeCanvasToTargetKB,
  formatBytes,
  loadImageFile,
  unitToPixels,
} from '../../utils/imageTools.js';

const SIGN_SIZES = [
  { id: '140x60', label: '140×60 px (IBPS/SSC)', w: 140, h: 60, unit: 'px', dpi: 200, maxKB: 20 },
  { id: '6x2cm', label: '6×2 cm @300 DPI', w: 6, h: 2, unit: 'cm', dpi: 300, maxKB: 50 },
  { id: '50x20mm', label: '50×20 mm', w: 50, h: 20, unit: 'mm', dpi: 300, maxKB: 50 },
  { id: 'custom', label: 'Custom (300×120 px)', w: 300, h: 120, unit: 'px', dpi: 300, maxKB: 50 },
];

const CURSIVE_FONTS = [
  { label: 'Signature Brush', css: "'Brush Script MT', 'Segoe Script', cursive" },
  { label: 'Lucida Hand', css: "'Lucida Handwriting', 'Apple Chancery', cursive" },
  { label: 'Classic Italic', css: "italic Georgia, 'Times New Roman', serif" },
  { label: 'Clean Italic', css: "italic 'Trebuchet MS', sans-serif" },
];

export default function SignatureTool() {
  const [subTab, setSubTab] = useState('draw'); // 'draw' | 'type' | 'clean' | 'merge'
  const [inkColor, setInkColor] = useState('#0f172a');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [sizeId, setSizeId] = useState('6x2cm');
  const [maxKB, setMaxKB] = useState(20);
  const [transparentBg, setTransparentBg] = useState(false);
  const [autoTrim, setAutoTrim] = useState(true);

  // Type mode
  const [typedName, setTypedName] = useState('Rahul Sharma');
  const [fontIdx, setFontIdx] = useState(0);

  // Clean uploaded scan
  const [scanSrc, setScanSrc] = useState(null);
  const [threshold, setThreshold] = useState(165);
  const [recolorInk, setRecolorInk] = useState(true);

  // Merge photo + signature
  const [mergePhoto, setMergePhoto] = useState(null);
  const [mergeSign, setMergeSign] = useState(null);
  const [mergeWidth, setMergeWidth] = useState(400);
  const [mergePhotoH, setMergePhotoH] = useState(460);
  const [mergeSignH, setMergeSignH] = useState(140);
  const [mergeKB, setMergeKB] = useState(100);
  const [mergeLayout, setMergeLayout] = useState('vertical'); // 'vertical' | 'horizontal'

  const [status, setStatus] = useState('');
  const padRef = useRef(null);
  const padHistoryRef = useRef([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);
  const cleanPreviewRef = useRef(null);
  const mergePreviewRef = useRef(null);

  const signPreset = SIGN_SIZES.find((s) => s.id === sizeId) || SIGN_SIZES[0];

  useEffect(() => {
    const c = padRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  }, [subTab]);

  useEffect(() => {
    return () => {
      if (scanSrc?.url) URL.revokeObjectURL(scanSrc.url);
    };
  }, [scanSrc]);

  useEffect(() => {
    return () => {
      if (mergePhoto?.url) URL.revokeObjectURL(mergePhoto.url);
    };
  }, [mergePhoto]);

  useEffect(() => {
    return () => {
      if (mergeSign?.url) URL.revokeObjectURL(mergeSign.url);
    };
  }, [mergeSign]);

  // Draw pad pointer handlers
  const getPadPos = (e) => {
    const rect = padRef.current.getBoundingClientRect();
    const scaleX = padRef.current.width / rect.width;
    const scaleY = padRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPadDown = (e) => {
    const c = padRef.current;
    if (!c) return;
    padHistoryRef.current.push(c.toDataURL('image/png'));
    if (padHistoryRef.current.length > 25) padHistoryRef.current.shift();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = getPadPos(e);
  };

  const undoPad = () => {
    const prev = padHistoryRef.current.pop();
    const c = padRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!prev) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      return;
    }
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
  };

  const onPadMove = (e) => {
    if (!drawingRef.current) return;
    const pt = getPadPos(e);
    const ctx = padRef.current.getContext('2d');
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const onPadUp = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const c = padRef.current;
    if (!c) return;
    padHistoryRef.current = [];
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  // Build cleaned signature canvas
  const renderCleanCanvas = () => {
    if (!scanSrc) return null;
    const maxW = 900;
    const scale = scanSrc.width > maxW ? maxW / scanSrc.width : 1;
    const w = Math.max(1, Math.round(scanSrc.width * scale));
    const h = Math.max(1, Math.round(scanSrc.height * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(scanSrc.img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const cleanHex = inkColor.replace('#', '');
    const ir = parseInt(cleanHex.slice(0, 2), 16) || 15;
    const ig = parseInt(cleanHex.slice(2, 4), 16) || 23;
    const ib = parseInt(cleanHex.slice(4, 6), 16) || 42;

    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (lum >= threshold) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = transparentBg ? 0 : 255;
      } else if (recolorInk) {
        const darkness = Math.min(1, (threshold - lum) / Math.max(30, threshold * 0.65));
        d[i] = Math.round(255 * (1 - darkness) + ir * darkness);
        d[i + 1] = Math.round(255 * (1 - darkness) + ig * darkness);
        d[i + 2] = Math.round(255 * (1 - darkness) + ib * darkness);
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return c;
  };

  useEffect(() => {
    if (subTab !== 'clean' || !cleanPreviewRef.current || !scanSrc) return;
    const out = renderCleanCanvas();
    if (!out) return;
    cleanPreviewRef.current.width = out.width;
    cleanPreviewRef.current.height = out.height;
    const ctx = cleanPreviewRef.current.getContext('2d');
    ctx.clearRect(0, 0, out.width, out.height);
    ctx.drawImage(out, 0, 0);
  });

  // Merge preview
  const renderMergeCanvas = () => {
    const w = Math.max(150, Number(mergeWidth) || 400);
    const pH = Math.max(100, Number(mergePhotoH) || 460);
    const sH = Math.max(60, Number(mergeSignH) || 140);
    const isHoriz = mergeLayout === 'horizontal';
    const c = document.createElement('canvas');
    c.width = isHoriz ? w * 2 : w;
    c.height = isHoriz ? pH : pH + sH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    if (mergePhoto) {
      const fitted = drawImageFitted(mergePhoto.img, w, pH, 'cover', '#ffffff');
      ctx.drawImage(fitted, 0, 0);
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isHoriz) {
      ctx.moveTo(w, 0);
      ctx.lineTo(w, pH);
    } else {
      ctx.moveTo(0, pH);
      ctx.lineTo(w, pH);
    }
    ctx.stroke();
    if (mergeSign) {
      const fitted = isHoriz
        ? drawImageFitted(mergeSign.img, w - 16, pH - 16, 'contain', '#ffffff')
        : drawImageFitted(mergeSign.img, w - 16, sH - 16, 'contain', '#ffffff');
      ctx.drawImage(fitted, isHoriz ? w + 8 : 8, isHoriz ? 8 : pH + 8);
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, c.width, c.height);
    return c;
  };

  useEffect(() => {
    if (subTab !== 'merge' || !mergePreviewRef.current) return;
    const out = renderMergeCanvas();
    mergePreviewRef.current.width = out.width;
    mergePreviewRef.current.height = out.height;
    mergePreviewRef.current.getContext('2d').drawImage(out, 0, 0);
  });

  const exportSignatureCanvas = async (srcCanvas, namePrefix) => {
    const w = unitToPixels(signPreset.w, signPreset.unit, signPreset.dpi);
    const h = unitToPixels(signPreset.h, signPreset.unit, signPreset.dpi);
    const mime = transparentBg ? 'image/png' : 'image/jpeg';
    const working = autoTrim ? autoCropCanvas(srcCanvas, 10) : srcCanvas;
    const fitted = drawImageFitted(
      working,
      w,
      h,
      'contain',
      transparentBg ? 'transparent' : '#ffffff'
    );
    const enc = await encodeCanvasToTargetKB(fitted, {
      mime,
      targetKB: Math.max(5, Number(maxKB) || 20),
      dpi: signPreset.dpi,
      allowDownscale: false,
    });
    const ext = transparentBg ? 'png' : 'jpg';
    downloadBlob(enc.blob, `${namePrefix}_${w}x${h}.${ext}`);
    setStatus(`Saved ${w}×${h} px • ${signPreset.dpi} DPI • ${formatBytes(enc.blob.size)}`);
  };

  const handleDownloadDraw = () => {
    const src = padRef.current;
    if (!transparentBg || !src) return exportSignatureCanvas(src, 'signature');
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) d[i + 3] = 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return exportSignatureCanvas(c, 'signature');
  };

  const handleDownloadType = () => {
    const c = document.createElement('canvas');
    c.width = 700;
    c.height = 240;
    const ctx = c.getContext('2d');
    if (!transparentBg) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.fillStyle = inkColor;
    ctx.font = `italic 84px ${CURSIVE_FONTS[fontIdx].css}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName || 'Signature', c.width / 2, c.height / 2, c.width - 40);
    return exportSignatureCanvas(c, 'typed_signature');
  };

  const handleDownloadClean = () => {
    const c = renderCleanCanvas();
    if (!c) return;
    return exportSignatureCanvas(c, 'cleaned_signature');
  };

  const handleDownloadMerge = async () => {
    const c = renderMergeCanvas();
    const enc = await encodeCanvasToTargetKB(c, {
      mime: 'image/jpeg',
      targetKB: Math.max(10, Number(mergeKB) || 100),
      dpi: 200,
      allowDownscale: true,
    });
    downloadBlob(enc.blob, `photo_and_signature_${enc.width}x${enc.height}.jpg`);
    setStatus(`Saved merged Photo+Signature (${enc.width}×${enc.height} px • ${formatBytes(enc.blob.size)})`);
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Signature Generator, Scanned Signature Cleaner &amp; Photo+Sign Merger</h2>
        <p>
          Draw or type a signature, clean shadows from scanned paper signatures to pure white, resize to 140×60 px / 6×2 cm @300 DPI, or merge Photo &amp; Signature into one JPEG.
        </p>
      </div>

      <div className="pt-subtabs">
        <button type="button" className={`pt-subtab ${subTab === 'draw' ? 'active' : ''}`} onClick={() => setSubTab('draw')}>Draw Signature</button>
        <button type="button" className={`pt-subtab ${subTab === 'type' ? 'active' : ''}`} onClick={() => setSubTab('type')}>Type Signature</button>
        <button type="button" className={`pt-subtab ${subTab === 'clean' ? 'active' : ''}`} onClick={() => setSubTab('clean')}>Clean Scanned Sign</button>
        <button type="button" className={`pt-subtab ${subTab === 'merge' ? 'active' : ''}`} onClick={() => setSubTab('merge')}>Merge Photo &amp; Sign</button>
      </div>

      {subTab !== 'merge' && (
        <div className="pt-row-3" style={{ marginBottom: 14 }}>
          <div className="pt-field">
            <label htmlFor="sg-size">Output Signature Size</label>
            <select
              id="sg-size"
              value={sizeId}
              onChange={(e) => {
                setSizeId(e.target.value);
                const found = SIGN_SIZES.find((s) => s.id === e.target.value);
                if (found) setMaxKB(found.maxKB);
              }}
            >
              {SIGN_SIZES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="pt-field">
            <label htmlFor="sg-ink">Ink Color</label>
            <select id="sg-ink" value={inkColor} onChange={(e) => setInkColor(e.target.value)}>
              <option value="#0f172a">Black Ink</option>
              <option value="#1d4ed8">Blue Ink</option>
              <option value="#0b2a66">Dark Blue Ink</option>
            </select>
          </div>
          <div className="pt-field">
            <label htmlFor="sg-kb">Max Size (KB)</label>
            <input id="sg-kb" type="number" min={5} max={500} value={maxKB} onChange={(e) => setMaxKB(e.target.value)} />
          </div>
        </div>
      )}

      {subTab === 'draw' && (
        <div className="pt-controls">
          <div className="pt-preview-panel">
            <canvas
              ref={padRef}
              width={600}
              height={200}
              className="pt-sign-pad"
              onPointerDown={onPadDown}
              onPointerMove={onPadMove}
              onPointerUp={onPadUp}
              onPointerCancel={onPadUp}
            />
            <div className="pt-check-row">
              <label className="pt-check">
                Pen Thickness:
                <input type="range" min={1} max={10} value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} style={{ width: 110 }} />
              </label>
              <label className="pt-check">
                <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
                Transparent PNG
              </label>
              <label className="pt-check">
                <input type="checkbox" checked={autoTrim} onChange={(e) => setAutoTrim(e.target.checked)} />
                Auto-trim whitespace
              </label>
            </div>
            <div className="pt-actions">
              <button type="button" className="pt-btn pt-btn-secondary" onClick={undoPad}>
                <Undo2 size={15} /> Undo
              </button>
              <button type="button" className="pt-btn pt-btn-secondary" onClick={clearPad}>
                <Eraser size={15} /> Clear Pad
              </button>
              <button type="button" className="pt-btn pt-btn-success" onClick={handleDownloadDraw}>
                <Download size={15} /> Download Signature
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'type' && (
        <div className="pt-controls">
          <div className="pt-row">
            <div className="pt-field">
              <label htmlFor="sg-typed">Type Your Name</label>
              <input id="sg-typed" type="text" value={typedName} onChange={(e) => setTypedName(e.target.value)} />
            </div>
            <div className="pt-field">
              <label htmlFor="sg-font">Handwriting Style</label>
              <select id="sg-font" value={fontIdx} onChange={(e) => setFontIdx(Number(e.target.value))}>
                {CURSIVE_FONTS.map((f, i) => (
                  <option key={f.label} value={i}>{f.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="pt-preview-panel" style={{ background: '#ffffff' }}>
            <div
              style={{
                fontFamily: CURSIVE_FONTS[fontIdx].css,
                fontStyle: 'italic',
                fontSize: 52,
                color: inkColor,
                padding: '22px 16px',
              }}
            >
              {typedName || 'Signature'}
            </div>
            <div className="pt-actions">
              <label className="pt-check">
                <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
                Transparent PNG
              </label>
              <button type="button" className="pt-btn pt-btn-success" onClick={handleDownloadType}>
                <Download size={15} /> Download Signature
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'clean' && (
        <div className="pt-grid-2">
          <div className="pt-controls">
            <label className="pt-dropzone">
              <Upload size={22} color="#0b2a66" />
              <strong>{scanSrc ? scanSrc.name : 'Upload photographed/scanned signature'}</strong>
              <span>Removes grey paper background &amp; darkens ink cleanly</span>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const loaded = await loadImageFile(file);
                  setScanSrc({ ...loaded, name: file.name });
                }}
              />
            </label>
            <div className="pt-field">
              <label htmlFor="sg-th">Paper Whiteness Threshold ({threshold})</label>
              <input id="sg-th" type="range" min={80} max={240} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
            </div>
            <div className="pt-check-row">
              <label className="pt-check">
                <input type="checkbox" checked={recolorInk} onChange={(e) => setRecolorInk(e.target.checked)} />
                Enhance ink with selected ink color
              </label>
              <label className="pt-check">
                <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} />
                Transparent PNG
              </label>
            </div>
            <button type="button" className="pt-btn pt-btn-success" disabled={!scanSrc} onClick={handleDownloadClean}>
              <Download size={15} /> Download Clean Signature
            </button>
          </div>
          <div className="pt-preview-panel">
            {scanSrc ? (
              <div className="pt-preview-box">
                <canvas ref={cleanPreviewRef} />
              </div>
            ) : (
              <div className="pt-empty">Upload a scanned signature image to preview cleanup.</div>
            )}
          </div>
        </div>
      )}

      {subTab === 'merge' && (
        <div className="pt-grid-2">
          <div className="pt-controls">
            <div className="pt-row">
              <label className="pt-dropzone" style={{ padding: 14 }}>
                <Upload size={18} color="#0b2a66" />
                <strong>{mergePhoto ? 'Photo Ready' : 'Upload Photo'}</strong>
                <span>{mergePhoto ? mergePhoto.name : 'Passport photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const loaded = await loadImageFile(f);
                    setMergePhoto({ ...loaded, name: f.name });
                  }}
                />
              </label>
              <label className="pt-dropzone" style={{ padding: 14 }}>
                <Upload size={18} color="#0b2a66" />
                <strong>{mergeSign ? 'Signature Ready' : 'Upload Signature'}</strong>
                <span>{mergeSign ? mergeSign.name : 'Signature image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const loaded = await loadImageFile(f);
                    setMergeSign({ ...loaded, name: f.name });
                  }}
                />
              </label>
            </div>
            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="mg-w">Width (px)</label>
                <input id="mg-w" type="number" min={150} max={1600} value={mergeWidth} onChange={(e) => setMergeWidth(e.target.value)} />
              </div>
              <div className="pt-field">
                <label htmlFor="mg-ph">Photo Height (px)</label>
                <input id="mg-ph" type="number" min={100} max={1800} value={mergePhotoH} onChange={(e) => setMergePhotoH(e.target.value)} />
              </div>
              <div className="pt-field">
                <label htmlFor="mg-sh">Sign Height (px)</label>
                <input id="mg-sh" type="number" min={60} max={600} value={mergeSignH} onChange={(e) => setMergeSignH(e.target.value)} />
              </div>
            </div>
            <div className="pt-row">
              <div className="pt-field">
                <label htmlFor="mg-ly">Merge Layout</label>
                <select id="mg-ly" value={mergeLayout} onChange={(e) => setMergeLayout(e.target.value)}>
                  <option value="vertical">Vertical (Photo Above Sign)</option>
                  <option value="horizontal">Horizontal (Side by Side)</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="mg-kb">Max Output File Size (KB)</label>
                <input id="mg-kb" type="number" min={15} max={2048} value={mergeKB} onChange={(e) => setMergeKB(e.target.value)} />
              </div>
            </div>
            <button type="button" className="pt-btn pt-btn-success" disabled={!mergePhoto || !mergeSign} onClick={handleDownloadMerge}>
              <Download size={15} /> Download Merged Photo + Signature
            </button>
          </div>
          <div className="pt-preview-panel">
            <div className="pt-preview-box">
              <canvas ref={mergePreviewRef} />
            </div>
          </div>
        </div>
      )}

      {status && <div className="pt-alert pt-alert-success" style={{ marginTop: 12 }}>{status}</div>}
    </div>
  );
}
