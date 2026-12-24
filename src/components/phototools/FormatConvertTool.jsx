import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Upload } from 'lucide-react';
import {
  buildIcoFromCanvas,
  canvasToBlob,
  drawImageFitted,
  encodeCanvasToBmp,
  formatBytes,
  loadImageFile,
  sanitizeBaseName,
  setJpegDpi,
} from '../../utils/imageTools.js';

const TARGET_FORMATS = [
  { id: 'jpg', label: 'JPG (.jpg)', mime: 'image/jpeg' },
  { id: 'jpeg', label: 'JPEG (.jpeg)', mime: 'image/jpeg' },
  { id: 'png', label: 'PNG (.png)', mime: 'image/png' },
  { id: 'webp', label: 'WebP (.webp)', mime: 'image/webp' },
  { id: 'bmp', label: 'BMP (.bmp 24-bit)', mime: 'image/bmp' },
  { id: 'ico', label: 'ICO Favicon (.ico)', mime: 'image/x-icon' },
];

const ALL_ICO_SIZES = [16, 32, 48, 64, 128, 256];

export default function FormatConvertTool() {
  const [files, setFiles] = useState([]);
  const [targetId, setTargetId] = useState('jpg');
  const [quality, setQuality] = useState(92);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [dpi, setDpi] = useState(300);
  const [icoSizes, setIcoSizes] = useState([16, 32, 48, 64]);
  const [outputs, setOutputs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);
  useEffect(() => () => outputs.forEach((o) => URL.revokeObjectURL(o.url)), [outputs]);

  const toggleIcoSize = (s) => {
    setIcoSizes((prev) =>
      prev.includes(s) ? (prev.length > 1 ? prev.filter((x) => x !== s) : prev) : [...prev, s].sort((a, b) => a - b)
    );
  };

  const handleUpload = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setError('');
    setOutputs([]);
    try {
      const loaded = await Promise.all(
        picked.slice(0, 20).map(async (file) => ({
          ...(await loadImageFile(file)),
          name: file.name,
          size: file.size,
        }))
      );
      setFiles(loaded);
    } catch (err) {
      setError(`${err.message} (Note: HEIC/AVIF decoding depends on your browser.)`);
    }
  };

  const handleConvert = async () => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      const fmt = TARGET_FORMATS.find((f) => f.id === targetId) || TARGET_FORMATS[0];
      const next = [];
      for (const f of files) {
        const canvas = drawImageFitted(
          f.img,
          f.width,
          f.height,
          'stretch',
          fmt.mime === 'image/jpeg' || fmt.mime === 'image/bmp' ? bgColor : 'transparent'
        );
        let blob;
        if (fmt.id === 'ico') {
          blob = await buildIcoFromCanvas(canvas, icoSizes);
        } else if (fmt.id === 'bmp') {
          blob = encodeCanvasToBmp(canvas);
        } else {
          blob = await canvasToBlob(canvas, fmt.mime, quality / 100);
          if (fmt.mime === 'image/jpeg' && dpi > 0) {
            blob = await setJpegDpi(blob, dpi);
          }
        }
        next.push({
          filename: `${sanitizeBaseName(f.name)}.${fmt.id}`,
          origSize: f.size,
          size: blob.size,
          url: URL.createObjectURL(blob),
        });
      }
      setOutputs(next);
    } catch (err) {
      setError(err.message || 'Conversion failed.');
    } finally {
      setBusy(false);
    }
  };

  const saveOne = (o) => {
    const a = document.createElement('a');
    a.href = o.url;
    a.download = o.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Image Format Converter (JPG, JPEG, PNG, WebP, BMP, ICO)</h2>
        <p>
          Batch-convert PNG, WebP, AVIF, JFIF, BMP, or JPEG files directly in your browser. Includes true 24-bit BMP and customizable multi-size ICO Favicon output.
        </p>
      </div>

      <div className="pt-grid-2">
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} />
            <strong>{files.length ? `${files.length} image${files.length > 1 ? 's' : ''} ready` : 'Select one or multiple images'}</strong>
            <span>Supports JPG, JPEG, PNG, WebP, JFIF, BMP, AVIF/HEIC (browser-supported)</span>
            <input type="file" accept="image/*" multiple onChange={handleUpload} />
          </label>

          <div className="pt-row-3">
            <div className="pt-field">
              <label htmlFor="cv-fmt">Convert To</label>
              <select id="cv-fmt" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
                {TARGET_FORMATS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="cv-q">Quality ({quality}%)</label>
              <input id="cv-q" type="range" min={20} max={100} value={quality} disabled={targetId === 'png' || targetId === 'ico' || targetId === 'bmp'} onChange={(e) => setQuality(Number(e.target.value))} />
            </div>
            <div className="pt-field">
              <label htmlFor="cv-bg">Transparency Fill</label>
              <input id="cv-bg" type="color" value={bgColor} disabled={targetId !== 'jpg' && targetId !== 'jpeg' && targetId !== 'bmp'} onChange={(e) => setBgColor(e.target.value)} />
            </div>
          </div>

          {targetId === 'ico' && (
            <div className="pt-field">
              <span className="pt-label">Include ICO Icon Sizes (px)</span>
              <div className="pt-presets">
                {ALL_ICO_SIZES.map((s) => (
                  <button key={s} type="button" className={`pt-pill ${icoSizes.includes(s) ? 'active' : ''}`} onClick={() => toggleIcoSize(s)}>
                    {s}×{s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(targetId === 'jpg' || targetId === 'jpeg') && (
            <div className="pt-field" style={{ maxWidth: 200 }}>
              <label htmlFor="cv-dpi">Embed JPEG DPI</label>
              <select id="cv-dpi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                <option value={0}>None / Default</option>
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
                <option value={600}>600 DPI</option>
              </select>
            </div>
          )}

          {error && <div className="pt-alert pt-alert-error">{error}</div>}

          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn-primary" disabled={!files.length || busy} onClick={handleConvert}>
              <RefreshCw size={15} /> {busy ? 'Converting…' : `Convert to .${targetId.toUpperCase()}`}
            </button>
            {outputs.length > 1 && (
              <button type="button" className="pt-btn pt-btn-success" onClick={() => outputs.forEach((o, i) => setTimeout(() => saveOne(o), i * 250))}>
                <Download size={15} /> Download All ({outputs.length})
              </button>
            )}
          </div>
        </div>

        <div className="pt-preview-panel">
          {!outputs.length && <div className="pt-empty">Converted files and size comparison will appear here.</div>}
          {outputs.length > 0 && (
            <div className="pt-file-list">
              {outputs.map((o, idx) => (
                <div key={idx} className="pt-file-item">
                  <div className="pt-file-meta">
                    <img src={o.url} alt={o.filename} />
                    <div>
                      <div className="pt-file-name">{o.filename}</div>
                      <div className="pt-file-sub">{formatBytes(o.origSize)} → <strong>{formatBytes(o.size)}</strong></div>
                    </div>
                  </div>
                  <button type="button" className="pt-btn pt-btn-success" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => saveOne(o)}>
                    <Download size={13} /> Save
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
