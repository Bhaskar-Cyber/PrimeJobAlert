import React from 'react';
import SearchBar from './SearchBar.jsx';
import './HeroSection.css';

export default function HeroSection({ searchValue, onSearchChange, onSearchSubmit, onKeywordClick }) {
  return (
    <section className="abc-hero" aria-label="AlphaBetaCareers Search Banner">
      <div className="abc-hero-inner">
        <span className="abc-hero-tagline">Your Gateway to Government Jobs</span>
        <h1 className="abc-hero-heading">Find Your Dream Government Job</h1>
        <p className="abc-hero-desc">
          Get the Latest Government Job Notifications, Recruitment Updates, Results and Admit Cards.
        </p>
        <SearchBar
          value={searchValue}
          onChange={onSearchChange}
          onSubmit={onSearchSubmit}
          onKeywordClick={onKeywordClick}
        />
      </div>
    </section>
  );
}
