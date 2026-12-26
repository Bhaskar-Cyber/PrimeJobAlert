import React from 'react';
import { Award } from 'lucide-react';
import { getPortalItemHref } from '../../data/portalData.js';
import './LatestResults.css';

export default function LatestResults({ items = [], isDemo = false, onOpenItem, onViewAll }) {
  return (
    <section className="abc-sec" aria-labelledby="res-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="res-heading" className="abc-sec-title">
            <Award size={15} strokeWidth={2.3} aria-hidden="true" />
            <span>Exam Results</span>
          </h2>
          {isDemo && <span className="abc-demo-tag">Demo Data</span>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="abc-empty-box">No examination results available right now.</div>
      ) : (
        <div className="abc-lj-grid" role="list">
          {items.slice(0, 12).map((item) => (
            <a
              key={item.id}
              role="listitem"
              href={getPortalItemHref('Results', item)}
              className="abc-lj-link-row"
              onClick={(e) => {
                e.preventDefault();
                onOpenItem?.(item.id);
              }}
            >
              <span className="abc-lj-link-main">
                <span className="abc-lj-dot" style={{ background: '#6d28d9' }} aria-hidden="true" />
                <span className="abc-lj-text">
                  {item.title}
                  {item.field1Value && (
                    <span className="abc-lj-inline-meta">{item.field1Value}</span>
                  )}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="abc-sec-foot">
        <button type="button" className="abc-sec-foot-btn" onClick={onViewAll}>
          View All Results →
        </button>
      </div>
    </section>
  );
}
