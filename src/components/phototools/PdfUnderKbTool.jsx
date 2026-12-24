import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, FileImage, RotateCw, Trash2, Upload } from 'lucide-react';
import {
  buildPdfFromJpegs,
  canvasToBlob,
  downloadBlob,
  extractJpegsFromPdf,
  formatBytes,
  loadImageFile,
  readFileAsArrayBuffer,
} from '../../utils/imageTools.js';

const PDF_KB_PRESETS = [
  { label: 'No Limit', value: 0 },
  { label: '50 KB', value: 50 },
  { label: '100 KB', value: 100 },
  { label: '150 KB', value: 150 },
  { label: '200 KB', value: 200 },
  { label: '250 KB', value: 250 },
  { label: '300 KB', value: 300 },
  { label: '400 KB', value: 400 },
  { label: '500 KB', value: 500 },
  { label: '1 MB', value: 1024 },
  { label: '2 MB', value: 2048 },
];

export default function PdfUnderKbTool() {
  const [subTab, setSubTab] = useState('create'); // 'create' | 'extract'
  const [items, setItems] = useState([]);
  const [pageSize, setPageSize] = useState('a4');
  const [orientation, setOrientation] = useState('auto');
  const [marginPt, setMarginPt] = useState(18);
  const [targetKB, setTargetKB] = useState(200);
  const [pdfName, setPdfName] = useState('document');
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfAuthor, setPdfAuthor] = useState('');
  const [busy, setBusy] = useState(false);
  const [generatedPdf, setGeneratedPdf] = useState(null);
  const [error, setError] = useState('');

  // PDF to JPG / Extract Embedded Images
  const [pdfFileName, setPdfFileName] = useState('');
  const [extracted, setExtracted] = useState([]);
  const [extractMsg, setExtractMsg] = useState('');

  useEffect(() => () => items.forEach((f) => URL.revokeObjectURL(f.url)), [items]);
  useEffect(() => () => extracted.forEach((e) => URL.revokeObjectURL(e.url)), [extracted]);
  useEffect(() => () => generatedPdf?.url && URL.revokeObjectURL(generatedPdf.url), [generatedPdf]);

  const handleUpload = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setError('');
    setGeneratedPdf(null);
    try {
      const loaded = await Promise.all(
        picked.map(async (file) => ({
          ...(await loadImageFile(file)),
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          name: file.name,
          size: file.size,
          rotation: 0,
        }))
      );
      setItems((prev) => [...prev, ...loaded]);
    } catch (err) {
      setError(err.message);
    }
  };

  const moveItem = (idx, dir) => {
    setGeneratedPdf(null);
    setItems((prev) => {
      const next = [...prev];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  const rotateItem = (idx) => {
    setGeneratedPdf(null);
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, rotation: (it.rotation + 90) % 360 } : it))
    );
  };

  const removeItem = (idx) => {
    setGeneratedPdf(null);
    setItems((prev) => {
      const target = prev[idx];
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const drawRotatedPage = (item, scale) => {
    const isSideways = item.rotation === 90 || item.rotation === 270;
    const baseW = isSideways ? item.height : item.width;
    const baseH = isSideways ? item.width : item.height;
    const maxDim = Math.max(240, Math.round(Math.max(baseW, baseH) * scale));
    const r = Math.min(1, maxDim / Math.max(baseW, baseH));
    const w = Math.max(80, Math.round(baseW * r));
    const h = Math.max(80, Math.round(baseH * r));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.rotate((item.rotation * Math.PI) / 180);
    const drawW = isSideways ? h : w;
    const drawH = isSideways ? w : h;
    ctx.drawImage(item.img, -drawW / 2, -drawH / 2, drawW, drawH);
    return { canvas, width: w, height: h };
  };

  const buildPdfWithQuality = async (scale, quality) => {
    const pages = [];
    for (const item of items) {
      const { canvas, width, height } = drawRotatedPage(item, scale);
      const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
      const bytes = new Uint8Array(await readFileAsArrayBuffer(jpegBlob));
      pages.push({ width, height, bytes });
    }
    return buildPdfFromJpegs(pages, {
      pageSize,
      orientation,
      marginPt,
      title: pdfTitle,
      author: pdfAuthor,
    });
  };

  const handleGeneratePdf = async () => {
    if (!items.length) return;
    setBusy(true);
    setError('');
    setGeneratedPdf(null);
    try {
      const maxBytes = Number(targetKB) > 0 ? Math.round(Number(targetKB) * 1024) : 0;
      let chosenPdf = null;
      let usedQ = 0.88;
      let usedScale = 1;

      if (!maxBytes) {
        const maxSide = Math.max(...items.map((x) => Math.max(x.width, x.height)));
        usedScale = maxSide > 2000 ? 2000 / maxSide : 1;
        chosenPdf = await buildPdfWithQuality(usedScale, 0.88);
      } else {
        const scales = [1, 0.8, 0.65, 0.5, 0.38, 0.28, 0.2];
        for (const sc of scales) {
          let lo = 0.14;
          let hi = 0.9;
          let best = null;
          let bestQ = lo;

          const quickHi = await buildPdfWithQuality(sc, hi);
          if (quickHi.size <= maxBytes) {
            chosenPdf = quickHi;
            usedQ = hi;
            usedScale = sc;
            break;
          }
          for (let i = 0; i < 6; i += 1) {
            const mid = (lo + hi) / 2;
            const pdf = await buildPdfWithQuality(sc, mid);
            if (pdf.size <= maxBytes) {
              best = pdf;
              bestQ = mid;
              lo = mid;
            } else {
              hi = mid;
            }
          }
          if (best) {
            chosenPdf = best;
            usedQ = bestQ;
            usedScale = sc;
            break;
          }
          chosenPdf = await buildPdfWithQuality(sc, 0.14);
          usedQ = 0.14;
          usedScale = sc;
        }
      }

      const safeName = `${(pdfName || 'document').replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;
      setGeneratedPdf({
        blob: chosenPdf,
        url: URL.createObjectURL(chosenPdf),
        size: chosenPdf.size,
        pages: items.length,
        underTarget: !maxBytes || chosenPdf.size <= maxBytes + 512,
        quality: Math.round(usedQ * 100),
        scale: Math.round(usedScale * 100),
        filename: safeName,
      });
    } catch (err) {
      setError(err.message || 'Could not generate PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleExtractPdf = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    setExtractMsg('');
    setExtracted([]);
    setPdfFileName(file.name);
    try {
      const buf = await readFileAsArrayBuffer(file);
      const imgs = await extractJpegsFromPdf(buf);
      setExtracted(imgs);
      setExtractMsg(
        imgs.length > 0
          ? `Found and extracted ${imgs.length} JPEG page${imgs.length > 1 ? 's' : ''}/image${imgs.length > 1 ? 's' : ''} from ${file.name}.`
          : 'No embedded JPEG streams found. Scanned/Image-to-PDF files work directly; pure vector/text PDFs require a PDF renderer.'
      );
    } catch (err) {
      setError(err.message || 'Failed to inspect PDF file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-card">
      <div className="pt-card-head">
        <h2>Image to PDF (Under KB) &amp; PDF to JPG Extractor</h2>
        <p>
          Build multi-page PDFs compressed under exact KB limits (50 KB–2 MB) with page rotation, reordering &amp; PDF metadata — or extract embedded JPEG pages from scanned PDFs.
        </p>
      </div>

      <div className="pt-subtabs">
        <button type="button" className={`pt-subtab ${subTab === 'create' ? 'active' : ''}`} onClick={() => setSubTab('create')}>Image to PDF (Under KB)</button>
        <button type="button" className={`pt-subtab ${subTab === 'extract' ? 'active' : ''}`} onClick={() => setSubTab('extract')}>PDF to JPG (Extract Pages)</button>
      </div>

      {subTab === 'create' && (
        <div className="pt-grid-2">
          <div className="pt-controls">
            <label className="pt-dropzone">
              <Upload size={22} />
              <strong>Click or drop JPG / PNG / WebP pages</strong>
              <span>Add multiple images, rotate, reorder &amp; check exact output KB before download</span>
              <input type="file" accept="image/*" multiple onChange={handleUpload} />
            </label>

            <div className="pt-field">
              <span className="pt-label">Target Max PDF Size</span>
              <div className="pt-presets">
                {PDF_KB_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    className={`pt-pill ${Number(targetKB) === p.value ? 'active' : ''}`}
                    onClick={() => {
                      setTargetKB(p.value);
                      setGeneratedPdf(null);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="pdf-kb">Custom Limit (KB)</label>
                <input id="pdf-kb" type="number" min={0} max={20480} value={targetKB} onChange={(e) => { setTargetKB(e.target.value); setGeneratedPdf(null); }} />
              </div>
              <div className="pt-field">
                <label htmlFor="pdf-sz">Page Size</label>
                <select id="pdf-sz" value={pageSize} onChange={(e) => { setPageSize(e.target.value); setGeneratedPdf(null); }}>
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="fit">Fit to Image</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="pdf-or">Orientation</label>
                <select id="pdf-or" value={orientation} onChange={(e) => { setOrientation(e.target.value); setGeneratedPdf(null); }}>
                  <option value="auto">Auto</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>

            <div className="pt-row-3">
              <div className="pt-field">
                <label htmlFor="pdf-name">Filename</label>
                <input id="pdf-name" type="text" value={pdfName} onChange={(e) => setPdfName(e.target.value)} />
              </div>
              <div className="pt-field">
                <label htmlFor="pdf-mg">Margin (pt)</label>
                <select id="pdf-mg" value={marginPt} onChange={(e) => { setMarginPt(Number(e.target.value)); setGeneratedPdf(null); }}>
                  <option value={0}>None (0 pt)</option>
                  <option value={18}>Small (18 pt)</option>
                  <option value={36}>Normal (36 pt)</option>
                </select>
              </div>
              <div className="pt-field">
                <label htmlFor="pdf-title">PDF Title (optional)</label>
                <input id="pdf-title" type="text" placeholder="e.g. Marksheet" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} />
              </div>
            </div>

            <div className="pt-field" style={{ maxWidth: 260 }}>
              <label htmlFor="pdf-author">PDF Author (optional)</label>
              <input id="pdf-author" type="text" placeholder="Candidate Name" value={pdfAuthor} onChange={(e) => setPdfAuthor(e.target.value)} />
            </div>

            {error && <div className="pt-alert pt-alert-error">{error}</div>}
            {generatedPdf && (
              <div className={`pt-alert ${generatedPdf.underTarget ? 'pt-alert-success' : 'pt-alert-warn'}`}>
                Ready: <strong>{generatedPdf.filename}</strong> ({generatedPdf.pages} page{generatedPdf.pages > 1 ? 's' : ''}) —{' '}
                <strong>{formatBytes(generatedPdf.size)}</strong> (Q {generatedPdf.quality}%, Scale {generatedPdf.scale}%).
              </div>
            )}

            <div className="pt-actions">
              <button type="button" className="pt-btn pt-btn-primary" disabled={!items.length || busy} onClick={handleGeneratePdf}>
                {busy ? 'Generating PDF…' : targetKB > 0 ? `Build PDF ≤ ${targetKB} KB` : 'Build PDF'}
              </button>
              {generatedPdf && (
                <button
                  type="button"
                  className="pt-btn pt-btn-success"
                  onClick={() => downloadBlob(generatedPdf.blob, generatedPdf.filename)}
                >
                  <Download size={15} /> Download ({formatBytes(generatedPdf.size)})
                </button>
              )}
            </div>
          </div>

          <div className="pt-preview-panel">
            {!items.length ? (
              <div className="pt-empty">
                <FileImage size={28} color="#7da3b0" style={{ display: 'block', margin: '0 auto 6px' }} />
                Added PDF pages appear here — rotate, reorder, or remove any page before building.
              </div>
            ) : (
              <div className="pt-file-list">
                {items.map((item, idx) => (
                  <div key={item.id} className="pt-file-item">
                    <div className="pt-file-meta">
                      <img src={item.url} alt={item.name} style={{ transform: `rotate(${item.rotation}deg)` }} />
                      <div>
                        <div className="pt-file-name">Page {idx + 1}: {item.name}</div>
                        <div className="pt-file-sub">{item.width} × {item.height} px • {item.rotation}° • {formatBytes(item.size)}</div>
                      </div>
                    </div>
                    <div className="pt-actions" style={{ gap: 4 }}>
                      <button type="button" className="pt-btn pt-btn-secondary" style={{ padding: '4px 6px' }} onClick={() => rotateItem(idx)} aria-label="Rotate 90 degrees"><RotateCw size={13} /></button>
                      <button type="button" className="pt-btn pt-btn-secondary" style={{ padding: '4px 6px' }} disabled={idx === 0} onClick={() => moveItem(idx, -1)} aria-label="Move up"><ArrowUp size={13} /></button>
                      <button type="button" className="pt-btn pt-btn-secondary" style={{ padding: '4px 6px' }} disabled={idx === items.length - 1} onClick={() => moveItem(idx, 1)} aria-label="Move down"><ArrowDown size={13} /></button>
                      <button type="button" className="pt-btn pt-btn-danger" style={{ padding: '4px 6px' }} onClick={() => removeItem(idx)} aria-label="Remove"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'extract' && (
        <div className="pt-controls">
          <label className="pt-dropzone">
            <Upload size={22} />
            <strong>{pdfFileName || 'Upload a PDF file to extract embedded JPG pages'}</strong>
            <span>Zero-dependency byte scanner — ideal for scanned PDFs, CamScanner &amp; Image-to-PDF files</span>
            <input type="file" accept="application/pdf,.pdf" onChange={handleExtractPdf} />
          </label>
          {busy && <div className="pt-alert pt-alert-info">Scanning PDF streams for JPEG pages…</div>}
          {error && <div className="pt-alert pt-alert-error">{error}</div>}
          {extractMsg && (
            <div className={`pt-alert ${extracted.length ? 'pt-alert-success' : 'pt-alert-warn'}`}>{extractMsg}</div>
          )}
          {extracted.length > 0 && (
            <>
              <div className="pt-actions">
                <button
                  type="button"
                  className="pt-btn pt-btn-success"
                  onClick={() =>
                    extracted.forEach((img, idx) =>
                      setTimeout(() => downloadBlob(img.blob, `page_${idx + 1}.jpg`), idx * 250)
                    )
                  }
                >
                  <Download size={15} /> Download All ({extracted.length} JPGs)
                </button>
              </div>
              <div className="pt-split-grid">
                {extracted.map((img, idx) => (
                  <div key={idx} className="pt-split-tile">
                    <img src={img.url} alt={`Page ${idx + 1}`} />
                    <div className="pt-file-sub" style={{ marginBottom: 4 }}>
                      {img.width}×{img.height} • {formatBytes(img.size)}
                    </div>
                    <button
                      type="button"
                      className="pt-btn pt-btn-success"
                      onClick={() => downloadBlob(img.blob, `page_${idx + 1}.jpg`)}
                    >
                      Save #{idx + 1}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
