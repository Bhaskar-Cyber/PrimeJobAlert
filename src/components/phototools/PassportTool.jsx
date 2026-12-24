import React, { useEffect, useRef, useState } from 'react';
import { Download, Printer, Upload } from 'lucide-react';
import {
  downloadBlob,
  encodeCanvasToTargetKB,
  formatBytes,
  loadImageFile,
  replaceCornerBackground,
  sanitizeBaseName,
  unitToPixels,
} from '../../utils/imageTools.js';

const PASSPORT_SIZES = [
  { id: 'ind_35x45', label: 'India / SSC (3.5×4.5 cm)', unit: 'cm', w: 3.5, h: 4.5, dpi: 300 },
  { id: 'eu_35x45mm', label: '35×45 mm', unit: 'mm', w: 35, h: 45, dpi: 300 },
  { id: 'us_2x2', label: '2×2 Inch (600×600 px)', unit: 'in', w: 2, h: 2, dpi: 300 },
  { id: 'pan', label: 'PAN Card (2.5×3.5 cm)', unit: 'cm', w: 2.5, h: 3.5, dpi: 300 },
  { id: 'p3x4', label: '3×4 Inch', unit: 'in', w: 3, h: 4, dpi: 300 },
];

const BG_SWATCHES = [
  { label: 'Original', value: '' },
  { label: 'White', value: '#ffffff' },
  { label: 'Light Blue', value: '#dbeafe' },
  { label: 'Sky Blue', value: '#38bdf8' },
  { label: 'Red', value: '#dc2626' },
  { label: 'Light Grey', value: '#e2e8f0' },
];

