import React from 'react';
import './QualificationJobs.css';

// 12 unique, non-overlapping Indian government job qualifications
export const QUALIFICATION_FILTER_OPTIONS = [
  {
    id: '10th',
    label: '10th Pass / SSC',
    pattern: /\b(10th|sslc|matric|madhyamik)\b/i,
  },
  {
    id: '12th',
    label: '12th Pass / Inter',
    pattern: /\b(12th|plus two|hsc|intermediate|higher secondary)\b/i,
  },
  {
    id: 'iti',
    label: 'ITI',
    pattern: /\b(iti|ncvt|scvt|apprentice)\b/i,
  },
  {
    id: 'diploma',
    label: 'Diploma / Polytechnic',
    pattern: /\b(diploma|polytechnic)\b/i,
  },
  {
    id: 'graduate',
    label: 'Any Degree / Graduate',
    pattern: /\b(bachelor|graduate|graduation|any discipline|any degree|any stream|degree)\b/i,
  },
  {
    id: 'engineering',
    label: 'B.E. / B.Tech / Engineering',
    pattern: /\b(b\.e\.|b\.tech|engineering|engineer|gate)\b/i,
  },
  {
    id: 'computer',
    label: 'BCA / MCA / IT',
    pattern: /\b(bca|mca|computer|software|b\.sc it|information technology|electronics)\b/i,
  },
  {
    id: 'commerce',
    label: 'B.Com / M.Com / CA',
    pattern: /\b(b\.com|m\.com|chartered accountant|commerce|finance|icwa|cma|\bca\b)\b/i,
  },
  {
    id: 'postgraduate',
    label: 'Postgraduate (PG)',
    pattern: /\b(master|post\s*graduate|\bpg\b|m\.sc|m\.a\.|m\.tech|mba)\b/i,
  },
  {
    id: 'teaching',
    label: 'B.Ed / D.El.Ed / CTET',
    pattern: /\b(b\.ed|d\.el\.ed|ctet|stet|\btet\b|tgt|pgt|teacher|teaching)\b/i,
  },
  {
    id: 'medical',
    label: 'Medical / Nursing / Pharma',
    pattern: /\b(mbbs|bds|b\.pharm|d\.pharm|gnm|anm|nursing|nurse|medical|doctor|pharma)\b/i,
  },
  {
    id: 'law',
    label: 'Law / LLB',
    pattern: /\b(llb|llm|\blaw\b|judicial|advocate|legal)\b/i,
  },
];

export function getQualificationOptionLabel(qualId) {
  if (!qualId || qualId === 'all') return 'All Qualifications';
  return QUALIFICATION_FILTER_OPTIONS.find((q) => q.id === qualId)?.label || qualId;
}

export function matchesQualification(job, qualId) {
  const clean = String(qualId || 'all').trim().toLowerCase();
  if (!clean || clean === 'all' || clean === 'any') return true;
  const opt = QUALIFICATION_FILTER_OPTIONS.find((q) => q.id === clean);
  if (!opt) return true;
  const text = `${job?.qualification || ''} ${job?.title || ''} ${job?.summary || ''} ${job?.sector || ''}`;
  return opt.pattern.test(text);
}

export default function QualificationJobs({
  jobs = [],
  selectedQualification = 'all',
  onSelectQualification,
}) {
  return (
    <section className="abc-sec" aria-labelledby="ql-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="ql-heading" className="abc-sec-title">Qualification-wise Jobs</h2>
        </div>
        <button
          type="button"
          className="abc-sec-link"
          onClick={() => onSelectQualification?.('all')}
        >
          All Qualifications »
        </button>
      </div>

      <div className="abc-ql-grid">
        {QUALIFICATION_FILTER_OPTIONS.map((q) => {
          const isActive = selectedQualification === q.id;
          const count = Array.isArray(jobs)
            ? jobs.filter((job) => matchesQualification(job, q.id)).length
            : 0;
          return (
            <button
              key={q.id}
              type="button"
              aria-pressed={isActive}
              className={`abc-ql-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectQualification?.(q.id)}
            >
              {q.label}
              {jobs.length > 0 ? ` (${count})` : ''}
            </button>
          );
        })}
      </div>
    </section>
  );
}
