import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Upload } from 'lucide-react';
import {
  drawImageFitted,
  encodeCanvasToTargetKB,
  formatBytes,
  loadImageFile,
  sanitizeBaseName,
} from '../../utils/imageTools.js';

const KB_PRESETS = [
  { label: '5 KB', value: 5 },
  { label: '10 KB', value: 10 },
  { label: '15 KB', value: 15 },
  { label: '20 KB', value: 20 },
  { label: '25 KB', value: 25 },
  { label: '30 KB', value: 30 },
  { label: '40 KB', value: 40 },
  { label: '50 KB', value: 50 },
  { label: '60 KB', value: 60 },
  { label: '70 KB', value: 70 },
  { label: '80 KB', value: 80 },
  { label: '90 KB', value: 90 },
  { label: '100 KB', value: 100 },
  { label: '150 KB', value: 150 },
  { label: '200 KB', value: 200 },
  { label: '300 KB', value: 300 },
  { label: '500 KB', value: 500 },
  { label: '1 MB', value: 1024 },
  { label: '2 MB', value: 2048 },
];

export default function CompressTool() {
  const [files, setFiles] = useState([]);
  const [mode, setMode] = useState('max'); // 'max' | 'exact' | 'range'
  const [targetKB, setTargetKB] = useState(50);
  const [minKB, setMinKB] = useState(20);
  const [format, setFormat] = useState('image/jpeg');
  const [dpi, setDpi] = useState(300);
  const [allowDownscale, setAllowDownscale] = useState(true);
  const [outputs, setOutputs] = useState([]);
  const [compareView, setCompareView] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Quick KB <-> MB Converter
  const [kbVal, setKbVal] = useState('500');
  const [mbVal, setMbVal] = useState('0.49');

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);
  useEffect(() => () => outputs.forEach((o) => URL.revokeObjectURL(o.url)), [outputs]);

  const handleFile = async (e) => {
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
      setError(err.message);
    }
  };

  const handleProcess = async () => {
    if (!files.length) return;
    const maxVal = Math.max(2, Number(targetKB) || 50);
    const minVal = mode === 'range' ? Math.max(1, Math.min(maxVal - 1, Number(minKB) || 20)) : 0;

    setBusy(true);
    setError('');
    try {
      const effectiveFormat = mode === 'exact' || mode === 'range' ? 'image/jpeg' : format;
      const ext = effectiveFormat === 'image/png' ? 'png' : effectiveFormat === 'image/webp' ? 'webp' : 'jpg';
      const next = [];
      for (const src of files) {
        const canvas = drawImageFitted(
          src.img,
          src.width,
          src.height,
          'stretch',
          effectiveFormat === 'image/jpeg' ? '#ffffff' : 'transparent'
        );
        const out = await encodeCanvasToTargetKB(canvas, {
          mime: effectiveFormat,
          targetKB: maxVal,
          minKB: minVal,
          dpi: effectiveFormat === 'image/jpeg' || effectiveFormat === 'image/png' ? Number(dpi) || 0 : 0,
          allowDownscale,
          padToTarget: mode === 'exact',
        });
        const pctDiff = src.size > 0 ? Math.round(((src.size - out.blob.size) / src.size) * 100) : 0;
        next.push({
          origName: src.name,
          origSize: src.size,
          origUrl: src.url,
          url: URL.createObjectURL(out.blob),
          size: out.blob.size,
          width: out.width,
          height: out.height,
          quality: out.quality,
          padded: out.padded,
          pctDiff,
          filename: `${sanitizeBaseName(src.name)}_${maxVal}kb.${ext}`,
          ext,
        });
      }
      setOutputs(next);
    } catch (err) {
      setError(err.message || 'Compression failed.');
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

  const primaryOut = outputs[0] || null;
  const primarySrc = files[0] || null;

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Compress / Increase Image Size to Exact KB (Single or Bulk)</h2>
        <p>
          Reduce or increase JPEG/PNG/WebP images to exact government portal limits (5 KB to 2 MB, or range like 20–50 KB), compare before/after, and batch up to 20 files.
        </p>
      </div>

      <div className="pt-grid-2">
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} />
            <strong>
              {files.length
                ? `${files.length} image${files.length > 1 ? 's' : ''} loaded`
                : 'Click or drop 1–20 images to compress'}
            </strong>
            <span>
              {primarySrc && files.length === 1
                ? `${primarySrc.width} × ${primarySrc.height} px • ${formatBytes(primarySrc.size)}`
                : 'Supports JPG, JPEG, PNG, WebP, BMP'}
            </span>
            <input type="file" accept="image/*" multiple onChange={handleFile} />
          </label>

          <div className="pt-field">
            <span className="pt-label">Compression Mode</span>
            <div className="pt-subtabs" style={{ marginBottom: 0 }}>
              <button type="button" className={`pt-subtab ${mode === 'max' ? 'active' : ''}`} onClick={() => setMode('max')}>Under Target KB</button>
              <button type="button" className={`pt-subtab ${mode === 'range' ? 'active' : ''}`} onClick={() => setMode('range')}>Range (20–50 KB)</button>
              <button type="button" className={`pt-subtab ${mode === 'exact' ? 'active' : ''}`} onClick={() => setMode('exact')}>Exact (Reduce / Increase)</button>
            </div>
          </div>

          <div className="pt-field">
            <span className="pt-label">Quick Target Size Presets</span>
            <div className="pt-presets">
              <button
                type="button"
                className={`pt-pill ${mode === 'range' && Number(minKB) === 20 && Number(targetKB) === 50 ? 'active' : ''}`}
                onClick={() => {
                  setMode('range');
                  setMinKB(20);
                  setTargetKB(50);
                }}
              >
                20–50 KB
              </button>
              {KB_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`pt-pill ${Number(targetKB) === p.value && mode !== 'range' ? 'active' : ''}`}
                  onClick={() => {
                    if (mode === 'range') setMode('max');
                    setTargetKB(p.value);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-row-3">
            {mode === 'range' && (
              <div className="pt-field">
                <label htmlFor="cmp-min">Min Size (KB)</label>
                <input id="cmp-min" type="number" min={1} max={5000} value={minKB} onChange={(e) => setMinKB(e.target.value)} />
              </div>
            )}
            <div className="pt-field">
              <label htmlFor="cmp-max">{mode === 'exact' ? 'Exact Target (KB)' : 'Max Target (KB)'}</label>
              <input id="cmp-max" type="number" min={2} max={10240} value={targetKB} onChange={(e) => setTargetKB(e.target.value)} />
            </div>
            <div className="pt-field">
              <label htmlFor="cmp-fmt">Output Format</label>
              <select
                id="cmp-fmt"
                value={mode === 'exact' || mode === 'range' ? 'image/jpeg' : format}
                disabled={mode === 'exact' || mode === 'range'}
                onChange={(e) => setFormat(e.target.value)}
              >
                <option value="image/jpeg">JPEG / JPG</option>
                <option value="image/webp">WebP</option>
                <option value="image/png">PNG</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="cmp-dpi">Embed DPI</label>
              <select id="cmp-dpi" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                <option value={0}>Default</option>
                <option value={72}>72 DPI</option>
                <option value={96}>96 DPI</option>
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
                <option value={600}>600 DPI</option>
              </select>
            </div>
          </div>

          <label className="pt-check">
            <input type="checkbox" checked={allowDownscale} onChange={(e) => setAllowDownscale(e.target.checked)} />
            Auto-reduce dimensions if needed to reach small KB targets
          </label>

          {error && <div className="pt-alert pt-alert-error">{error}</div>}

          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn-primary" disabled={!files.length || busy} onClick={handleProcess}>
              <RefreshCw size={15} />
              {busy ? 'Processing…' : mode === 'exact' ? `Match ${targetKB} KB` : `Compress ${files.length > 1 ? `All (${files.length})` : ''} ≤ ${targetKB} KB`}
            </button>
            {outputs.length === 1 && (
              <button type="button" className="pt-btn pt-btn-success" onClick={() => downloadOne(outputs[0])}>
                <Download size={15} /> Download {outputs[0].ext.toUpperCase()}
              </button>
            )}
            {outputs.length > 1 && (
              <button
                type="button"
                className="pt-btn pt-btn-success"
                onClick={() => outputs.forEach((o, i) => setTimeout(() => downloadOne(o), i * 250))}
              >
                <Download size={15} /> Download All ({outputs.length})
              </button>
            )}
          </div>

          <div className="pt-alert pt-alert-info">
            <strong>Quick KB ↔ MB Converter:</strong>
            <div className="pt-row" style={{ marginTop: 8 }}>
              <div className="pt-field">
                <label htmlFor="conv-kb">Kilobytes (KB)</label>
                <input
                  id="conv-kb"
                  type="number"
                  value={kbVal}
                  onChange={(e) => {
                    setKbVal(e.target.value);
                    const n = Number(e.target.value);
                    setMbVal(Number.isFinite(n) ? (n / 1024).toFixed(3) : '');
                  }}
                />
              </div>
              <div className="pt-field">
                <label htmlFor="conv-mb">Megabytes (MB)</label>
                <input
                  id="conv-mb"
                  type="number"
                  step="0.01"
                  value={mbVal}
                  onChange={(e) => {
                    setMbVal(e.target.value);
                    const n = Number(e.target.value);
                    setKbVal(Number.isFinite(n) ? String(Math.round(n * 1024)) : '');
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-preview-panel">
          {!primarySrc && !primaryOut && <div className="pt-empty">Upload image(s) to see before &amp; after preview.</div>}
          {(primaryOut || primarySrc) && (
            <>
              {primaryOut && (
                <div className="pt-actions" style={{ width: '100%', justifyContent: 'flex-end' }}>
                  <button type="button" className={`pt-pill ${!compareView ? 'active' : ''}`} onClick={() => setCompareView(false)}>Result</button>
                  <button type="button" className={`pt-pill ${compareView ? 'active' : ''}`} onClick={() => setCompareView(true)}>Compare Side-by-Side</button>
                </div>
              )}

              <div className="pt-preview-box" style={{ gap: 10 }}>
                {compareView && primaryOut ? (
                  <>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <img src={primaryOut.origUrl} alt="Original" style={{ maxHeight: 260 }} />
                      <div className="pt-file-sub" style={{ marginTop: 4 }}>Original • {formatBytes(primaryOut.origSize)}</div>
                    </div>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <img src={primaryOut.url} alt="Compressed" style={{ maxHeight: 260 }} />
                      <div className="pt-file-sub" style={{ marginTop: 4 }}>Output • {formatBytes(primaryOut.size)}</div>
                    </div>
                  </>
                ) : (
                  <img src={primaryOut ? primaryOut.url : primarySrc.url} alt="Preview" />
                )}
              </div>

              {primaryOut && (
                <div className="pt-stats">
                  <div className="pt-stat"><span>Original</span><strong>{formatBytes(primaryOut.origSize)}</strong></div>
                  <div className="pt-stat"><span>Output</span><strong>{formatBytes(primaryOut.size)}</strong></div>
                  <div className="pt-stat"><span>Saved</span><strong>{primaryOut.pctDiff >= 0 ? `-${primaryOut.pctDiff}%` : `+${Math.abs(primaryOut.pctDiff)}%`}</strong></div>
                  <div className="pt-stat"><span>Method</span><strong>{primaryOut.padded ? 'COM Match' : `Q ${Math.round(primaryOut.quality * 100)}%`}</strong></div>
                </div>
              )}

              {outputs.length > 1 && (
                <div className="pt-file-list">
                  {outputs.map((o, idx) => (
                    <div key={idx} className="pt-file-item">
                      <div className="pt-file-meta">
                        <img src={o.url} alt={o.filename} />
                        <div>
                          <div className="pt-file-name">{o.filename}</div>
                          <div className="pt-file-sub">{formatBytes(o.origSize)} → <strong>{formatBytes(o.size)}</strong> ({o.width}×{o.height} px)</div>
                        </div>
                      </div>
                      <button type="button" className="pt-btn pt-btn-success" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => downloadOne(o)}>
                        <Download size={13} /> Save
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
