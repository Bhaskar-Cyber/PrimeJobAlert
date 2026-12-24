import React, { useEffect, useRef, useState } from 'react';
import { Download, Lock, Unlock, Upload } from 'lucide-react';
import {
  drawImageFitted,
  encodeCanvasToTargetKB,
  formatBytes,
  loadImageFile,
  pixelsToUnit,
  sanitizeBaseName,
  unitToPixels,
} from '../../utils/imageTools.js';

const OFFICIAL_PRESETS = [
  { id: 'ssc_photo', label: 'SSC Photo (3.5×4.5 cm)', unit: 'cm', w: 3.5, h: 4.5, dpi: 200, maxKB: 50 },
  { id: 'upsc_photo', label: 'UPSC Photo (350×450 px)', unit: 'px', w: 350, h: 450, dpi: 200, maxKB: 100 },
  { id: 'ibps_photo', label: 'IBPS / Bank (200×230 px)', unit: 'px', w: 200, h: 230, dpi: 200, maxKB: 50 },
  { id: 'psc_photo', label: 'State PSC (150×200 px)', unit: 'px', w: 150, h: 200, dpi: 200, maxKB: 50 },
  { id: 'pan_photo', label: 'PAN Card Photo (2.5×3.5 cm)', unit: 'cm', w: 2.5, h: 3.5, dpi: 200, maxKB: 50 },
  { id: 'passport_mm', label: 'Passport (35×45 mm)', unit: 'mm', w: 35, h: 45, dpi: 300, maxKB: 200 },
  { id: 'us_2x2', label: '2 × 2 Inch (600×600 px)', unit: 'in', w: 2, h: 2, dpi: 300, maxKB: 240 },
  { id: 'photo_3x4', label: '3 × 4 Inch', unit: 'in', w: 3, h: 4, dpi: 300, maxKB: 300 },
  { id: 'photo_4x6', label: '4 × 6 Inch', unit: 'in', w: 4, h: 6, dpi: 300, maxKB: 500 },
  { id: 'a4', label: 'A4 Sheet (21×29.7 cm)', unit: 'cm', w: 21, h: 29.7, dpi: 150, maxKB: 1024 },
  { id: 'sig_6x2', label: 'Signature 6×2 cm @300 DPI', unit: 'cm', w: 6, h: 2, dpi: 300, maxKB: 50 },
  { id: 'sig_50x20', label: 'Signature 50×20 mm', unit: 'mm', w: 50, h: 20, dpi: 300, maxKB: 50 },
  { id: 'sig_140x60', label: 'Signature 140×60 px', unit: 'px', w: 140, h: 60, dpi: 200, maxKB: 20 },
  { id: 'thumb_240', label: 'Thumb 240×240 px', unit: 'px', w: 240, h: 240, dpi: 200, maxKB: 50 },
  { id: 'ig_sq', label: 'Instagram Square (1080×1080)', unit: 'px', w: 1080, h: 1080, dpi: 96, maxKB: 1024 },
  { id: 'wa_dp', label: 'WhatsApp DP (500×500)', unit: 'px', w: 500, h: 500, dpi: 96, maxKB: 300 },
  { id: 'yt_banner', label: 'YouTube Banner (2560×1440)', unit: 'px', w: 2560, h: 1440, dpi: 96, maxKB: 2048 },
];

