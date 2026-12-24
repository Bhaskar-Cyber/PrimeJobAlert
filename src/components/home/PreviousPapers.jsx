import React from 'react';
import { ExternalLink } from 'lucide-react';
import './PreviousPapers.css';

const DEMO_PAPERS = [
  { id: 'pp-ssc', title: 'SSC CGL Tier-1 Previous Year Question Papers', meta: 'Staff Selection Commission · Official Archive', url: 'https://ssc.gov.in' },
  { id: 'pp-upsc', title: 'UPSC Civil Services Prelims Question Papers', meta: 'Union Public Service Commission · PDF Archive', url: 'https://upsc.gov.in/examinations/previous-question-papers' },
  { id: 'pp-rrb', title: 'RRB NTPC CBT-1 Sample & Past Papers', meta: 'Railway Recruitment Board · Official Portal', url: 'https://indianrailways.gov.in' },
  { id: 'pp-ibps', title: 'IBPS PO & Clerk Practice Information Handouts', meta: 'IBPS Official Website · Handouts', url: 'https://www.ibps.in' },
  { id: 'pp-gate', title: 'GATE Past Question Papers (All Subjects)', meta: 'GATE Official Archive · PDFs', url: 'https://gate2026.iitg.ac.in' },
];

export default function PreviousPapers({ items = DEMO_PAPERS }) {
  return (
    <section className="abc-sec" aria-labelledby="pp-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="pp-heading" className="abc-sec-title">Previous Year Question Papers</h2>
          <span className="abc-demo-tag">Official Links</span>
        </div>
      </div>

      <div className="abc-pp-list">
        {items.map((item) => (
          <div key={item.id} className="abc-pp-item">
            <div>
              <h3 className="abc-pp-title">{item.title}</h3>
              <div className="abc-pp-meta">{item.meta}</div>
            </div>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="abc-pp-link"
            >
              <span>Open Archive</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
