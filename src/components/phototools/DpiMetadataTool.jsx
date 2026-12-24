import React, { useEffect, useState } from 'react';
import { Download, ShieldCheck, Upload } from 'lucide-react';
import {
  canvasToBlob,
  downloadBlob,
  drawImageFitted,
  formatBytes,
  inspectImageMetadata,
  loadImageFile,
  pixelsToUnit,
  readFileAsArrayBuffer,
  sanitizeBaseName,
  setJpegDpi,
  setPngDpi,
  writeJpegComment,
} from '../../utils/imageTools.js';

export default function DpiMetadataTool() {
  const [source, setSource] = useState(null);
  const [meta, setMeta] = useState(null);
  const [targetDpi, setTargetDpi] = useState(300);
  const [resamplePixels, setResamplePixels] = useState(false);
  const [outputFmt, setOutputFmt] = useState('image/jpeg');
  const [commentText, setCommentText] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setStatus('');
    try {
      const [loaded, buf] = await Promise.all([loadImageFile(file), readFileAsArrayBuffer(file)]);
      const parsed = inspectImageMetadata(buf, file.type);
      setSource({ ...loaded, file, name: file.name, size: file.size, type: file.type });
      setMeta(parsed);
      setOutputFmt(parsed.format === 'PNG' ? 'image/png' : 'image/jpeg');
      setCommentText(parsed.comments?.[0] || '');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExport = async (stripOnly = false) => {
    if (!source) return;
    setError('');
    try {
      const mime = stripOnly ? (meta?.format === 'PNG' ? 'image/png' : 'image/jpeg') : outputFmt;
      const useDpi = stripOnly ? (meta?.dpiX || 0) : Number(targetDpi) || 300;
      const srcDpi = meta?.dpiX || 96;

      let outW = source.width;
      let outH = source.height;
      if (!stripOnly && resamplePixels && srcDpi > 0 && useDpi > 0 && useDpi !== srcDpi) {
        const scale = Math.min(4, Math.max(0.15, useDpi / srcDpi));
        outW = Math.min(4000, Math.max(32, Math.round(source.width * scale)));
        outH = Math.min(4000, Math.max(32, Math.round(source.height * scale)));
      }

      const canvas = drawImageFitted(
        source.img,
        outW,
        outH,
        'stretch',
        mime === 'image/jpeg' ? '#ffffff' : 'transparent'
      );
      let blob = await canvasToBlob(canvas, mime, 0.94);

      if (useDpi > 0) {
        if (mime === 'image/jpeg') blob = await setJpegDpi(blob, useDpi);
        else if (mime === 'image/png') blob = await setPngDpi(blob, useDpi);
      }

      if (!stripOnly && mime === 'image/jpeg' && commentText.trim()) {
        blob = await writeJpegComment(blob, commentText.trim());
      }

      const ext = mime === 'image/png' ? 'png' : 'jpg';
      const suffix = stripOnly ? 'clean_no_exif' : `${targetDpi}dpi`;
      downloadBlob(blob, `${sanitizeBaseName(source.name)}_${suffix}.${ext}`);
      setStatus(
        stripOnly
          ? `Downloaded metadata-free ${ext.toUpperCase()} (${formatBytes(blob.size)}). All EXIF/GPS/XMP/COM tags removed.`
          : `Downloaded ${ext.toUpperCase()} (${outW}×${outH} px • ${targetDpi} DPI • ${formatBytes(blob.size)})${commentText.trim() && mime === 'image/jpeg' ? ' with updated comment tag.' : '.'}`
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const effectiveDpi = meta?.dpiX || 96;

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Check &amp; Convert DPI + View, Edit &amp; Remove Metadata</h2>
        <p>
          Reads real JPEG JFIF/EXIF/COM &amp; PNG pHYs DPI headers, updates embedded DPI (with optional pixel resampling), edits JPEG description/comment metadata, and strips EXIF/GPS tags for privacy.
        </p>
      </div>

      <div className="pt-grid-2">
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} />
            <strong>{source ? source.name : 'Upload an image to inspect DPI & metadata'}</strong>
            <span>Reads JFIF APP0, EXIF APP1, GPS presence, COM comment &amp; PNG pHYs</span>
            <input type="file" accept="image/*" onChange={handleUpload} />
          </label>

          <div className="pt-field">
            <span className="pt-label">Target DPI</span>
            <div className="pt-presets">
              {[72, 96, 150, 200, 300, 600].map((d) => (
                <button key={d} type="button" className={`pt-pill ${targetDpi === d ? 'active' : ''}`} onClick={() => setTargetDpi(d)}>
                  {d} DPI
                </button>
              ))}
            </div>
          </div>

          <div className="pt-row">
            <div className="pt-field">
              <label htmlFor="dp-fmt">Output Format</label>
              <select id="dp-fmt" value={outputFmt} onChange={(e) => setOutputFmt(e.target.value)}>
                <option value="image/jpeg">JPEG (JFIF DPI + Comment)</option>
                <option value="image/png">PNG (pHYs DPI chunk)</option>
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="dp-custom">Custom DPI</label>
              <input id="dp-custom" type="number" min={36} max={1200} value={targetDpi} onChange={(e) => setTargetDpi(Number(e.target.value))} />
            </div>
          </div>

          <label className="pt-check">
            <input type="checkbox" checked={resamplePixels} onChange={(e) => setResamplePixels(e.target.checked)} />
            Resample pixel dimensions to preserve physical print size (cm/in)
          </label>

          {outputFmt === 'image/jpeg' && (
            <div className="pt-field">
              <label htmlFor="dp-com">Edit Metadata Comment / Description (JPEG COM Tag)</label>
              <input
                id="dp-com"
                type="text"
                placeholder="e.g. Candidate Passport Photo - SSC 2026"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
            </div>
          )}

          {source && (
            <div className="pt-alert pt-alert-info">
              At <strong>{targetDpi} DPI</strong>, {resamplePixels ? 'resampled to match' : 'original pixels print at'}{' '}
              <strong>
                {pixelsToUnit(source.width, 'cm', resamplePixels ? effectiveDpi : targetDpi)} × {pixelsToUnit(source.height, 'cm', resamplePixels ? effectiveDpi : targetDpi)} cm
              </strong>.
            </div>
          )}

          <p className="pt-note">
            Browser re-encoding automatically removes camera, GPS &amp; personal EXIF metadata for privacy while embedding the exact new DPI header.
          </p>

          {error && <div className="pt-alert pt-alert-error">{error}</div>}
          {status && <div className="pt-alert pt-alert-success">{status}</div>}

          <div className="pt-actions">
            <button type="button" className="pt-btn pt-btn-primary" disabled={!source} onClick={() => handleExport(false)}>
              <Download size={15} /> Convert &amp; Save ({targetDpi} DPI)
            </button>
            <button type="button" className="pt-btn pt-btn-success" disabled={!source} onClick={() => handleExport(true)}>
              <ShieldCheck size={15} /> Strip All Metadata Only
            </button>
          </div>
        </div>

        <div className="pt-preview-panel" style={{ alignItems: 'stretch' }}>
          {!meta ? (
            <div className="pt-empty">Upload a JPEG or PNG image to view its embedded DPI and metadata report.</div>
          ) : (
            <table className="pt-meta-table">
              <tbody>
                <tr><th>Format</th><td>{meta.format}</td></tr>
                <tr><th>File Size</th><td>{formatBytes(source.size)}</td></tr>
                <tr><th>Pixel Dimensions</th><td>{source.width} × {source.height} px</td></tr>
                <tr>
                  <th>Embedded DPI</th>
                  <td>
                    {meta.dpiX ? <strong>{meta.dpiX} × {meta.dpiY} DPI</strong> : <span>Not set (screen default 96 DPI)</span>}
                    <div className="pt-file-sub">{meta.dpiSource}</div>
                  </td>
                </tr>
                <tr>
                  <th>Physical Size (@{effectiveDpi} DPI)</th>
                  <td>
                    {pixelsToUnit(source.width, 'cm', effectiveDpi)} × {pixelsToUnit(source.height, 'cm', effectiveDpi)} cm (
                    {pixelsToUnit(source.width, 'in', effectiveDpi)} × {pixelsToUnit(source.height, 'in', effectiveDpi)} in)
                  </td>
                </tr>
                <tr><th>EXIF / Camera Tags</th><td>{meta.hasExif ? 'Present' : 'None detected'}</td></tr>
                <tr><th>GPS Location Data</th><td>{meta.hasGps ? <strong style={{ color: '#b91c1c' }}>Present — strip for privacy</strong> : 'None detected'}</td></tr>
                <tr><th>XMP / ICC Profile</th><td>XMP: {meta.hasXmp ? 'Yes' : 'No'} • ICC: {meta.hasIcc ? 'Yes' : 'No'}</td></tr>
                {meta.comments?.length > 0 && (
                  <tr><th>Comment Tag (COM)</th><td>{meta.comments.join(' | ')}</td></tr>
                )}
                {meta.exifTags.map((t) => (
                  <tr key={t.name}><th>{t.name}</th><td>{t.value}</td></tr>
                ))}
                {meta.segments.length > 0 && (
                  <tr><th>File Segments</th><td style={{ fontSize: 12 }}>{meta.segments.slice(0, 12).join(', ')}</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