export default function ResizeTool() {
  const [files, setFiles] = useState([]);
  const [presetId, setPresetId] = useState('ssc_photo');
  const [unit, setUnit] = useState('cm');
  const [widthVal, setWidthVal] = useState(3.5);
  const [heightVal, setHeightVal] = useState(4.5);
  const [dpi, setDpi] = useState(200);
  const [lockRatio, setLockRatio] = useState(false);
  const [fitMode, setFitMode] = useState('cover');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [format, setFormat] = useState('image/jpeg');
  const [limitKB, setLimitKB] = useState(true);
  const [maxKB, setMaxKB] = useState(50);
  const [outputs, setOutputs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const livePreviewRef = useRef(null);

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [files]);

  useEffect(() => {
    return () => {
      outputs.forEach((o) => URL.revokeObjectURL(o.url));
    };
  }, [outputs]);

  const targetPxW = Math.min(4000, Math.max(10, unitToPixels(widthVal, unit, dpi)));
  const targetPxH = Math.min(4000, Math.max(10, unitToPixels(heightVal, unit, dpi)));

  // Live preview of first selected image at chosen framing & aspect ratio
  useEffect(() => {
    if (!files[0] || outputs.length > 0 || !livePreviewRef.current) return;
    const maxSide = 480;
    const scale = Math.min(1, maxSide / Math.max(targetPxW, targetPxH));
    const pw = Math.max(24, Math.round(targetPxW * scale));
    const ph = Math.max(24, Math.round(targetPxH * scale));
    const drawn = drawImageFitted(
      files[0].img,
      pw,
      ph,
      fitMode,
      format === 'image/jpeg' ? bgColor : 'transparent'
    );
    livePreviewRef.current.width = pw;
    livePreviewRef.current.height = ph;
    livePreviewRef.current.getContext('2d').drawImage(drawn, 0, 0);
  }, [files, outputs.length, targetPxW, targetPxH, fitMode, format, bgColor]);

  const handleUnitChange = (nextUnit) => {
    const pxW = unitToPixels(widthVal, unit, dpi);
    const pxH = unitToPixels(heightVal, unit, dpi);
    setUnit(nextUnit);
    setPresetId('custom');
    if (pxW > 0) setWidthVal(pixelsToUnit(pxW, nextUnit, dpi));
    if (pxH > 0) setHeightVal(pixelsToUnit(pxH, nextUnit, dpi));
  };

  const handleUpload = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setError('');
    setOutputs([]);
    try {
      const loaded = await Promise.all(
        picked.slice(0, 20).map(async (file) => {
          const res = await loadImageFile(file);
          return { ...res, name: file.name, size: file.size };
        })
      );
      setFiles(loaded);
    } catch (err) {
      setError(err.message);
    }
  };

  const applyPreset = (p) => {
    setPresetId(p.id);
    setUnit(p.unit);
    setWidthVal(p.w);
    setHeightVal(p.h);
    setDpi(p.dpi);
    setMaxKB(p.maxKB);
    setLockRatio(false);
  };

  const handleWidthChange = (val) => {
    setPresetId('custom');
    const num = Number(val);
    setWidthVal(val);
    if (lockRatio && files[0] && num > 0) {
      const ratio = files[0].height / files[0].width;
      setHeightVal(Number((num * ratio).toFixed(unit === 'px' ? 0 : 2)));
    }
  };

  const handleHeightChange = (val) => {
    setPresetId('custom');
    const num = Number(val);
    setHeightVal(val);
    if (lockRatio && files[0] && num > 0) {
      const ratio = files[0].width / files[0].height;
      setWidthVal(Number((num * ratio).toFixed(unit === 'px' ? 0 : 2)));
    }
  };

  const handleResizeAll = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      const next = [];
      for (const item of files) {
        const canvas = drawImageFitted(
          item.img,
          targetPxW,
          targetPxH,
          fitMode,
          format === 'image/jpeg' ? bgColor : 'transparent'
        );
        const enc = await encodeCanvasToTargetKB(canvas, {
          mime: format,
          targetKB: limitKB ? Math.max(5, Number(maxKB) || 50) : 25000,
          dpi: Number(dpi) || 0,
          allowDownscale: false,
        });
        next.push({
          name: item.name,
          origSize: item.size,
          url: URL.createObjectURL(enc.blob),
          size: enc.blob.size,
          width: enc.width,
          height: enc.height,
          filename: `${sanitizeBaseName(item.name)}_${enc.width}x${enc.height}.${ext}`,
        });
      }
      setOutputs(next);
    } catch (err) {
      setError(err.message || 'Resize failed.');
    } finally {
      setBusy(false);
    }
  };

  const downloadOne = (o) => {
    const a = document.createElement('a');
    a.href = o.url;
    a.download = o.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadAll = () => {
    outputs.forEach((o, i) => {
      setTimeout(() => downloadOne(o), i * 250);
    });
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Resize Image (Pixel, CM, MM, Inch) &amp; Official Exam Sizes</h2>
        <p>
          Single or bulk resize up to 20 images at once with exact DPI metadata and official SSC, UPSC, IBPS, PSC, PAN Card, Passport, A4 &amp; Signature presets.
        </p>
      </div>

      <div className="pt-grid-2">
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} color="#0b2a66" />
            <strong>
              {files.length
                ? `${files.length} image${files.length > 1 ? 's' : ''} selected`
                : 'Select one or multiple images (Bulk Resize)'}
            </strong>
            <span>Up to 20 images • JPG, PNG, WebP</span>
            <input type="file" accept="image/*" multiple onChange={handleUpload} />
          </label>

          <div className="pt-field">
            <span className="pt-label">Official Size Presets</span>
            <div className="pt-presets">
              {OFFICIAL_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`pt-pill ${presetId === p.id ? 'active' : ''}`}
                  onClick={() => applyPreset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="rz-unit">Unit</label>
              <select
                id="rz-unit"
                value={unit}
                onChange={(e) => handleUnitChange(e.target.value)}
              >
                <option value="px">Pixels (px)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="mm">Millimeters (mm)</option>
                <option value="in">Inches (in)</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="rz-w">Width ({unit})</label>
              <input
                id="rz-w"
                type="number"
                step={unit === 'px' ? 1 : 0.1}
                min={0.1}
                value={widthVal}
                onChange={(e) => handleWidthChange(e.target.value)}
              />
            </div>
            <div className="pt-field">
              <label htmlFor="rz-h">Height ({unit})</label>
              <input
                id="rz-h"
                type="number"
                step={unit === 'px' ? 1 : 0.1}
                min={0.1}
                value={heightVal}
                onChange={(e) => handleHeightChange(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="rz-dpi">DPI</label>
              <select id="rz-dpi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                <option value={72}>72 DPI</option>
                <option value={96}>96 DPI</option>
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
                <option value={600}>600 DPI</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="rz-fit">Fit Mode</label>
              <select id="rz-fit" value={fitMode} onChange={(e) => setFitMode(e.target.value)}>
                <option value="cover">Cover (Crop to fit)</option>
                <option value="contain">Contain (No crop, pad BG)</option>
                <option value="stretch">Stretch exactly</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="rz-fmt">Format</label>
              <select id="rz-fmt" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="image/jpeg">JPG / JPEG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          <div className="pt-check-row">
            <button
              type="button"
              className={`pt-pill ${lockRatio ? 'active' : ''}`}
              onClick={() => setLockRatio((v) => !v)}
            >
              {lockRatio ? <Lock size={12} style={{ verticalAlign: -1, marginRight: 4 }} /> : <Unlock size={12} style={{ verticalAlign: -1, marginRight: 4 }} />}
              Aspect Ratio {lockRatio ? 'Locked' : 'Unlocked'}
            </button>
            <label className="pt-check">
              <input type="checkbox" checked={limitKB} onChange={(e) => setLimitKB(e.target.checked)} />
              Cap file size ≤
              <input
                type="number"
                min={5}
                max={10240}
                disabled={!limitKB}
                value={maxKB}
                onChange={(e) => setMaxKB(e.target.value)}
                style={{ width: 72, padding: '4px 6px' }}
              />
              KB
            </label>
            <label className="pt-check">
              BG:
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: 34, height: 26, padding: 1 }} />
            </label>
          </div>

          <div className="pt-alert pt-alert-info">
            Output pixel size: <strong>{targetPxW} × {targetPxH} px</strong> at <strong>{dpi} DPI</strong>
            {unit !== 'px' ? ` (${widthVal} × ${heightVal} ${unit})` : ''}.
          </div>

          {error && <div className="pt-alert pt-alert-error">{error}</div>}

          <div className="pt-actions">
            <button
              type="button"
              className="pt-btn pt-btn-primary"
              disabled={!files.length || busy}
              onClick={handleResizeAll}
            >
              {busy ? 'Resizing…' : `Resize ${files.length > 1 ? `All (${files.length})` : 'Image'}`}
            </button>
            {outputs.length > 1 && (
              <button type="button" className="pt-btn pt-btn-success" onClick={downloadAll}>
                <Download size={15} />
                Download All ({outputs.length})
              </button>
            )}
          </div>
        </div>

        <div className="pt-preview-panel">
          {!outputs.length && !files.length && (
            <div className="pt-empty">Upload image(s) and choose a preset or custom dimension.</div>
          )}
          {!outputs.length && files.length > 0 && (
            <>
              <div className="pt-preview-box">
                <canvas ref={livePreviewRef} />
              </div>
              <div className="pt-file-list">
                {files.map((f, idx) => (
                  <div key={idx} className="pt-file-item">
                    <div className="pt-file-meta">
                      <img src={f.url} alt={f.name} />
                      <div>
                        <div className="pt-file-name">{f.name}</div>
                        <div className="pt-file-sub">
                          {f.width} × {f.height} px • {formatBytes(f.size)}
                        </div>
                      </div>
                    </div>
                    <span className="pt-file-sub">Live Preview</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {outputs.length > 0 && (
            <>
              <div className="pt-preview-box">
                <img src={outputs[0].url} alt="Resized preview" />
              </div>
              <div className="pt-file-list">
                {outputs.map((o, idx) => (
                  <div key={idx} className="pt-file-item">
                    <div className="pt-file-meta">
                      <img src={o.url} alt={o.filename} />
                      <div>
                        <div className="pt-file-name">{o.filename}</div>
                        <div className="pt-file-sub">
                          {o.width} × {o.height} px • {formatBytes(o.origSize)} → <strong>{formatBytes(o.size)}</strong>
                        </div>
                      </div>
                    </div>
                    <button type="button" className="pt-btn pt-btn-success" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => downloadOne(o)}>
                      <Download size={13} /> Save
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
