import React, { useState } from 'react';
import {
  Crop,
  FileImage,
  Gauge,
  ImageDown,
  LayoutGrid,
  Maximize2,
  NotebookPen,
  PenTool,
  RefreshCw,
  ShieldCheck,
  UserSquare2,
} from 'lucide-react';
import CollageTool from '../components/phototools/CollageTool.jsx';
import CompressTool from '../components/phototools/CompressTool.jsx';
import DpiMetadataTool from '../components/phototools/DpiMetadataTool.jsx';
import EditEffectsTool from '../components/phototools/EditEffectsTool.jsx';
import FormatConvertTool from '../components/phototools/FormatConvertTool.jsx';
import HandwritingTool from '../components/phototools/HandwritingTool.jsx';
import PassportTool from '../components/phototools/PassportTool.jsx';
import PdfUnderKbTool from '../components/phototools/PdfUnderKbTool.jsx';
import ResizeTool from '../components/phototools/ResizeTool.jsx';
import SignatureTool from '../components/phototools/SignatureTool.jsx';
import './PhotoToolsPage.css';

const TOOL_GROUPS = [
  {
    heading: 'Size & Format',
    items: [
      { id: 'compress', label: 'Compress to KB', Icon: ImageDown },
      { id: 'resize', label: 'Resize & Official Sizes', Icon: Maximize2 },
      { id: 'convert', label: 'Format Converter', Icon: RefreshCw },
      { id: 'pdf', label: 'Image to PDF (KB)', Icon: FileImage },
      { id: 'dpi', label: 'DPI & Metadata', Icon: Gauge },
    ],
  },
  {
    heading: 'Photo & Doc Studio',
    items: [
      { id: 'passport', label: 'Passport & Name/DOB', Icon: UserSquare2 },
      { id: 'signature', label: 'Signature & Merge', Icon: PenTool },
      { id: 'edit', label: 'Crop, Edit & Effects', Icon: Crop },
      { id: 'collage', label: 'Collage Maker', Icon: LayoutGrid },
      { id: 'handwriting', label: 'Text to Handwriting', Icon: NotebookPen },
    ],
  },
];

export default function PhotoToolsPage() {
  const [activeTab, setActiveTab] = useState('compress');

  return (
    <main className="ps-shell">
      <header className="ps-hero">
        <div>
          <h1 className="ps-hero-title">
            <span className="ps-hero-dot" aria-hidden="true" />
            Photo &amp; PDF Studio
          </h1>
          <p>
            Complete browser-based image &amp; document workbench — compress to exact KB (5 KB–2 MB), resize in px/cm/mm/in, make passport photos with Name &amp; DOB strip, create &amp; clean signatures, edit/censor images, build collages, text-to-handwriting, convert formats, DPI &amp; PDF under target KB.
          </p>
        </div>
        <div className="ps-badge">
          <ShieldCheck size={14} />
          LOCAL ONLY • ZERO UPLOADS
        </div>
      </header>

      <div className="ps-workbench">
        <aside className="ps-rail" role="tablist" aria-label="Photo and PDF Studio tools">
          {TOOL_GROUPS.map((group) => (
            <React.Fragment key={group.heading}>
              <div className="ps-rail-heading">{group.heading}</div>
              {group.items.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  className={`ps-rail-btn ${activeTab === id ? 'active' : ''}`}
                  onClick={() => setActiveTab(id)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </React.Fragment>
          ))}
        </aside>

        <section className="ps-stage">
          {activeTab === 'compress' && <CompressTool />}
          {activeTab === 'resize' && <ResizeTool />}
          {activeTab === 'passport' && <PassportTool />}
          {activeTab === 'signature' && <SignatureTool />}
          {activeTab === 'edit' && <EditEffectsTool />}
          {activeTab === 'collage' && <CollageTool />}
          {activeTab === 'handwriting' && <HandwritingTool />}
          {activeTab === 'convert' && <FormatConvertTool />}
          {activeTab === 'pdf' && <PdfUnderKbTool />}
          {activeTab === 'dpi' && <DpiMetadataTool />}
        </section>
      </div>
    </main>
  );
}
