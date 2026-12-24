import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from 'lucide-react';
import {
  canvasToBlob,
  downloadBlob,
  drawImageFitted,
  formatBytes,
  loadImageFile,
} from '../../utils/imageTools.js';

const LAYOUTS = [
  { id: '2h', label: '2 Photos (Side by Side)', cols: 2, rows: 1, slots: 2 },
  { id: '2v', label: '2 Photos (Top & Bottom)', cols: 1, rows: 2, slots: 2 },
  { id: '3h', label: '3 Photos (Row)', cols: 3, rows: 1, slots: 3 },
  { id: '4g', label: '4 Photos (2 × 2 Grid)', cols: 2, rows: 2, slots: 4 },
  { id: '6g', label: '6 Photos (3 × 2 Grid)', cols: 3, rows: 2, slots: 6 },
];

export default function CollageTool() {
  const [layoutId, setLayoutId] = useState('4g');
  const [photos, setPhotos] = useState([]);
  const [canvasSize, setCanvasSize] = useState(1200);
  const [gap, setGap] = useState(16);
  const [radius, setRadius] = useState(8);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [status, setStatus] = useState('');
  const previewRef = useRef(null);

  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[3];

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), [photos]);

  const renderCollage = () => {
    const outW = Math.max(400, Number(canvasSize) || 1200);
    const outH = layout.rows > layout.cols
      ? Math.round((outW * layout.rows) / layout.cols)
      : Math.round((outW * Math.max(1, layout.rows)) / Math.max(1, layout.cols));
    const g = Math.max(0, Number(gap) || 0);
    const cellW = Math.floor((outW - g * (layout.cols + 1)) / layout.cols);
    const cellH = Math.floor((outH - g * (layout.rows + 1)) / layout.rows);

    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, outW, outH);

    for (let i = 0; i < layout.slots; i += 1) {
      const col = i % layout.cols;
      const row = Math.floor(i / layout.cols);
      const x = g + col * (cellW + g);
      const y = g + row * (cellH + g);
      const p = photos[i];

      ctx.save();
      ctx.beginPath();
      if (radius > 0 && ctx.roundRect) {
        ctx.roundRect(x, y, cellW, cellH, Math.min(radius, cellW / 4, cellH / 4));
      } else {
        ctx.rect(x, y, cellW, cellH);
      }
      ctx.clip();

      if (p) {
        const fitted = drawImageFitted(p.img, cellW, cellH, 'cover', bgColor);
        ctx.drawImage(fitted, x, y);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.fillStyle = '#64748b';
        ctx.font = '600 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Slot ${i + 1}`, x + cellW / 2, y + cellH / 2);
      }
      ctx.restore();
    }
    return c;
  };

  useEffect(() => {
    if (!previewRef.current) return;
    const c = renderCollage();
    previewRef.current.width = c.width;
    previewRef.current.height = c.height;
    previewRef.current.getContext('2d').drawImage(c, 0, 0);
  });

  const handleUpload = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    const loaded = await Promise.all(
      picked.slice(0, 6).map(async (f) => ({ ...(await loadImageFile(f)), name: f.name }))
    );
    setPhotos((prev) => [...prev, ...loaded].slice(0, 6));
    setStatus('');
  };

  const handleDownload = async () => {
    const c = renderCollage();
    const blob = await canvasToBlob(c, 'image/jpeg', 0.92);
    downloadBlob(blob, `collage_${layoutId}_${c.width}x${c.height}.jpg`);
    setStatus(`Downloaded ${c.width}×${c.height} px collage (${formatBytes(blob.size)}).`);
  };

  return (
    <div className="ps-card">
      <div className="ps-card-head">
        <h2>Photo Collage Maker (2, 3, 4 &amp; 6-Photo Grids)</h2>
        <p>Combine multiple IDs, documents, or photos into a neat collage with custom spacing, rounded corners, and background color.</p>
      </div>

      <div className="ps-grid-2">
        <div className="ps-controls">
          <label className="ps-dropzone">
            <Upload size={22} />
            <strong>{photos.length ? `${photos.length} / 6 photos added` : 'Select 2 to 6 photos for collage'}</strong>
            <span>Click again to add more photos</span>
            <input type="file" accept="image/*" multiple onChange={handleUpload} />
          </label>

          <div className="ps-field">
            <span className="ps-label">Grid Layout</span>
            <div className="ps-presets">
              {LAYOUTS.map((l) => (
                <button key={l.id} type="button" className={`ps-pill ${layoutId === l.id ? 'active' : ''}`} onClick={() => setLayoutId(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ps-row-3">
            <div className="ps-field">
              <label htmlFor="cl-sz">Width (px)</label>
              <input id="cl-sz" type="number" min={600} max={2400} step={100} value={canvasSize} onChange={(e) => setCanvasSize(Number(e.target.value))} />
            </div>
            <div className="ps-field">
              <label htmlFor="cl-gap">Spacing ({gap} px)</label>
              <input id="cl-gap" type="range" min={0} max={60} value={gap} onChange={(e) => setGap(Number(e.target.value))} />
            </div>
            <div className="ps-field">
              <label htmlFor="cl-rad">Corners ({radius} px)</label>
              <input id="cl-rad" type="range" min={0} max={48} value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
            </div>
          </div>

          <div className="ps-row">
            <div className="ps-field">
              <label htmlFor="cl-bg">Background Color</label>
              <input id="cl-bg" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
            </div>
            <button type="button" className="ps-btn ps-btn-secondary" style={{ alignSelf: 'end' }} disabled={!photos.length} onClick={() => setPhotos([])}>
              Clear All
            </button>
          </div>

          {photos.length > 0 && (
            <div className="pt-file-list">
              {photos.map((p, idx) => (
                <div key={`${p.name}-${idx}`} className="pt-file-item">
                  <div className="pt-file-meta">
                    <img src={p.url} alt={p.name} />
                    <div>
                      <div className="pt-file-name">Slot {idx + 1}: {p.name}</div>
                      <div className="pt-file-sub">{p.width}×{p.height} px</div>
                    </div>
                  </div>
                  <div className="pt-actions" style={{ gap: 4 }}>
                    <button
                      type="button"
                      className="pt-btn pt-btn-secondary"
                      style={{ padding: '4px 6px' }}
                      disabled={idx === 0}
                      onClick={() =>
                        setPhotos((prev) => {
                          const next = [...prev];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          return next;
                        })
                      }
                      aria-label="Move slot up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="pt-btn pt-btn-secondary"
                      style={{ padding: '4px 6px' }}
                      disabled={idx === photos.length - 1}
                      onClick={() =>
                        setPhotos((prev) => {
                          const next = [...prev];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          return next;
                        })
                      }
                      aria-label="Move slot down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="pt-btn pt-btn-danger"
                      style={{ padding: '4px 6px' }}
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove slot photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {status && <div className="ps-alert ps-alert-success">{status}</div>}

          <div className="ps-actions">
            <button type="button" className="ps-btn ps-btn-primary" disabled={!photos.length} onClick={handleDownload}>
              <Download size={15} /> Download Collage JPG
            </button>
          </div>
        </div>

        <div className="ps-preview-panel">
          <div className="ps-preview-box">
            <canvas ref={previewRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
