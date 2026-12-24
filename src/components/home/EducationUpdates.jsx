import React from 'react';
import './EducationUpdates.css';

const DEMO_EDU = [
  { id: 'edu-1', title: 'CUET UG & PG Registration & Information Bulletin', meta: 'NTA Official Portal', url: 'https://exams.nta.ac.in' },
  { id: 'edu-2', title: 'JEE Main Exam Information, Admit Card & City Slip', meta: 'JEE Main Official Archive', url: 'https://jeemain.nta.nic.in' },
  { id: 'edu-3', title: 'NEET UG Official Notifications & Counselling', meta: 'NTA NEET Portal', url: 'https://neet.nta.nic.in' },
  { id: 'edu-4', title: 'NEET PG & Super Specialty Exam Updates', meta: 'NBEMS Official Portal', url: 'https://natboard.edu.in' },
  { id: 'edu-5', title: 'UGC NET Exam Schedule, Admit Card & Scorecard', meta: 'UGC NET Official Portal', url: 'https://ugcnet.nta.ac.in' },
  { id: 'edu-6', title: 'CSIR UGC NET Official Notices & Answer Keys', meta: 'CSIR NET NTA Portal', url: 'https://csirnet.nta.ac.in' },
  { id: 'edu-7', title: 'GATE Exam Information, Syllabus & Past Papers', meta: 'GATE Official Website', url: 'https://gate2026.iitg.ac.in' },
  { id: 'edu-8', title: 'CAT MBA Entrance Exam Official Updates', meta: 'IIM CAT Portal', url: 'https://iimcat.ac.in' },
  { id: 'edu-9', title: 'CLAT UG & PG Law Entrance Notifications', meta: 'Consortium of NLUs', url: 'https://consortiumofnlus.ac.in' },
  { id: 'edu-10', title: 'CTET Teacher Eligibility Test Bulletins & Keys', meta: 'CBSE CTET Portal', url: 'https://ctet.nic.in' },
  { id: 'edu-11', title: 'ICAI CA Foundation, Inter & Final Exam Portal', meta: 'ICAI Official', url: 'https://www.icai.org' },
  { id: 'edu-12', title: 'CBSE Board Date Sheets, Syllabus & Results', meta: 'CBSE Official Website', url: 'https://www.cbse.gov.in' },
];

export default function EducationUpdates({ items = DEMO_EDU }) {
  return (
    <section className="abc-sec" aria-labelledby="edu-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="edu-heading" className="abc-sec-title">Education &amp; Entrance Exam Updates</h2>
          <span className="abc-demo-tag">Official Links</span>
        </div>
      </div>

      <div className="abc-edu-list" role="list">
        {items.map((item) => (
          <a
            key={item.id}
            role="listitem"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="abc-lj-link-row"
          >
            <span className="abc-lj-link-main">
              <span className="abc-lj-dot" style={{ background: '#be185d' }} aria-hidden="true" />
              <span className="abc-lj-text">
                {item.title}
                <span className="abc-lj-inline-meta">— {item.meta}</span>
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
