import React from 'react';
import { ExternalLink } from 'lucide-react';
import './UpcomingJobs.css';

const DEMO_UPCOMING = [
  { id: 'up-1', organization: 'Staff Selection Commission (Demo)', title: 'SSC CHSL Upcoming Examination Cycle', status: 'Confirmed', expectedDate: 'As per Annual Exam Calendar', qualification: '12th Pass', url: 'https://ssc.gov.in' },
  { id: 'up-2', organization: 'Railway Recruitment Board (Demo)', title: 'RRB Group D / Level-1 Anticipated Notice', status: 'Expected', expectedDate: 'Expected Q1–Q2 (Verify Officially)', qualification: '10th / ITI', url: 'https://indianrailways.gov.in' },
  { id: 'up-3', organization: 'UPSC (Demo)', title: 'UPSC NDA & NA Examination Notice', status: 'Confirmed', expectedDate: 'Per UPSC Official Calendar', qualification: '12th Pass', url: 'https://upsc.gov.in' },
  { id: 'up-4', organization: 'IBPS (Demo)', title: 'IBPS Clerk / RRB Office Assistant Cycle', status: 'Expected', expectedDate: 'Expected Mid-Year Notice', qualification: 'Any Graduate Degree', url: 'https://www.ibps.in' },
  { id: 'up-5', organization: 'State Bank of India (Demo)', title: 'SBI Probationary Officer (PO) Cycle', status: 'Expected', expectedDate: 'Expected Upcoming Quarter', qualification: 'Any Graduate Degree', url: 'https://sbi.co.in/web/careers' },
  { id: 'up-6', organization: 'DRDO (Demo)', title: 'DRDO CEPTAM STA-B & Technician Notice', status: 'Expected', expectedDate: 'Expected Soon (Check Portal)', qualification: 'Diploma / ITI / B.Sc', url: 'https://www.drdo.gov.in' },
  { id: 'up-7', organization: 'Staff Selection Commission (Demo)', title: 'SSC MTS & Havaldar Recruitment Cycle', status: 'Confirmed', expectedDate: 'Per SSC Exam Calendar', qualification: '10th Pass', url: 'https://ssc.gov.in' },
  { id: 'up-8', organization: 'KVS / NVS (Demo)', title: 'Kendriya Vidyalaya TGT / PGT / PRT Cycle', status: 'Expected', expectedDate: 'Check Official Portal', qualification: 'Graduate / B.Ed / PG', url: 'https://kvsangathan.nic.in' },
  { id: 'up-9', organization: 'UPSC (Demo)', title: 'UPSC CAPF Assistant Commandants Exam', status: 'Confirmed', expectedDate: 'Per UPSC Official Calendar', qualification: 'Any Graduate Degree', url: 'https://upsc.gov.in' },
  { id: 'up-10', organization: 'Railway Recruitment Board (Demo)', title: 'RRB ALP & Technician Anticipated Posts', status: 'Expected', expectedDate: 'Expected Yearly Cycle', qualification: '10th + ITI / Diploma / B.Tech', url: 'https://indianrailways.gov.in' },
  { id: 'up-11', organization: 'India Post (Demo)', title: 'India Post GDS Schedule-II Recruitment', status: 'Expected', expectedDate: 'Expected Mid-Year', qualification: '10th Pass', url: 'https://indiapostgdsonline.gov.in' },
  { id: 'up-12', organization: 'NABARD (Demo)', title: 'NABARD Development Assistant Notice', status: 'Expected', expectedDate: 'Check Official Careers Page', qualification: 'Any Graduate Degree', url: 'https://www.nabard.org' },
];

export default function UpcomingJobs({ items = DEMO_UPCOMING }) {
  return (
    <section id="upcoming-jobs-sec" className="abc-sec" aria-labelledby="up-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <div>
            <h2 id="up-heading" className="abc-sec-title">Upcoming Government Jobs</h2>
            <p className="abc-sec-subtitle">Distinguishes confirmed calendar notices from expected vacancies</p>
          </div>
          <span className="abc-demo-tag">Demo Data</span>
        </div>
      </div>

      <div className="abc-up-grid">
        {items.map((item) => {
          const isConfirmed = String(item.status || '').toLowerCase() === 'confirmed';
          return (
            <article key={item.id} className="abc-up-card">
              <div className="abc-up-top">
                <span className="abc-up-org">{item.organization}</span>
                <span className={`abc-badge ${isConfirmed ? 'abc-badge-ok' : 'abc-badge-warn'}`}>
                  {isConfirmed ? 'Confirmed' : 'Expected'}
                </span>
              </div>
              <h3 className="abc-up-title">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <span>{item.title}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : (
                  item.title
                )}
              </h3>
              <div className="abc-up-meta">
                Timeline: <strong>{item.expectedDate}</strong> · Qualification: {item.qualification}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
