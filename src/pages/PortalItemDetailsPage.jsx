import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import AboutAuthor from '../components/AboutAuthor.jsx';
import SocialLinks from '../components/SocialLinks.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const SAFETY_RULES_BY_SECTION = {
  'Admit Card': [
    'Download your hall ticket only from the official recruitment website linked below.',
    'Verify your name, photograph, roll number, exam date, reporting time, and exam centre immediately after downloading.',
    'Carry a printed copy of the admit card along with a valid original government photo ID (Aadhaar, PAN, Voter ID, Passport, or Driving Licence).',
    'Never share your registration password or OTP with unknown callers or unofficial portals.',
  ],
  Results: [
    'Check your scorecard, roll number, and cut-off marks only on the official commission portal.',
    'Download and save a PDF copy of the result sheet for future document verification stages.',
    'Confirm official tie-breaking rules, category-wise cut-offs, and next-stage dates directly in the result notice.',
    'Ignore unofficial messages claiming guaranteed selection or paid merit list changes.',
  ],
  'Answer Key': [
    'Match your exact question paper set code and shift timing against the official provisional answer key.',
    'Submit objections only through the official portal before the objection window closes, with valid textbook or official proof.',
    'Save a copy of your response sheet and objection payment receipt if a fee applies.',
    'Wait for the final revised answer key before assuming confirmed selection scores.',
  ],
  Syllabus: [
    'Always refer to the latest official notification PDF to confirm subject weightage, exam pattern, and negative marking.',
    'Cross-check whether the syllabus applies to Prelims, Mains, CBT-1, CBT-2, or Skill Test before planning study schedules.',
    'Download only official commission-issued PDFs from genuine government domains (.gov.in / .nic.in).',
    'Note any language medium or calculator/aid restrictions mentioned in the exam scheme.',
  ],
};

function isSafeExternalUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function PortalItemDetailsPage({
  sectionName,
  item,
  relatedItems = [],
  onBack,
  onNavigateHome,
  onOpenItem,
  isSaved = false,
  onToggleSave,
}) {
  useEffect(() => {
    if (!item?.title) return undefined;
    const prev = document.title;
    document.title = `${item.title} — ${sectionName} | AlphaBetaCareers.com`;
    return () => {
      document.title = prev;
    };
  }, [item?.title, sectionName]);

  if (!item) return null;

  const safeOfficialUrl = isSafeExternalUrl(item.officialUrl) ? item.officialUrl : '#';
  const rules = SAFETY_RULES_BY_SECTION[sectionName] || SAFETY_RULES_BY_SECTION['Admit Card'];
  const ctaLabel =
    sectionName === 'Admit Card'
      ? 'Download on Official Site'
      : sectionName === 'Results'
      ? 'Check Result on Official Site'
      : sectionName === 'Answer Key'
      ? 'Download Key on Official Site'
      : 'Download Syllabus on Official Site';

  const others = relatedItems.filter((other) => other.id !== item.id).slice(0, 4);

  return (
    <main className="flex-1 w-full max-w-[1200px] mx-auto px-3 sm:px-5 lg:px-6 py-5 sm:py-6 flex flex-col gap-5">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-label text-slate-600 min-w-0">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-light-primary transition-colors cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onBack}
            className="hover:text-light-primary transition-colors cursor-pointer"
          >
            {sectionName}
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-[340px]">
            {item.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-light-primary/45 hover:text-light-primary font-label text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to {sectionName}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Main Column */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* Header Card */}
          <article className="card-motion rounded-2xl bg-white border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.06)] overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-[#003da5] via-[#2563eb] to-[#0f766e]" />
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-label text-[11px] font-bold uppercase tracking-wider text-light-primary">
                    {item.organization}
                  </span>
                  <StatusBadge variant={item.badgeVariant}>{item.badge}</StatusBadge>
                </div>
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={onToggleSave}
                    aria-label={isSaved ? 'Remove from saved' : 'Save this update'}
                    className={`shrink-0 inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-blue-50 border-light-primary/45 text-light-primary'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-light-primary/45 hover:text-light-primary'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                )}
              </div>

              <h1 className="font-headline text-[21px] sm:text-[25px] leading-[28px] sm:leading-[33px] font-extrabold text-slate-900">
                {item.title}
              </h1>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-light-surface-container-low/75 border border-light-outline-variant/60 p-4">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-[11px] text-light-on-surface-variant uppercase tracking-wide">
                    {item.field1Label}
                  </dt>
                  <dd className={`font-title text-sm font-bold text-slate-900 ${item.field1Tabular ? 'tabular-nums' : ''}`}>
                    {item.field1Value}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-body text-[11px] text-light-on-surface-variant uppercase tracking-wide">
                    {item.field2Label}
                  </dt>
                  <dd className={`font-title text-sm font-bold ${item.field2Class || 'text-slate-900'}`}>
                    {item.field2Value}
                  </dd>
                </div>
                <div className="sm:col-span-2 pt-2.5 border-t border-light-outline-variant/55 flex flex-col gap-0.5">
                  <dt className="font-body text-[11px] text-light-on-surface-variant uppercase tracking-wide">
                    {item.field3Label}
                  </dt>
                  <dd className="font-body text-[13.5px] leading-[20px] text-slate-800">
                    {item.field3Value}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {safeOfficialUrl !== '#' ? (
                  <a
                    href={safeOfficialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-shine inline-flex items-center justify-center gap-2 h-10.5 px-5 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-xs sm:text-[13px] font-semibold shadow-[0_4px_12px_rgba(0,74,198,0.28)] hover:shadow-[0_8px_20px_rgba(37,99,235,0.34)] transition-shadow"
                  >
                    <span>{ctaLabel}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-slate-100 text-slate-600 font-label text-xs font-semibold">
                    Official link pending verification
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-label text-[11.5px] font-semibold text-emerald-700">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Direct Official Portal Link
                </span>
              </div>
            </div>
          </article>

          {/* Important Instructions & Safety Rules */}
          <section
            id="safety-instructions"
            className="card-motion rounded-xl bg-amber-50/55 border border-amber-200/90 p-5 sm:p-6 flex flex-col gap-3.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-800 shrink-0">
                <ShieldAlert className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              <h2 className="font-title text-[16px] font-bold text-slate-900">
                Important Instructions &amp; Safety Rules
              </h2>
            </div>
            <ul className="flex flex-col gap-2.5">
              {rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 font-body text-[13px] leading-[20px] text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="flex flex-col gap-5">
          <div className="rounded-xl bg-white border border-slate-200/90 shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 sm:p-5 flex flex-col gap-3">
            <h2 className="font-title text-[15px] font-bold text-slate-900">
              Stay Updated
            </h2>
            <p className="font-body text-xs text-slate-600 leading-relaxed">
              Share this official {sectionName.toLowerCase()} update with fellow candidates or follow our channels for instant alerts.
            </p>
            <SocialLinks variant="card" shareTitle={`${item.title} (${sectionName})`} />
          </div>

          {others.length > 0 && (
            <div className="rounded-xl bg-white border border-slate-200/90 shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-4 sm:p-5 flex flex-col gap-3">
              <h2 className="font-title text-[15px] font-bold text-slate-900">
                More {sectionName} Updates
              </h2>
              <ul className="divide-y divide-slate-200/70">
                {others.map((other) => (
                  <li key={other.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onOpenItem?.(other)}
                      className="w-full text-left group flex flex-col gap-0.5 cursor-pointer"
                    >
                      <span className="font-title text-[13px] font-semibold text-slate-900 group-hover:text-light-primary transition-colors">
                        {other.title}
                      </span>
                      <span className="font-body text-[11px] text-slate-500">
                        {other.organization} · {other.field1Value}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <AboutAuthor embedded />
    </main>
  );
}
