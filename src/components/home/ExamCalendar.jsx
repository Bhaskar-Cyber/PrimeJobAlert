import React from 'react';
import './ExamCalendar.css';

const DEMO_CALENDAR = [
  { id: 'ec-1', exam: 'UPSC Civil Services Prelims', board: 'UPSC', date: '28 Dec 2026', stage: 'Prelims (Demo)' },
  { id: 'ec-2', exam: 'SSC CGL Tier-1 Schedule', board: 'SSC', date: 'Per Official Calendar', stage: 'CBT Tier-1' },
  { id: 'ec-3', exam: 'RRB NTPC CBT Schedule', board: 'RRB', date: 'To Be Announced', stage: 'CBT-1' },
  { id: 'ec-4', exam: 'GATE 2027 Examination', board: 'IIT / GATE', date: 'Feb 2027 (Expected)', stage: 'CBT' },
];

export default function ExamCalendar({ items = DEMO_CALENDAR }) {
  return (
    <section className="abc-sec" aria-labelledby="ec-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="ec-heading" className="abc-sec-title">Exam Calendar &amp; Key Dates</h2>
          <span className="abc-demo-tag">Demo Data</span>
        </div>
      </div>

      <div className="abc-ec-wrap">
        <table className="abc-ec-table">
          <thead>
            <tr>
              <th>Examination</th>
              <th>Board</th>
              <th>Stage</th>
              <th>Schedule</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id}>
                <td className="abc-ec-exam">{row.exam}</td>
                <td>{row.board}</td>
                <td>{row.stage}</td>
                <td><strong>{row.date}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
