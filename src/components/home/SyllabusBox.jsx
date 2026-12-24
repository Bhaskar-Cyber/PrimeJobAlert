import React from 'react';
import './SyllabusBox.css';

export default function SyllabusBox({ items = [], isDemo = false, onOpenItem, onViewAll }) {
  return (
    <section className="abc-sec" aria-labelledby="syl-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="syl-heading" className="abc-sec-title">Syllabus &amp; Exam Pattern</h2>
          {isDemo && <span className="abc-demo-tag">Demo Data</span>}
        </div>
        <button type="button" className="abc-sec-link" onClick={onViewAll}>
          View All »
        </button>
      </div>

      {items.length === 0 ? (
        <div className="abc-empty-box">No syllabus PDFs available right now.</div>
      ) : (
        <div className="abc-lj-grid" role="list">
          {items.slice(0, 12).map((item) => (
            <a
              key={item.id}
              role="listitem"
              href={`#item-details/syllabus/${item.id}`}
              className="abc-lj-link-row"
              onClick={(e) => {
                e.preventDefault();
                onOpenItem?.(item.id);
              }}
            >
              <span className="abc-lj-link-main">
                <span className="abc-lj-dot" style={{ background: '#0f766e' }} aria-hidden="true" />
                <span className="abc-lj-text">
                  {item.title}
                  {item.field1Value && (
                    <span className="abc-lj-inline-meta">— {item.field1Value}</span>
                  )}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
