import React from 'react';
import { KeyRound } from 'lucide-react';
import { getPortalItemHref } from '../../data/portalData.js';
import './AnswerKeys.css';

export default function AnswerKeys({ items = [], isDemo = false, onOpenItem, onViewAll }) {
  return (
    <section className="abc-sec" aria-labelledby="ak-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="ak-heading" className="abc-sec-title">
            <KeyRound size={15} strokeWidth={2.3} aria-hidden="true" />
            <span>Answer Keys</span>
          </h2>
          {isDemo && <span className="abc-demo-tag">Demo Data</span>}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="abc-empty-box">No answer keys published right now.</div>
      ) : (
        <div className="abc-lj-grid" role="list">
          {items.slice(0, 12).map((item) => (
            <a
              key={item.id}
              role="listitem"
              href={getPortalItemHref('Answer Key', item)}
              className="abc-lj-link-row"
              onClick={(e) => {
                e.preventDefault();
                onOpenItem?.(item.id);
              }}
            >
              <span className="abc-lj-link-main">
                <span className="abc-lj-dot" style={{ background: '#b45309' }} aria-hidden="true" />
                <span className="abc-lj-text">
                  {item.title}
                  {item.field2Value && (
                    <span className="abc-lj-inline-meta">{item.field2Value}</span>
                  )}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="abc-sec-foot">
        <button type="button" className="abc-sec-foot-btn" onClick={onViewAll}>
          View All Answer Keys →
        </button>
      </div>
    </section>
  );
}
