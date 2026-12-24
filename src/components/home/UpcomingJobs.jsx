import React, { useState } from 'react';
import './UpcomingJobs.css';

const INITIAL_VISIBLE = 10;
const LOAD_STEP = 10;

const UPCOMING_NOTICES = [
  { id: 'up-1', organization: 'Staff Selection Commission', title: 'SSC CHSL Upcoming Examination Cycle', status: 'Confirmed', expectedDate: 'As per Annual Exam Calendar', qualification: '12th Pass' },
  { id: 'up-2', organization: 'Railway Recruitment Board', title: 'RRB Group D / Level-1 Anticipated Notice', status: 'Expected', expectedDate: 'Expected Q1–Q2 (Verify Officially)', qualification: '10th / ITI' },
  { id: 'up-3', organization: 'UPSC', title: 'UPSC NDA & NA Examination Notice', status: 'Confirmed', expectedDate: 'Per UPSC Official Calendar', qualification: '12th Pass' },
  { id: 'up-4', organization: 'IBPS', title: 'IBPS Clerk / RRB Office Assistant Cycle', status: 'Expected', expectedDate: 'Expected Mid-Year Notice', qualification: 'Any Graduate Degree' },
  { id: 'up-5', organization: 'State Bank of India', title: 'SBI Probationary Officer (PO) Cycle', status: 'Expected', expectedDate: 'Expected Upcoming Quarter', qualification: 'Any Graduate Degree' },
  { id: 'up-6', organization: 'DRDO', title: 'DRDO CEPTAM STA-B & Technician Notice', status: 'Expected', expectedDate: 'Expected Soon (Check Portal)', qualification: 'Diploma / ITI / B.Sc' },
  { id: 'up-7', organization: 'Staff Selection Commission', title: 'SSC MTS & Havaldar Recruitment Cycle', status: 'Confirmed', expectedDate: 'Per SSC Exam Calendar', qualification: '10th Pass' },
  { id: 'up-8', organization: 'KVS / NVS', title: 'Kendriya Vidyalaya TGT / PGT / PRT Cycle', status: 'Expected', expectedDate: 'Check Official Portal', qualification: 'Graduate / B.Ed / PG' },
  { id: 'up-9', organization: 'UPSC', title: 'UPSC CAPF Assistant Commandants Exam', status: 'Confirmed', expectedDate: 'Per UPSC Official Calendar', qualification: 'Any Graduate Degree' },
  { id: 'up-10', organization: 'Railway Recruitment Board', title: 'RRB ALP & Technician Anticipated Posts', status: 'Expected', expectedDate: 'Expected Yearly Cycle', qualification: '10th + ITI / Diploma / B.Tech' },
  { id: 'up-11', organization: 'India Post', title: 'India Post GDS Schedule-II Recruitment', status: 'Expected', expectedDate: 'Expected Mid-Year', qualification: '10th Pass' },
  { id: 'up-12', organization: 'NABARD', title: 'NABARD Development Assistant Notice', status: 'Expected', expectedDate: 'Check Official Careers Page', qualification: 'Any Graduate Degree' },
  { id: 'up-13', organization: 'Staff Selection Commission', title: 'SSC JE (Junior Engineer) Examination Cycle', status: 'Confirmed', expectedDate: 'Per SSC Exam Calendar', qualification: 'Diploma / B.E. / B.Tech' },
  { id: 'up-14', organization: 'State Bank of India', title: 'SBI Junior Associate (Clerk) Cycle', status: 'Expected', expectedDate: 'Expected Upcoming Quarter', qualification: 'Any Graduate Degree' },
  { id: 'up-15', organization: 'Reserve Bank of India', title: 'RBI Grade B Officer Examination Cycle', status: 'Expected', expectedDate: 'Expected Annual Cycle', qualification: 'Graduate / Post Graduate' },
  { id: 'up-16', organization: 'ISRO', title: "ISRO Scientist / Engineer 'SC' Notice", status: 'Expected', expectedDate: 'Check Official Careers Page', qualification: 'B.E. / B.Tech (Relevant Branch)' },
  { id: 'up-17', organization: 'LIC of India', title: 'LIC Assistant / AAO Anticipated Notice', status: 'Expected', expectedDate: 'Expected Mid-Year Notice', qualification: 'Any Graduate Degree' },
  { id: 'up-18', organization: 'CBSE', title: 'CTET (Central Teacher Eligibility Test)', status: 'Confirmed', expectedDate: 'Twice-Yearly Official Schedule', qualification: '12th + D.El.Ed / Graduate + B.Ed' },
  { id: 'up-19', organization: 'UPSC', title: 'UPSC CDS Examination Cycle', status: 'Confirmed', expectedDate: 'Per UPSC Official Calendar', qualification: 'Graduate / B.E. / B.Tech' },
  { id: 'up-20', organization: 'EPFO', title: 'EPFO SSA & Enforcement Officer Notice', status: 'Expected', expectedDate: 'Expected Soon (Check Portal)', qualification: 'Any Graduate Degree' },
];

export default function UpcomingJobs({ items = UPCOMING_NOTICES }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const shown = items.slice(0, visibleCount);
  const remaining = items.length - shown.length;
  const canShowLess = items.length > INITIAL_VISIBLE && remaining === 0;

  return (
    <section id="upcoming-jobs-sec" className="abc-sec" aria-labelledby="up-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <div>
            <h2 id="up-heading" className="abc-sec-title">Upcoming Government Jobs</h2>
            <p className="abc-sec-subtitle">Distinguishes confirmed calendar notices from expected vacancies</p>
          </div>
        </div>
      </div>

      <div className="abc-up-grid">
        {shown.map((item) => {
          const isConfirmed = String(item.status || '').toLowerCase() === 'confirmed';
          return (
            <article key={item.id} className={`abc-up-card ${isConfirmed ? 'is-confirmed' : 'is-expected'}`}>
              <div className="abc-up-top">
                <span className="abc-up-org">{String(item.organization || '').replace(/\s*\(demo\)\s*$/i, '')}</span>
                <span className={`abc-badge ${isConfirmed ? 'abc-badge-ok' : 'abc-badge-warn'}`}>
                  {isConfirmed ? 'Confirmed' : 'Expected'}
                </span>
              </div>
              <h3 className="abc-up-title">{item.title}</h3>
              <div className="abc-up-meta">
                Timeline: <strong>{item.expectedDate}</strong> · Qualification: {item.qualification}
              </div>
            </article>
          );
        })}
      </div>

      {items.length > INITIAL_VISIBLE && (
        <div className="abc-up-more-wrap">
          {remaining > 0 ? (
            <button
              type="button"
              className="abc-up-more-btn"
              onClick={() => setVisibleCount((prev) => Math.min(prev + LOAD_STEP, items.length))}
            >
              Load More ({remaining} more)
            </button>
          ) : canShowLess ? (
            <button
              type="button"
              className="abc-up-more-btn"
              onClick={() => setVisibleCount(INITIAL_VISIBLE)}
            >
              Show Less
            </button>
          ) : null}
        </div>
      )}
    </section>
  );
}
