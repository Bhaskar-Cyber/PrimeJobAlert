import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  FileText,
  IdCard,
  KeyRound,
} from 'lucide-react';
import { FEATURED_ALERTS, formatJobPostedTime } from '../data/portalData.js';

const DIRECT_FALLBACK_TARGETS = {
  'feat-ssc-cgl': { jobId: 'job-ssc-cgl' },
  'feat-rrb-ntpc-jobs': { jobId: 'job-rrb-ntpc' },
  'feat-upsc-cse': { portalSection: 'Admit Card', portalItemId: 'admit-upsc-cse' },
  'feat-ibps-po': { portalSection: 'Results', portalItemId: 'res-ibps-po' },
  'feat-rrb-ntpc': { portalSection: 'Answer Key', portalItemId: 'key-rrb-ntpc' },
  'feat-gate-syllabus': { portalSection: 'Syllabus', portalItemId: 'syl-gate-2027' },
};

const THEME_MAP = {
  'Latest Jobs': {
    Icon: Briefcase,
    accentBar: 'bg-emerald-600',
    accentBorder: 'hover:border-emerald-300',
    cardHover: 'hover:bg-emerald-50/45 hover:shadow-[0_12px_24px_-14px_rgba(5,150,105,0.45)]',
    tagClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    iconWrap: 'bg-emerald-100/80 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white',
    titleHover: 'group-hover:text-emerald-800',
    arrowWrap: 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white',
  },
  'Admit Card': {
    Icon: IdCard,
    accentBar: 'bg-blue-600',
    accentBorder: 'hover:border-blue-300',
    cardHover: 'hover:bg-blue-50/45 hover:shadow-[0_12px_24px_-14px_rgba(37,99,235,0.45)]',
    tagClass: 'bg-blue-50 text-blue-800 border-blue-200/90',
    iconWrap: 'bg-blue-100/80 text-blue-700 group-hover:bg-blue-600 group-hover:text-white',
    titleHover: 'group-hover:text-blue-800',
    arrowWrap: 'bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white',
  },
  Results: {
    Icon: BadgeCheck,
    accentBar: 'bg-indigo-600',
    accentBorder: 'hover:border-indigo-300',
    cardHover: 'hover:bg-indigo-50/45 hover:shadow-[0_12px_24px_-14px_rgba(79,70,229,0.45)]',
    tagClass: 'bg-indigo-50 text-indigo-800 border-indigo-200/90',
    iconWrap: 'bg-indigo-100/80 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white',
    titleHover: 'group-hover:text-indigo-800',
    arrowWrap: 'bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white',
  },
  'Answer Key': {
    Icon: KeyRound,
    accentBar: 'bg-amber-500',
    accentBorder: 'hover:border-amber-300',
    cardHover: 'hover:bg-amber-50/50 hover:shadow-[0_12px_24px_-14px_rgba(217,119,6,0.42)]',
    tagClass: 'bg-amber-50 text-amber-900 border-amber-200/90',
    iconWrap: 'bg-amber-100/85 text-amber-700 group-hover:bg-amber-600 group-hover:text-white',
    titleHover: 'group-hover:text-amber-800',
    arrowWrap: 'bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white',
  },
  Syllabus: {
    Icon: FileText,
    accentBar: 'bg-teal-600',
    accentBorder: 'hover:border-teal-300',
    cardHover: 'hover:bg-teal-50/45 hover:shadow-[0_12px_24px_-14px_rgba(13,148,136,0.45)]',
    tagClass: 'bg-teal-50 text-teal-800 border-teal-200/90',
    iconWrap: 'bg-teal-100/80 text-teal-700 group-hover:bg-teal-600 group-hover:text-white',
    titleHover: 'group-hover:text-teal-800',
    arrowWrap: 'bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white',
  },
};

export function getFeaturedAlertTheme(target) {
  return THEME_MAP[target] || THEME_MAP['Admit Card'];
}

export function resolveAlertTarget(alert) {
  const fallback = DIRECT_FALLBACK_TARGETS[alert?.id] || {};
  const jobId = alert?.jobId || fallback.jobId || null;
  const portalItemId = alert?.portalItemId || fallback.portalItemId || null;
  const portalSection = alert?.portalSection || fallback.portalSection || alert?.target || 'Admit Card';
  return { jobId, portalItemId, portalSection };
}

