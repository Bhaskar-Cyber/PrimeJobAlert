import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown, Bookmark, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  formatJobPostedTime,
  getStateLabel,
  matchesState,
  matchesSubCategory,
} from '../data/portalData.js';
import {
  QUALIFICATION_FILTER_OPTIONS,
  getQualificationOptionLabel,
  matchesQualification,
} from '../components/home/QualificationJobs.jsx';

const PAGE_SIZE = 12;

function parseDateTimestamp(rawDate) {
  const text = String(rawDate || '').trim();
  if (!text) return Number.POSITIVE_INFINITY;
  const parsed = Date.parse(text);
  return Number.isNaN(parsed) ? Number.POSITIVE_INFINITY : parsed;
}

export default function LatestJobsPage({
  jobs,
  activeSector,
  selectedState = 'all',
  selectedQualification = 'all',
  onQualificationSelect,
  searchQuery,
  onViewDetails,
  savedJobIds = [],
  onToggleSaveJob,
  onResetFilters,
}) {
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = jobs.filter((job) => {
      if (selectedState !== 'all') {
        if (!matchesState(job, selectedState)) return false;
      } else if (!matchesSubCategory(job, activeSector)) {
        return false;
      }
      if (!matchesQualification(job, selectedQualification)) return false;
      if (!q) return true;
      const haystack = `${job.organization} ${job.title} ${job.badge} ${job.vacancies} ${job.lastDate} ${job.qualification}`.toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'closing') {
      sorted.sort((a, b) => parseDateTimestamp(a.lastDate) - parseDateTimestamp(b.lastDate));
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    } else {
      sorted.sort((a, b) => {
        const ta = Date.parse(a.postedAt || a.created_at || '') || 0;
        const tb = Date.parse(b.postedAt || b.created_at || '') || 0;
        return tb - ta;
      });
    }
    return sorted;
  }, [jobs, activeSector, selectedState, selectedQualification, searchQuery, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeSector, selectedState, selectedQualification, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + PAGE_SIZE);

  const activeStateLabel = getStateLabel(selectedState);

  const handlePageChange = (nextPage) => {
    const bounded = Math.max(1, Math.min(totalPages, nextPage));
    setCurrentPage(bounded);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main
      id="latest-jobs"
      className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <p className="font-body text-xs text-slate-600 tabular-nums">
          {filteredJobs.length > 0 ? (
            <>
              Showing <strong className="text-slate-900">{startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredJobs.length)}</strong> of{' '}
              <strong className="text-slate-900">{filteredJobs.length}</strong> job{filteredJobs.length === 1 ? '' : 's'}
            </>
          ) : (
            <>Showing <strong className="text-slate-900">0</strong> jobs</>
          )}
          {selectedState !== 'all' ? ` in ${activeStateLabel}` : ''}
          {selectedQualification !== 'all' ? ` · ${getQualificationOptionLabel(selectedQualification)}` : ''}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {onQualificationSelect && (
            <div className="inline-flex items-center gap-1.5">
              <label htmlFor="jobs-qual" className="font-label text-[11px] font-semibold text-slate-600">
                Qualification
              </label>
              <select
                id="jobs-qual"
                value={selectedQualification}
                onChange={(e) => onQualificationSelect(e.target.value)}
                className="h-8 px-2 rounded-lg bg-white border border-slate-200/90 font-label text-xs font-semibold text-slate-800 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
              >
                <option value="all">All Qualifications</option>
                {QUALIFICATION_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedQualification !== 'all' && onQualificationSelect && (
            <button
              type="button"
              onClick={() => onQualificationSelect('all')}
              className="h-8 px-2.5 rounded-lg bg-blue-50 border border-blue-200 font-label text-xs font-semibold text-light-primary cursor-pointer"
            >
              × Clear
            </button>
          )}

          <div className="inline-flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <label htmlFor="jobs-sort" className="font-label text-[11px] font-semibold text-slate-600">
              Sort
            </label>
            <select
              id="jobs-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-8 px-2 rounded-lg bg-white border border-slate-200/90 font-label text-xs font-semibold text-slate-800 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="closing">Closing Soon</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {filteredJobs.length > 0 ? (
        <>
          <section
            aria-label="Job Listings"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-3.5 items-stretch"
          >
            {paginatedJobs.map((job, index) => {
              const isSaved = savedJobIds.includes(job.id);
              const postedLabel = formatJobPostedTime(job);
              return (
                <article
                  key={`${activeSector}-${job.id}`}
                  style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
                  className="card-motion group relative overflow-hidden h-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] hover:bg-[#f8faff] hover:border-light-primary/55 hover:shadow-[0_10px_24px_-12px_rgba(0,74,198,0.22),0_2px_6px_rgba(15,23,42,0.05)] transition-[background-color,border-color,box-shadow] duration-200 p-3 sm:p-3.5 flex flex-col justify-between gap-2 before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-gradient-to-r before:from-[#003da5] before:via-[#2563eb] before:to-[#38bdf8] before:opacity-0 group-hover:before:opacity-100 before:transition-opacity before:duration-200"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-label text-[10.5px] font-bold text-light-primary uppercase tracking-wider truncate">
                          {job.organization}
                        </span>
                        <StatusBadge variant={job.badgeVariant} compact>
                          {job.badge}
                        </StatusBadge>
                      </div>
                      {onToggleSaveJob && (
                        <button
                          type="button"
                          onClick={() => onToggleSaveJob(job.id)}
                          aria-label={isSaved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
                          title={isSaved ? 'Saved' : 'Save job'}
                          className={`shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-md border transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-blue-50 border-light-primary/45 text-light-primary'
                              : 'bg-white border-slate-200 text-slate-400 hover:border-light-primary/45 hover:text-light-primary'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                            strokeWidth={2.2}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>

                    <h2 className="font-title text-[14.5px] sm:text-[15px] leading-[19px] sm:leading-[20px] font-bold text-light-on-surface line-clamp-2">
                      <button
                        type="button"
                        onClick={() => onViewDetails(job)}
                        className="text-left group-hover:text-light-primary transition-colors duration-150 cursor-pointer"
                      >
                        {job.title}
                      </button>
                    </h2>

                    <dl className="flex flex-col gap-1 px-2.5 py-1.5 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/50 group-hover:bg-[#eef3ff]/90 group-hover:border-light-primary/20 transition-colors duration-200">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2.5 gap-y-0.5">
                        <div className="inline-flex items-baseline gap-1">
                          <dt className="font-body text-[10.5px] text-light-on-surface-variant">
                            Posts:
                          </dt>
                          <dd className="font-label text-[11.5px] font-semibold text-light-on-surface tabular-nums">
                            {job.vacancies}
                          </dd>
                        </div>
                        <div className="inline-flex items-baseline gap-1">
                          <dt className="font-body text-[10.5px] text-light-on-surface-variant">
                            Last Date:
                          </dt>
                          <dd
                            className={`font-label text-[11.5px] font-semibold tabular-nums ${
                              job.lastDateError ? 'text-light-error' : 'text-light-on-surface'
                            }`}
                          >
                            {job.lastDate}
                          </dd>
                        </div>
                      </div>
                      <div className="pt-1 border-t border-light-outline-variant/45 flex items-baseline gap-1 min-w-0">
                        <dt className="font-body text-[10.5px] text-light-on-surface-variant shrink-0">
                          Qual:
                        </dt>
                        <dd className="font-body text-[11.5px] leading-[15px] text-light-on-surface line-clamp-1">
                          {job.qualification}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <footer className="flex items-center justify-between gap-2 pt-0.5">
                    {postedLabel ? (
                      <span
                        title="Job posted time (system local time)"
                        className="inline-flex items-center gap-1 font-body text-[10.5px] leading-none text-slate-500 tabular-nums min-w-0 truncate"
                      >
                        <Clock className="w-3 h-3 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="truncate">Posted {postedLabel}</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => onViewDetails(job)}
                      className="btn-shine shrink-0 inline-flex items-center justify-center gap-1.5 h-8 sm:h-8.5 px-3 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-light-on-primary font-label text-xs font-semibold shadow-[0_2px_6px_rgba(0,74,198,0.22)] hover:shadow-[0_6px_14px_rgba(37,99,235,0.3)] transition-shadow duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </footer>
                </article>
              );
            })}
          </section>

          {totalPages > 1 && (
            <nav
              aria-label="Job listings pagination"
              className="flex items-center justify-center gap-2 pt-2"
            >
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 h-8.5 px-3 rounded-lg bg-white border border-slate-200 font-label text-xs font-semibold text-slate-700 hover:border-light-primary/50 hover:text-light-primary disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="px-3 py-1 rounded-lg bg-slate-100 font-label text-xs font-semibold text-slate-700 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 h-8.5 px-3 rounded-lg bg-white border border-slate-200 font-label text-xs font-semibold text-slate-700 hover:border-light-primary/50 hover:text-light-primary disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-[0_1px_3px_rgba(15,23,42,0.05)] p-10 text-center flex flex-col items-center gap-2.5">
          <p className="font-title text-[15px] font-semibold text-light-on-surface">
            {selectedState !== 'all'
              ? `No active jobs found for ${activeStateLabel}`
              : 'No matching job notifications'}
          </p>
          <p className="font-body text-xs text-light-on-surface-variant">
            {selectedState !== 'all'
              ? 'Select All States or pick another state from the dropdown above.'
              : 'Clear the search box or select All in the filter bar to view every active job card.'}
          </p>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 inline-flex items-center h-9 px-4 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors cursor-pointer"
            >
              {selectedState !== 'all' ? 'Show All States' : 'Show All Jobs'}
            </button>
          )}
        </div>
      )}
    </main>
  );
}
