import React from 'react';
import {
  Calculator,
  Crop,
  FileImage,
  Gauge,
  GraduationCap,
  ImageDown,
  LayoutGrid,
  Maximize2,
  NotebookPen,
  PenTool,
  Percent,
  RefreshCw,
  UserSquare2,
} from 'lucide-react';
import './ToolsQuickStrip.css';

const STUDIO_SHORTCUTS = [
  { label: 'Compress to KB', Icon: ImageDown },
  { label: 'Resize & Official Sizes', Icon: Maximize2 },
  { label: 'Passport & Name/DOB', Icon: UserSquare2 },
  { label: 'Signature & Merge', Icon: PenTool },
  { label: 'Crop, Edit & Effects', Icon: Crop },
  { label: 'Collage Maker', Icon: LayoutGrid },
  { label: 'Text to Handwriting', Icon: NotebookPen },
  { label: 'Format Converter', Icon: RefreshCw },
  { label: 'Image to PDF (KB)', Icon: FileImage },
  { label: 'DPI & Metadata', Icon: Gauge },
];

const FREE_SHORTCUTS = [
  { label: 'Age Calculator', sub: 'Exact Y/M/D + Category Relaxation', Icon: Calculator },
  { label: 'Score Calculator', sub: 'Marks, Negative Marking & Accuracy', Icon: Percent },
  { label: 'CGPA Converter', sub: 'Two-way CGPA ↔ Percentage', Icon: GraduationCap },
];

export default function ToolsQuickStrip({ onNavigate }) {
  const openStudio = () => onNavigate?.('Photo & PDF Tools', { clearSearch: true });
  const openFree = () => onNavigate?.('Free Tools', { clearSearch: true });

  return (
    <section className="abc-sec" aria-labelledby="tqs-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="tqs-heading" className="abc-sec-title">Photo &amp; PDF Studio + Exam Calculators</h2>
        </div>
        <button type="button" className="abc-sec-link" onClick={openStudio}>
          Open Studio »
        </button>
      </div>

      <div className="abc-tqs-wrap">
        <div>
          <div className="abc-tqs-group-label">Photo &amp; PDF Studio (10 Browser-Based Tools)</div>
          <div className="abc-tqs-grid">
            {STUDIO_SHORTCUTS.map(({ label, Icon }) => (
              <button key={label} type="button" className="abc-tqs-card" onClick={openStudio}>
                <span className="abc-tqs-ico" aria-hidden="true">
                  <Icon size={15} />
                </span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="abc-tqs-group-label">Free Exam Calculators</div>
          <div className="abc-tqs-free-row">
            {FREE_SHORTCUTS.map(({ label, sub, Icon }) => (
              <button key={label} type="button" className="abc-tqs-free-card" onClick={openFree}>
                <Icon size={18} aria-hidden="true" />
                <span>
                  {label}
                  <small>{sub}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
