import React from 'react';
import './StateWiseJobs.css';

const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Uttar Pradesh',
  'Bihar',
  'Rajasthan',
  'Gujarat',
  'Madhya Pradesh',
  'Delhi',
  'West Bengal',
  'Odisha',
  'Punjab',
  'Haryana',
  'Jharkhand',
  'Assam',
  'Chhattisgarh',
  'Uttarakhand',
];

export default function StateWiseJobs({ onSelectState }) {
  return (
    <section className="abc-sec" aria-labelledby="st-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <h2 id="st-heading" className="abc-sec-title">State-wise Government Jobs</h2>
        </div>
        <button type="button" className="abc-sec-link" onClick={() => onSelectState('all')}>
          All States »
        </button>
      </div>

      <div className="abc-st-grid">
        {INDIAN_STATES.map((state) => (
          <button
            key={state}
            type="button"
            className="abc-st-pill"
            onClick={() => onSelectState(state.toLowerCase().replace(/\s+/g, '-'))}
          >
            {state}
          </button>
        ))}
      </div>
    </section>
  );
}
