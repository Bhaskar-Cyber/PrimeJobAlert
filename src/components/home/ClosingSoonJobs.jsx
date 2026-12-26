import React from 'react';
import { Clock } from 'lucide-react';
import { getJobHref } from '../../data/portalData.js';
import { getDaysRemaining } from './dateUtils.js';
import './ClosingSoonJobs.css';

export default function ClosingSoonJobs({ jobs = [], onViewJob, onViewAll }) {
  const closing = jobs
    .map((job) => ({ job, days: getDaysRemaining(job.lastDate) }))
    .filter((entry) => entry.days !== null && entry.days >= 0 && entry.days <= 45)
    .sort((a, b) => a.days - b.days)
    .slice(0, 12);

  return (
    <section id="closing-soon-sec" className="abc-sec" aria-labelledby="cs-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="cs-heading" className="abc-sec-title">
            <Clock size={15} strokeWidth={2.3} aria-hidden="true" />
            <span>Closing Soon</span>
          </h2>
        </div>
      </div>

      {closing.length === 0 ? (
        <div className="abc-empty-box">No recruitment deadlines within the next 45 days.</div>
      ) : (
        <div className="abc-lj-grid" role="list">
          {closing.map(({ job, days }) => (
            <a
              key={job.id}
              role="listitem"
              href={getJobHref(job)}
              className="abc-lj-link-row"
              onClick={(e) => {
                e.preventDefault();
                onViewJob(job.id);
              }}
            >
              <span className="abc-lj-link-main">
                <span className="abc-lj-dot" style={{ background: '#b91c1c' }} aria-hidden="true" />
                <span className="abc-lj-text">
                  {job.title}
                  <span className="abc-lj-inline-meta">Last Date: {job.lastDate}</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="abc-sec-foot">
        <button type="button" className="abc-sec-foot-btn" onClick={onViewAll}>
          View All Closing Soon →
        </button>
      </div>
    </section>
  );
}
