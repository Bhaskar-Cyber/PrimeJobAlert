import React from 'react';
import { Search, X } from 'lucide-react';
import './SearchBar.css';

const POPULAR_KEYWORDS = ['SSC CGL', 'RRB NTPC', 'IBPS PO', 'UPSC CSE', '12th Pass', 'Graduate', 'GATE 2027'];

export default function SearchBar({ value, onChange, onSubmit, onKeywordClick }) {
  return (
    <div>
      <form className="abc-sb-form" role="search" onSubmit={onSubmit}>
        <div className="abc-sb-input-wrap">
          <Search size={19} color="#64748b" aria-hidden="true" />
          <input
            type="search"
            className="abc-sb-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search by job title, organization, qualification, or department..."
            aria-label="Search government jobs"
          />
          {value && (
            <button
              type="button"
              className="abc-sb-clear"
              onClick={() => onChange('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button type="submit" className="abc-sb-btn">
          Search Jobs
        </button>
      </form>

      <div className="abc-sb-keywords" aria-label="Popular search keywords">
        <span className="abc-sb-kw-label">Popular Searches:</span>
        {POPULAR_KEYWORDS.map((kw) => (
          <button
            key={kw}
            type="button"
            className="abc-sb-kw-btn"
            onClick={() => onKeywordClick(kw)}
          >
            {kw}
          </button>
        ))}
      </div>
    </div>
  );
}
