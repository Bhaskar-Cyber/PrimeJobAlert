import React from 'react';
import './ImportantNotifications.css';

const DEMO_NOTICES = [
  {
    id: 'not-1',
    type: 'Announcement',
    badgeClass: 'abc-badge-new',
    title: 'Always verify exam eligibility & age limits from official PDFs (Demo Notice)',
    date: 'Updated Dec 2026',
  },
  {
    id: 'not-2',
    type: 'Deadline',
    badgeClass: 'abc-badge-warn',
    title: 'Reminder: Submit online applications 48 hours before server rush',
    date: 'Advisory',
  },
  {
    id: 'not-3',
    type: 'Schedule',
    badgeClass: 'abc-badge-ok',
    title: 'Check official commission calendars for revised CBT & Mains dates',
    date: 'Schedule Update',
  },
  {
    id: 'not-4',
    type: 'Correction',
    badgeClass: 'abc-badge-urgent',
    title: 'Corrigendum & addendum notices are reflected directly from official portals',
    date: 'Verification Notice',
  },
];

export default function ImportantNotifications({ items = DEMO_NOTICES }) {
  return (
    <section className="abc-sec" aria-labelledby="nt-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <h2 id="nt-heading" className="abc-sec-title">Important Notifications</h2>
          <span className="abc-demo-tag">Demo Data</span>
        </div>
      </div>

      <div className="abc-nt-list">
        {items.map((item) => (
          <div key={item.id} className="abc-nt-item">
            <div>
              <h3 className="abc-nt-title">{item.title}</h3>
              <div className="abc-nt-meta">{item.date}</div>
            </div>
            <span className={`abc-badge ${item.badgeClass || 'abc-badge-new'}`}>
              {item.type}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
