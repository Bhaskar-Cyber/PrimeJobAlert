import React, { useEffect, useMemo, useState } from 'react';
import { getDaysRemaining } from './dateUtils.js';
import './TodaySummary.css';

const LAST_VISIT_KEY = 'abc_last_visit_ts_v1';

export default function TodaySummary({
  jobs = [],
  admitCards = [],
  results = [],
  answerKeys = [],
  onNavigate,
}) {
  const [previousVisit, setPreviousVisit] = useState(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LAST_VISIT_KEY);
      if (saved) setPreviousVisit(Number(saved));
      window.localStorage.setItem(LAST_VISIT_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const stats = useMemo(() => {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const newLast24h = jobs.filter((j) => {
      const ts = Date.parse(j.postedAt || j.created_at || '');
      return !Number.isNaN(ts) && now - ts <= oneDayMs;
    }).length;

    const closingThisWeek = jobs.filter((j) => {
      const days = getDaysRemaining(j.lastDate);
      return days !== null && days >= 0 && days <= 7;
    }).length;

    const sinceLastVisit = previousVisit
      ? jobs.filter((j) => {
          const ts = Date.parse(j.postedAt || j.created_at || '');
          return !Number.isNaN(ts) && ts > previousVisit;
        }).length
      : 0;

    return {
      openJobs: jobs.length,
      newLast24h,
      closingThisWeek,
      examUpdates: admitCards.length + results.length + answerKeys.length,
      sinceLastVisit,
    };
  }, [jobs, admitCards, results, answerKeys, previousVisit]);

  const lastVisitLabel = previousVisit
    ? new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(previousVisit))
    : '';

  return (
    <section className="abc-ts-wrap" aria-label="Today on AlphaBetaCareers">
      <div className="abc-ts-head">
        <span className="abc-ts-title">
          Today on AlphaBetaCareers
          <span className="abc-ts-live">LIVE</span>
        </span>
        <span style={{ fontSize: 12, color: '#cbd5e1' }}>Live database counts</span>
      </div>

      <div className="abc-ts-grid">
        <button
          type="button"
          className="abc-ts-cell"
          onClick={() => onNavigate?.('Latest Jobs', { filterId: 'all', clearSearch: true })}
        >
          <span className="abc-ts-num">{stats.openJobs}</span>
          <span className="abc-ts-lbl">Open Jobs</span>
          <span className="abc-ts-sub">Active notifications</span>
        </button>

        <button
          type="button"
          className="abc-ts-cell"
          onClick={() => onNavigate?.('Latest Jobs', { filterId: 'all', clearSearch: true })}
        >
          <span className="abc-ts-num">{stats.newLast24h}</span>
          <span className="abc-ts-lbl">New (Last 24h)</span>
          <span className="abc-ts-sub">Recently posted</span>
        </button>

        <button
          type="button"
          className="abc-ts-cell"
          onClick={() => document.getElementById('closing-soon-sec')?.scrollIntoView({ behavior: 'smooth' })}
        >
          <span className="abc-ts-num">{stats.closingThisWeek}</span>
          <span className="abc-ts-lbl">Closing This Week</span>
          <span className="abc-ts-sub">Due within 7 days</span>
        </button>

        <button
          type="button"
          className="abc-ts-cell"
          onClick={() => onNavigate?.('Admit Card', { filterId: 'all', clearSearch: true })}
        >
          <span className="abc-ts-num">{stats.examUpdates}</span>
          <span className="abc-ts-lbl">Cards / Results / Keys</span>
          <span className="abc-ts-sub">Active exam updates</span>
        </button>
      </div>

      {previousVisit && stats.sinceLastVisit > 0 && (
        <div className="abc-ts-since">
          <span>
            {stats.sinceLastVisit} new job{stats.sinceLastVisit === 1 ? '' : 's'} posted since your last visit ({lastVisitLabel})
          </span>
          <button
            type="button"
            onClick={() => onNavigate?.('Latest Jobs', { filterId: 'all', clearSearch: true })}
          >
            View →
          </button>
        </div>
      )}
    </section>
  );
}
