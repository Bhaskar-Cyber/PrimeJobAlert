import React from 'react';
import { MapPin } from 'lucide-react';
import { getJobHref } from '../../data/portalData.js';
import { getJobDeadlineStatus } from './dateUtils.js';
import './StateJobNotifications.css';

const BADGE_CLASS = {
  new: 'abc-badge abc-badge-new',
  warn: 'abc-badge abc-badge-warn',
  urgent: 'abc-badge abc-badge-urgent',
  muted: 'abc-badge abc-badge-muted',
};

export default function StateJobNotifications({ jobs = [], onViewJob, onViewAll }) {
  const stateJobs = jobs.filter((j) => {
    const isState =
      Boolean(String(j.state || '').trim()) ||
      String(j.sector || '').toLowerCase() === 'state-govt';
    if (!isState) return false;
    const status = getJobDeadlineStatus(j);
    return status.days === null || status.days >= 0;
  });

  return (
    <section className="abc-sec" aria-labelledby="sjn-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="sjn-heading" className="abc-sec-title">
            <MapPin size={15} strokeWidth={2.3} aria-hidden="true" />
            <span>State Jobs</span>
          </h2>
        </div>
      </div>

      {stateJobs.length === 0 ? (
        <div className="abc-sjn-note">
          No state-specific notifications posted yet. Use <strong>State-wise Government Jobs</strong> below or add state jobs in the Admin Panel.
        </div>
      ) : (
        <div className="abc-lj-grid" role="list">
          {stateJobs.slice(0, 12).map((job) => {
            const status = getJobDeadlineStatus(job);
            const stateName = job.state ? job.state.replace(/-/g, ' ') : 'State Govt';
            return (
              <a
                key={job.id}
                role="listitem"
                href={getJobHref(job)}
                className="abc-lj-link-row"
                onClick={(e) => {
                  e.preventDefault();
                  onViewJob?.(job.id);
                }}
              >
                <span className="abc-lj-link-main">
                  <span className="abc-lj-dot" style={{ background: '#0369a1' }} aria-hidden="true" />
                  <span className="abc-lj-text">
                    {job.title}
                    <span className="abc-lj-inline-meta" style={{ textTransform: 'capitalize' }}>
                      {stateName}{job.vacancies ? ` | ${job.vacancies}` : ''}
                    </span>
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      )}

      <div className="abc-sec-foot">
        <button type="button" className="abc-sec-foot-btn" onClick={onViewAll}>
          View All State Jobs →
        </button>
      </div>
    </section>
  );
}