export function getFeaturedAlertHref(alert) {
  const { jobId, portalItemId, portalSection } = resolveAlertTarget(alert);
  if (jobId) return `#job-details/${jobId}`;
  if (portalItemId) {
    return `#item-details/${String(portalSection).toLowerCase().replace(/\s+/g, '-')}/${portalItemId}`;
  }
  return `#${String(alert?.target || 'latest-jobs').toLowerCase().replace(/\s+/g, '-')}`;
}

function findMatchingItem(items, text) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const needle = String(text || '').trim().toLowerCase();
  if (!needle) return items[0];
  return (
    items.find((it) => {
      const title = String(it.title || '').toLowerCase();
      return title && (title.includes(needle) || needle.includes(title.slice(0, 18)));
    }) || null
  );
}

export function buildFeaturedAlerts({
  updatesData = [],
  jobsData = [],
  admitCardsData = [],
  resultsData = [],
  answerKeysData = [],
  syllabusData = [],
} = {}) {
  if (Array.isArray(updatesData) && updatesData.length > 0) {
    const sectionMap = {
      'Admit Card': admitCardsData,
      Results: resultsData,
      'Answer Key': answerKeysData,
      Syllabus: syllabusData,
    };
    return updatesData.slice(0, 6).map((u) => {
      const target = u.category || 'Latest Jobs';
      if (target === 'Latest Jobs') {
        const matchedJob = findMatchingItem(jobsData, u.text);
        const postedLabel = formatJobPostedTime(matchedJob);
        return {
          id: u.id,
          jobId: matchedJob?.id,
          label: 'Apply Online',
          title: u.text,
          meta: matchedJob
            ? `${matchedJob.vacancies}${postedLabel ? ` • Posted ${postedLabel}` : ''}`
            : 'Live Update',
          tabular: Boolean(matchedJob),
          target,
        };
      }
      const matchedItem = findMatchingItem(sectionMap[target], u.text);
      return {
        id: u.id,
        portalItemId: matchedItem?.id,
        portalSection: target,
        label: target === 'Results' ? 'Final Result' : target === 'Syllabus' ? 'Syllabus PDF' : target,
        title: u.text,
        meta: matchedItem ? `${matchedItem.field1Label}: ${matchedItem.field1Value}` : 'Live Update',
        tabular: Boolean(matchedItem),
        target,
      };
    });
  }

  if (Array.isArray(jobsData) && jobsData.length >= 2) {
    const topJob = jobsData[0];
    const secondJob = jobsData[1];
    const topAdmit = admitCardsData?.[0];
    const topResult = resultsData?.[0];
    const topKey = answerKeysData?.[0];
    const topSyl = syllabusData?.[0];
    return [
      topJob && {
        id: `feat-${topJob.id}`,
        jobId: topJob.id,
        label: 'Apply Online',
        title: topJob.title,
        meta: `${topJob.vacancies}${formatJobPostedTime(topJob) ? ` • ${formatJobPostedTime(topJob)}` : ''}`,
        tabular: true,
        target: 'Latest Jobs',
      },
      topAdmit && {
        id: `feat-${topAdmit.id}`,
        portalItemId: topAdmit.id,
        portalSection: 'Admit Card',
        label: 'Admit Card',
        title: topAdmit.title,
        meta: `${topAdmit.field1Label}: ${topAdmit.field1Value}`,
        tabular: true,
        target: 'Admit Card',
      },
      topResult && {
        id: `feat-${topResult.id}`,
        portalItemId: topResult.id,
        portalSection: 'Results',
        label: 'Final Result',
        title: topResult.title,
        meta: `${topResult.field1Label}: ${topResult.field1Value}`,
        tabular: false,
        target: 'Results',
      },
      topKey && {
        id: `feat-${topKey.id}`,
        portalItemId: topKey.id,
        portalSection: 'Answer Key',
        label: 'Answer Key',
        title: topKey.title,
        meta: `${topKey.field2Label}: ${topKey.field2Value}`,
        tabular: false,
        target: 'Answer Key',
      },
      secondJob && {
        id: `feat-${secondJob.id}`,
        jobId: secondJob.id,
        label: 'Apply Online',
        title: secondJob.title,
        meta: `${secondJob.vacancies}${formatJobPostedTime(secondJob) ? ` • ${formatJobPostedTime(secondJob)}` : ''}`,
        tabular: true,
        target: 'Latest Jobs',
      },
      topSyl && {
        id: `feat-${topSyl.id}`,
        portalItemId: topSyl.id,
        portalSection: 'Syllabus',
        label: 'Syllabus PDF',
        title: topSyl.title,
        meta: `${topSyl.field1Label}: ${topSyl.field1Value}`,
        tabular: false,
        target: 'Syllabus',
      },
    ].filter(Boolean);
  }

  return FEATURED_ALERTS;
}

