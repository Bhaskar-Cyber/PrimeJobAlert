import React, { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  buildPdfFromJpegs,
  canvasToBlob,
  downloadBlob,
  formatBytes,
  readFileAsArrayBuffer,
} from '../../utils/imageTools.js';

const HANDWRITING_FONTS = [
  { label: 'Segoe Script / Brush', css: "'Segoe Script', 'Brush Script MT', cursive" },
  { label: 'Lucida Handwriting', css: "'Lucida Handwriting', 'Apple Chancery', cursive" },
  { label: 'Comic / Casual', css: "'Comic Sans MS', 'Bradley Hand', cursive" },
  { label: 'Clean Italic Serif', css: "italic Georgia, 'Times New Roman', serif" },
];

const PAPER_STYLES = [
  { id: 'ruled', label: 'Ruled Notebook' },
  { id: 'margin', label: 'Ruled + Red Margin' },
  { id: 'blank', label: 'Plain White Page' },
  { id: 'cream', label: 'Warm Cream Paper' },
];

export default function HandwritingTool() {
  const [text, setText] = useState(
    'Dear Sir / Madam,\n\nI hereby declare that all details submitted in my online application form are true and correct to the best of my knowledge.\n\nThank you.\n\nCandidate Signature'
  );
  const [fontIdx, setFontIdx] = useState(0);
  const [paperStyle, setPaperStyle] = useState('margin');
  const [inkColor, setInkColor] = useState('#1d4ed8');
  const [fontSize, setFontSize] = useState(28);
  const [lineHeight, setLineHeight] = useState(44);
  const [naturalJitter, setNaturalJitter] = useState(true);
  const [pageIdx, setPageIdx] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [status, setStatus] = useState('');
  const previewRef = useRef(null);

  const renderPages = () => {
    const w = 1000;
    const h = 1414;
    const topPad = 96;
    const leftMargin = paperStyle === 'margin' ? 128 : 68;
    const rightMargin = 64;
    const lh = Math.max(26, Number(lineHeight) || 44);
    const maxW = w - leftMargin - rightMargin;

    const makeSheet = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = paperStyle === 'cream' ? '#fdf8ec' : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      if (paperStyle === 'ruled' || paperStyle === 'margin') {
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        for (let y = topPad; y < h - 48; y += lh) {
          ctx.beginPath();
          ctx.moveTo(0, y + 6);
          ctx.lineTo(w, y + 6);
          ctx.stroke();
        }
        if (paperStyle === 'margin') {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(106, 0);
          ctx.lineTo(106, h);
          ctx.stroke();
        }
      }
      ctx.fillStyle = inkColor;
      ctx.font = `${fontSize}px ${HANDWRITING_FONTS[fontIdx].css}`;
      ctx.textBaseline = 'bottom';
      return { c, ctx };
    };

    const sheets = [];
    let current = makeSheet();
    let y = topPad;
    const measureCtx = current.ctx;

    const commitLine = (lineStr, lineNum) => {
      if (y > h - 54) {
        sheets.push(current.c);
        current = makeSheet();
        y = topPad;
      }
      if (!naturalJitter) {
        current.ctx.fillText(lineStr, leftMargin, y);
      } else {
        let x = leftMargin + ((lineNum * 13) % 7) - 3;
        const words = lineStr.split(' ');
        words.forEach((word, wi) => {
          const seed = (lineNum * 31 + wi * 17) % 11;
          const dy = (seed - 5) * 0.45;
          current.ctx.fillText(word, x, y + dy);
          x += current.ctx.measureText(`${word} `).width + ((seed % 3) - 1);
        });
      }
      y += lh;
    };

    let lineSeq = 1;
    const paragraphs = text.split('\n');
    for (const para of paragraphs) {
      if (!para.trim()) {
        y += lh;
        if (y > h - 54) {
          sheets.push(current.c);
          current = makeSheet();
          y = topPad;
        }
        continue;
      }
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (measureCtx.measureText(test).width > maxW && line) {
          commitLine(line, lineSeq);
          lineSeq += 1;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        commitLine(line, lineSeq);
        lineSeq += 1;
      }
    }
    sheets.push(current.c);
    return sheets;
  };

  useEffect(() => {
    const sheets = renderPages();
    setPageCount(sheets.length);
    const safeIdx = Math.min(pageIdx, sheets.length - 1);
    if (safeIdx !== pageIdx) setPageIdx(safeIdx);
    const chosen = sheets[safeIdx];
    if (previewRef.current && chosen) {
      previewRef.current.width = chosen.width;
      previewRef.current.height = chosen.height;
      previewRef.current.getContext('2d').drawImage(chosen, 0, 0);
    }
  });

  const handleTxtUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const content = await f.text();
    setText(content);
    setPageIdx(0);
    setStatus(`Loaded ${f.name} (${content.length} chars).`);
  };

  const handleDownloadAllJpg = async () => {
    const sheets = renderPages();
    for (let i = 0; i < sheets.length; i += 1) {
      const blob = await canvasToBlob(sheets[i], 'image/jpeg', 0.92);
      setTimeout(() => downloadBlob(blob, `handwritten_page_${i + 1}.jpg`), i * 250);
    }
    setStatus(`Downloading ${sheets.length} handwritten JPG page${sheets.length > 1 ? 's' : ''}.`);
  };

  const handleDownloadPdf = async () => {
    const sheets = renderPages();
    const pages = [];
    for (const c of sheets) {
      const blob = await canvasToBlob(c, 'image/jpeg', 0.9);
      const bytes = new Uint8Array(await readFileAsArrayBuffer(blob));
      pages.push({ width: c.width, height: c.height, bytes });
    }
    const pdf = buildPdfFromJpegs(pages, {
      pageSize: 'a4',
      orientation: 'portrait',
      marginPt: 0,
      title: 'Handwritten Notes',
    });
    downloadBlob(pdf, `handwritten_${pages.length}_pages.pdf`);
    setStatus(`Downloaded ${pages.length}-page A4 PDF (${formatBytes(pdf.size)}).`);
  };

  return (
    <div className="ps-card">
      <div className="ps-card-head">
        <h2>Text to Handwriting (Multi-Page Notes &amp; Self-Declaration)</h2>
        <p>Convert typed declarations, essays, or uploaded `.txt` files into realistic multi-page handwritten JPGs or a single A4 PDF.</p>
      </div>

      <div className="ps-grid-2">
        <div className="ps-controls">
          <div className="ps-field">
            <label htmlFor="hw-text">Your Text / Declaration ({text.length} chars • {pageCount} page{pageCount > 1 ? 's' : ''})</label>
            <textarea id="hw-text" rows={9} value={text} onChange={(e) => setText(e.target.value)} />
          </div>

          <label className="ps-dropzone" style={{ padding: 12 }}>
            <Upload size={16} />
            <strong>Or load a .txt file directly</strong>
            <input type="file" accept=".txt,text/plain" onChange={handleTxtUpload} />
          </label>

          <div className="ps-row">
            <div className="ps-field">
              <label htmlFor="hw-font">Handwriting Font</label>
              <select id="hw-font" value={fontIdx} onChange={(e) => setFontIdx(Number(e.target.value))}>
                {HANDWRITING_FONTS.map((f, i) => (
                  <option key={f.label} value={i}>{f.label}</option>
                ))}
              </select>
            </div>
            <div className="ps-field">
              <label htmlFor="hw-paper">Paper Style</label>
              <select id="hw-paper" value={paperStyle} onChange={(e) => setPaperStyle(e.target.value)}>
                {PAPER_STYLES.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="ps-row-3">
            <div className="ps-field">
              <label htmlFor="hw-ink">Ink Color</label>
              <select id="hw-ink" value={inkColor} onChange={(e) => setInkColor(e.target.value)}>
                <option value="#1d4ed8">Blue Pen</option>
                <option value="#0f172a">Black Pen</option>
                <option value="#0b2a66">Gel Dark Blue</option>
                <option value="#b91c1c">Red Pen</option>
              </select>
            </div>
            <div className="ps-field">
              <label htmlFor="hw-fs">Font Size ({fontSize}px)</label>
              <input id="hw-fs" type="range" min={18} max={44} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
            </div>
            <div className="ps-field">
              <label htmlFor="hw-lh">Line Gap ({lineHeight}px)</label>
              <input id="hw-lh" type="range" min={30} max={70} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} />
            </div>
          </div>

          <label className="pt-check">
            <input type="checkbox" checked={naturalJitter} onChange={(e) => setNaturalJitter(e.target.checked)} />
            Natural handwriting variation (subtle baseline &amp; word-gap jitter)
          </label>

          {status && <div className="ps-alert ps-alert-success">{status}</div>}

          <div className="ps-actions">
            <button type="button" className="ps-btn ps-btn-primary" onClick={handleDownloadAllJpg}>
              <Download size={15} /> Download JPG{pageCount > 1 ? `s (${pageCount})` : ''}
            </button>
            <button type="button" className="ps-btn ps-btn-secondary" onClick={handleDownloadPdf}>
              <Download size={15} /> Download {pageCount}-Page PDF
            </button>
          </div>
        </div>

        <div className="ps-preview-panel">
          {pageCount > 1 && (
            <div className="ps-actions">
              <button type="button" className="ps-pill" disabled={pageIdx === 0} onClick={() => setPageIdx((p) => Math.max(0, p - 1))}>← Prev</button>
              <span className="pt-file-sub">Page {Math.min(pageIdx, pageCount - 1) + 1} / {pageCount}</span>
              <button type="button" className="ps-pill" disabled={pageIdx >= pageCount - 1} onClick={() => setPageIdx((p) => Math.min(pageCount - 1, p + 1))}>Next →</button>
            </div>
          )}
          <div className="ps-preview-box">
            <canvas ref={previewRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
