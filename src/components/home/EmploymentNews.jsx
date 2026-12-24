import React from 'react';
import './EmploymentNews.css';

const DEMO_NEWS = [
  {
    id: 'en-1',
    edition: 'Weekly Summary (Demo)',
    title: 'Employment News Highlights: Central Ministries & Autonomous Bodies',
    note: 'Check official Employment News portal for verified printed edition',
  },
  {
    id: 'en-2',
    edition: 'Public Sector (Demo)',
    title: 'PSU Graduate Trainee & Engineering Apprentice Announcements',
    note: 'GATE & non-GATE recruitment windows open per PSU notice',
  },
  {
    id: 'en-3',
    edition: 'Defence & Paramilitary (Demo)',
    title: 'Short Service Commission & Technical Entry Updates',
    note: 'Physical standards & online registration schedules',
  },
  {
    id: 'en-4',
    edition: 'Academic & Research (Demo)',
    title: 'Teaching Faculty, Fellowship & Lab Assistant Positions',
    note: 'Central university and research institute recruitment notices',
  },
];

export default function EmploymentNews({ items = DEMO_NEWS }) {
  return (
    <section id="employment-news-sec" className="abc-sec" aria-labelledby="en-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <h2 id="en-heading" className="abc-sec-title">Employment News</h2>
          <span className="abc-demo-tag">Demo Data</span>
        </div>
      </div>

      <div className="abc-en-list">
        {items.map((item) => (
          <div key={item.id} className="abc-en-item">
            <div>
              <h3 className="abc-en-title">{item.title}</h3>
              <div className="abc-en-meta">{item.note}</div>
            </div>
            <span className="abc-badge abc-badge-muted">{item.edition}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