export default function FeaturedAlertsPage({
  alerts = [],
  onBackHome,
  onOpenJob,
  onOpenPortalItem,
  onNavigate,
}) {
  return (
    <main
      id="featured-alerts"
      className="flex-1 w-full max-w-[1200px] mx-auto px-3 sm:px-5 lg:px-6 py-5 sm:py-7 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="w-1.5 h-7 rounded-full bg-gradient-to-b from-[#004ac6] via-[#0d9488] to-[#f59e0b]"
          />
          <div>
            <h1 className="font-headline text-[22px] sm:text-[26px] leading-tight font-extrabold tracking-tight text-slate-900">
              Featured Jobs &amp; Exam Alerts
            </h1>
            <p className="font-body text-xs sm:text-[13px] text-slate-600 mt-0.5">
              Select any card below to open its full official details and apply link.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-light-primary/45 hover:text-light-primary font-label text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </button>
      </div>

      <section
        aria-label="Featured Jobs and Alerts List"
        className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 items-stretch"
      >
        {alerts.map((alert) => {
          const theme = getFeaturedAlertTheme(alert.target);
          const AlertIcon = theme.Icon;
          const { jobId, portalItemId, portalSection } = resolveAlertTarget(alert);
          const alertHref = getFeaturedAlertHref(alert);

          return (
            <a
              key={alert.id}
              href={alertHref}
              onClick={(e) => {
                e.preventDefault();
                if (jobId && onOpenJob) {
                  onOpenJob(jobId);
                } else if (portalItemId && onOpenPortalItem) {
                  onOpenPortalItem(portalSection, portalItemId);
                } else if (onNavigate) {
                  onNavigate(alert.target, { filterId: 'all', clearSearch: true });
                }
              }}
              className={`group card-motion featured-alert-card h-full rounded-xl bg-white border border-slate-200/90 ${theme.accentBorder} ${theme.cardHover} shadow-[0_2px_6px_-1px_rgba(15,23,42,0.06)] pl-3.5 pr-2.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3`}
            >
              <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${theme.accentBar}`} />
              <div className="relative z-10 flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <span
                  aria-hidden="true"
                  className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg shrink-0 transition-colors duration-150 ${theme.iconWrap}`}
                >
                  <AlertIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </span>
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <h2
                    className={`font-title text-[14px] sm:text-[15px] leading-[18.5px] sm:leading-[20px] font-bold text-slate-900 transition-colors line-clamp-2 ${theme.titleHover}`}
                  >
                    {alert.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <span
                      className={`inline-flex items-center rounded border px-1.5 py-[2px] font-label text-[9px] sm:text-[9.5px] font-bold uppercase tracking-wider leading-none shrink-0 ${theme.tagClass}`}
                    >
                      {alert.label}
                    </span>
                    <p
                      className={`font-body text-[11.5px] sm:text-[12px] leading-[16px] text-slate-600 truncate ${
                        alert.tabular ? 'tabular-nums font-medium' : ''
                      }`}
                    >
                      {alert.meta}
                    </p>
                  </div>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`relative z-10 inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0 transition-colors duration-150 ${theme.arrowWrap}`}
              >
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
            </a>
          );
        })}
      </section>
    </main>
  );
}
