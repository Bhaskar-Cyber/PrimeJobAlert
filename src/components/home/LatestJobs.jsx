import React, { useState } from 'react';
import { getJobHref } from '../../data/portalData.js';
import { getJobDeadlineStatus } from './dateUtils.js';
import './LatestJobs.css';

const BADGE_CLASS = {
  new: 'abc-badge abc-badge-new',
  warn: 'abc-badge abc-badge-warn',
  urgent: 'abc-badge abc-badge-urgent',
  muted: 'abc-badge abc-badge-muted',
};

export default function LatestJobs({ jobs = [], isDemo = false, loading = false, onViewJob, onViewAll }) {
  const [visibleCount, setVisibleCount] = useState(12);
  const openJobs = jobs.filter((job) => {
    const status = getJobDeadlineStatus(job);
    return status.days === null || status.days >= 0;
  });
  const shown = openJobs.slice(0, visibleCount);
  const hasMore = visibleCount < openJobs.length;

  return (
    <section id="latest-jobs-sec" className="abc-sec" aria-labelledby="lj-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="lj-heading" className="abc-sec-title">Latest Government Job Notifications</h2>
          {isDemo && <span className="abc-demo-tag">Demo Data</span>}
        </div>
        <button type="button" className="abc-sec-link" onClick={onViewAll}>
          View All »
        </button>
      </div>

      {loading ? (
        <div className="abc-empty-box">Loading latest job notifications...</div>
      ) : openJobs.length === 0 ? (
        <div className="abc-empty-box">No active government jobs found. Try clearing your search filter.</div>
      ) : (
        <>
          <div className="abc-lj-grid" role="list">
            {shown.map((job) => {
              const status = getJobDeadlineStatus(job);
              const extras = [];
              if (job.vacancies) extras.push(job.vacancies);
              if (job.lastDate) extras.push(`Last Date: ${job.lastDate}`);
              return (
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
                    <span className="abc-lj-dot" aria-hidden="true" />
                    <span className="abc-lj-text">
                      {job.title}
                      {extras.length > 0 && (
                        <span className="abc-lj-inline-meta">{extras.join(' | ')}</span>
                      )}
                    </span>
                  </span>
                  <span className="abc-lj-badges">
                    <span className={BADGE_CLASS[status.variant] || BADGE_CLASS.new}>
                      {status.label}
                    </span>
                  </span>
                </a>
              );
            })}
          </div>

          {hasMore && (
            <div className="abc-lj-more-wrap">
              <button
                type="button"
                className="abc-lj-more-btn"
                onClick={() => setVisibleCount((prev) => prev + 10)}
              >
                Load More ({openJobs.length - visibleCount} more)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