export default function PassportTool() {
  const [source, setSource] = useState(null);
  const [sizeId, setSizeId] = useState('ind_35x45');
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [replaceBg, setReplaceBg] = useState('');
  const [bgTolerance, setBgTolerance] = useState(38);
  const [addNameDob, setAddNameDob] = useState(true);
  const [candidateName, setCandidateName] = useState('RAHUL SHARMA');
  const [dateLabel, setDateLabel] = useState('DOP');
  const [dateValue, setDateValue] = useState(() => new Date().toISOString().slice(0, 10));
  const [stripHeightPct, setStripHeightPct] = useState(18);
  const [borderWidth, setBorderWidth] = useState(2);
  const [borderColor, setBorderColor] = useState('#0f172a');
  const [maxKB, setMaxKB] = useState(50);
  const [limitKB, setLimitKB] = useState(true);
  const [sheetLayout, setSheetLayout] = useState('4x6'); // '4x6' | 'a4'
  const [sheetCount, setSheetCount] = useState(8);
  const [showGuide, setShowGuide] = useState(true);
  const [lastInfo, setLastInfo] = useState('');
  const [error, setError] = useState('');
  const previewRef = useRef(null);

  const selectedPreset = PASSPORT_SIZES.find((s) => s.id === sizeId) || PASSPORT_SIZES[0];

  useEffect(() => {
    return () => {
      if (source?.url) URL.revokeObjectURL(source.url);
    };
  }, [source]);

  const formatDisplayDate = (iso) => {
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  };

  const renderPassportCanvas = () => {
    const w = unitToPixels(selectedPreset.w, selectedPreset.unit, selectedPreset.dpi);
    const h = unitToPixels(selectedPreset.h, selectedPreset.unit, selectedPreset.dpi);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = replaceBg || '#ffffff';
    ctx.fillRect(0, 0, w, h);

    if (source) {
      const stripH = addNameDob ? Math.round((h * stripHeightPct) / 100) : 0;
      const photoH = h - stripH;

      // Render photo into temp canvas so background replacement only affects photo area
      const pCanvas = document.createElement('canvas');
      pCanvas.width = w;
      pCanvas.height = photoH;
      const pCtx = pCanvas.getContext('2d');
      pCtx.fillStyle = replaceBg || '#ffffff';
      pCtx.fillRect(0, 0, w, photoH);
      pCtx.imageSmoothingEnabled = true;
      pCtx.imageSmoothingQuality = 'high';

      const coverScale = Math.max(w / source.width, photoH / source.height) * zoom;
      const dw = source.width * coverScale;
      const dh = source.height * coverScale;
      const dx = (w - dw) / 2 + (offsetX / 100) * w * 0.5;
      const dy = (photoH - dh) / 2 + (offsetY / 100) * photoH * 0.5;
      pCtx.drawImage(source.img, dx, dy, dw, dh);

      if (replaceBg) {
        replaceCornerBackground(pCanvas, replaceBg, bgTolerance);
      }

      ctx.drawImage(pCanvas, 0, 0);

      if (addNameDob && stripH > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, photoH, w, stripH);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = Math.max(1, Math.round(w * 0.004));
        ctx.beginPath();
        ctx.moveTo(0, photoH);
        ctx.lineTo(w, photoH);
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const line1 = candidateName.trim().toUpperCase();
        const line2 = dateValue ? `${dateLabel}: ${formatDisplayDate(dateValue)}` : '';
        const fontBase = Math.max(11, Math.round(stripH * (line1 && line2 ? 0.34 : 0.44)));
        ctx.font = `700 ${fontBase}px Arial, sans-serif`;
        if (line1 && line2) {
          ctx.fillText(line1, w / 2, photoH + stripH * 0.32, w - 16);
          ctx.font = `600 ${Math.round(fontBase * 0.9)}px Arial, sans-serif`;
          ctx.fillText(line2, w / 2, photoH + stripH * 0.72, w - 16);
        } else if (line1 || line2) {
          ctx.fillText(line1 || line2, w / 2, photoH + stripH * 0.5, w - 16);
        }
      }
    }

    if (borderWidth > 0) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth * 2;
      ctx.strokeRect(0, 0, w, h);
    }

    return canvas;
  };

  useEffect(() => {
    if (!previewRef.current) return;
    const out = renderPassportCanvas();
    const target = previewRef.current;
    target.width = out.width;
    target.height = out.height;
    const ctx = target.getContext('2d');
    ctx.clearRect(0, 0, out.width, out.height);
    ctx.drawImage(out, 0, 0);

    // Optional alignment guide overlay (never included in exported file)
    if (showGuide) {
      const stripH = addNameDob ? Math.round((out.height * stripHeightPct) / 100) : 0;
      const ph = out.height - stripH;
      ctx.save();
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.78)';
      ctx.lineWidth = Math.max(2, Math.round(out.width * 0.005));
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(out.width / 2, ph * 0.44, out.width * 0.28, ph * 0.31, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(out.width * 0.12, ph * 0.41);
      ctx.lineTo(out.width * 0.88, ph * 0.41);
      ctx.stroke();
      ctx.restore();
    }
  });

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setLastInfo('');
    try {
      const loaded = await loadImageFile(file);
      setSource({ ...loaded, name: file.name, size: file.size });
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadSingle = async () => {
    if (!source) return;
    setError('');
    const canvas = renderPassportCanvas();
    const enc = await encodeCanvasToTargetKB(canvas, {
      mime: 'image/jpeg',
      targetKB: limitKB ? Math.max(10, Number(maxKB) || 50) : 5000,
      dpi: selectedPreset.dpi,
      allowDownscale: false,
    });
    downloadBlob(enc.blob, `${sanitizeBaseName(source.name)}_passport.jpg`);
    setLastInfo(`Downloaded ${enc.width}×${enc.height} px • ${selectedPreset.dpi} DPI • ${formatBytes(enc.blob.size)}`);
  };

  const handleDownloadSheet = async () => {
    if (!source) return;
    setError('');
    const photoCanvas = renderPassportCanvas();
    const sheetW = sheetLayout === 'a4' ? unitToPixels(21, 'cm', 300) : unitToPixels(6, 'in', 300);
    const sheetH = sheetLayout === 'a4' ? unitToPixels(29.7, 'cm', 300) : unitToPixels(4, 'in', 300);
    const canvas = document.createElement('canvas');
    canvas.width = sheetW;
    canvas.height = sheetH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheetW, sheetH);

    const gap = 28;
    const margin = 40;
    const pw = photoCanvas.width;
    const ph = photoCanvas.height;
    const cols = Math.max(1, Math.floor((sheetW - margin * 2 + gap) / (pw + gap)));
    const rows = Math.max(1, Math.floor((sheetH - margin * 2 + gap) / (ph + gap)));
    const maxPhotos = Math.min(Number(sheetCount) || cols * rows, cols * rows);

    const usedCols = Math.min(cols, maxPhotos);
    const usedRows = Math.ceil(maxPhotos / cols);
    const startX = Math.max(margin, (sheetW - (usedCols * pw + (usedCols - 1) * gap)) / 2);
    const startY = Math.max(margin, (sheetH - (usedRows * ph + (usedRows - 1) * gap)) / 2);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    let drawn = 0;
    for (let r = 0; r < usedRows && drawn < maxPhotos; r += 1) {
      for (let c = 0; c < cols && drawn < maxPhotos; c += 1) {
        const x = startX + c * (pw + gap);
        const y = startY + r * (ph + gap);
        ctx.drawImage(photoCanvas, x, y);
        ctx.strokeRect(x - 1, y - 1, pw + 2, ph + 2);
        drawn += 1;
      }
    }

    const enc = await encodeCanvasToTargetKB(canvas, {
      mime: 'image/jpeg',
      targetKB: 4096,
      dpi: 300,
      allowDownscale: false,
    });
    downloadBlob(enc.blob, `${sanitizeBaseName(source.name)}_${sheetLayout}_sheet_${drawn}x.jpg`);
    setLastInfo(`Downloaded printable ${sheetLayout.toUpperCase()} sheet with ${drawn} copies (${formatBytes(enc.blob.size)}).`);
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Passport Photo Maker, Name &amp; DOB Strip, Background &amp; Print Sheet</h2>
        <p>
          Create SSC / UPSC / IBPS / Visa passport photos with Name &amp; Date of Photo strip, plain-background color replacement, border, and 4×6 or A4 print sheets.
        </p>
      </div>

      <div className="pt-grid-2">
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} color="#0b2a66" />
            <strong>{source ? source.name : 'Upload your portrait photo'}</strong>
            <span>Plain studio/wall backgrounds work best for background color change</span>
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>

          <div className="pt-field">
            <span className="pt-label">Passport / Exam Size</span>
            <div className="pt-presets">
              {PASSPORT_SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`pt-pill ${sizeId === s.id ? 'active' : ''}`}
                  onClick={() => setSizeId(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="pp-zoom">Zoom ({Math.round(zoom * 100)}%)</label>
              <input id="pp-zoom" type="range" min={1} max={2.5} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </div>
            <div className="pt-field">
              <label htmlFor="pp-ox">Pan X ({offsetX}%)</label>
              <input id="pp-ox" type="range" min={-100} max={100} step={2} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
            </div>
            <div className="pt-field">
              <label htmlFor="pp-oy">Pan Y ({offsetY}%)</label>
              <input id="pp-oy" type="range" min={-100} max={100} step={2} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
            </div>
          </div>

          <div className="pt-field">
            <span className="pt-label">Background Color Replacement (Solid/Plain BG)</span>
            <div className="pt-presets">
              {BG_SWATCHES.map((bg) => (
                <button
                  key={bg.label}
                  type="button"
                  className={`pt-pill ${replaceBg === bg.value ? 'active' : ''}`}
                  onClick={() => setReplaceBg(bg.value)}
                >
                  {bg.label}
                </button>
              ))}
            </div>
            {replaceBg && (
              <div className="pt-row" style={{ marginTop: 6 }}>
                <div className="pt-field">
                  <label htmlFor="pp-tol">Match Tolerance ({bgTolerance})</label>
                  <input
                    id="pp-tol"
                    type="range"
                    min={10}
                    max={110}
                    value={bgTolerance}
                    onChange={(e) => setBgTolerance(Number(e.target.value))}
                  />
                </div>
                <div className="pt-field">
                  <label htmlFor="pp-bgc">Custom Color</label>
                  <input id="pp-bgc" type="color" value={replaceBg} onChange={(e) => setReplaceBg(e.target.value)} />
                </div>
              </div>
            )}
          </div>

          <div className="pt-check-row">
            <label className="pt-check">
              <input type="checkbox" checked={addNameDob} onChange={(e) => setAddNameDob(e.target.checked)} />
              Add Name &amp; Date Strip (SSC / Railway / PSC)
            </label>
            <label className="pt-check">
              <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} />
              Show Head/Eye Alignment Guide (preview only)
            </label>
          </div>

          {addNameDob && (
            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="pp-name">Candidate Name</label>
                <input
                  id="pp-name"
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                />
              </div>
              <div className="pt-field">
                <label htmlFor="pp-dlabel">Date Label</label>
                <select id="pp-dlabel" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)}>
                  <option value="DOP">DOP (Date of Photo)</option>
                  <option value="DOB">DOB (Date of Birth)</option>
                  <option value="DATE">DATE</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="pp-dval">Date</label>
                <input id="pp-dval" type="date" value={dateValue} onChange={(e) => setDateValue(e.target.value)} />
              </div>
            </div>
          )}

          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="pp-bw">Border Width (px)</label>
              <input id="pp-bw" type="number" min={0} max={20} value={borderWidth} onChange={(e) => setBorderWidth(Number(e.target.value))} />
            </div>
            <div className="pt-field">
              <label htmlFor="pp-bc">Border Color</label>
              <input id="pp-bc" type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} />
            </div>
            {addNameDob && (
              <div className="pt-field">
                <label htmlFor="pp-sh">Strip Height ({stripHeightPct}%)</label>
                <input id="pp-sh" type="range" min={10} max={28} value={stripHeightPct} onChange={(e) => setStripHeightPct(Number(e.target.value))} />
              </div>
            )}
          </div>

          <div className="pt-row-3">
            <label className="pt-check" style={{ alignSelf: 'end', paddingBottom: 6 }}>
              <input type="checkbox" checked={limitKB} onChange={(e) => setLimitKB(e.target.checked)} />
              Max ≤
              <input type="number" min={10} max={2048} value={maxKB} onChange={(e) => setMaxKB(e.target.value)} disabled={!limitKB} style={{ width: 66, padding: '4px 6px' }} />
              KB
            </label>
            <div className="pt-field">
              <label htmlFor="pp-sheet">Print Sheet</label>
              <select id="pp-sheet" value={sheetLayout} onChange={(e) => setSheetLayout(e.target.value)}>
                <option value="4x6">4 × 6 Inch Photo Paper</option>
                <option value="a4">A4 Sheet</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="pp-cnt">Copies on Sheet</label>
              <input id="pp-cnt" type="number" min={1} max={36} value={sheetCount} onChange={(e) => setSheetCount(Number(e.target.value))} />
            </div>
          </div>

          {error && <div className="pt-alert pt-alert-error">{error}</div>}
          {lastInfo && <div className="pt-alert pt-alert-success">{lastInfo}</div>}

          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn-primary" disabled={!source} onClick={handleDownloadSingle}>
              <Download size={15} />
              Download Single Photo
            </button>
            <button type="button" className="pt-btn pt-btn-success" disabled={!source} onClick={handleDownloadSheet}>
              <Printer size={15} />
              Download Print Sheet
            </button>
          </div>
        </div>

        <div className="pt-preview-panel">
          <div className="pt-preview-box">
            <canvas ref={previewRef} />
          </div>
          <p className="pt-note" style={{ textAlign: 'center' }}>
            Preview rendered at {selectedPreset.w} × {selectedPreset.h} {selectedPreset.unit} ({selectedPreset.dpi} DPI).
            {!source ? ' Upload a photo to enable download.' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
