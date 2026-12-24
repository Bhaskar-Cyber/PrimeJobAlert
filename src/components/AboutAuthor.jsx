import React from 'react';
import { CalendarDays, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { CONTACT_EMAIL } from '../config/siteConfig.js';

const DEFAULT_REVIEW_DATE = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}).format(new Date());

export default function AboutAuthor({
  authorName = 'Bhaskar Vadai',
  role = 'Founder & Publisher · AlphaBetaCareers.com',
  bio = 'Dedicated to bringing accurate, verified, and timely government recruitment notifications, admit cards, answer keys, results, and syllabus PDFs from official Indian government portals. Every update is carefully reviewed before publishing so candidates stay safe and informed.',
  updatedOn = DEFAULT_REVIEW_DATE,
  photoSrc = '/assets/aistudio/photo_de7d8ef4.jpeg',
  embedded = false,
}) {
  const card = (
    <div className="card-motion author-showcase-card rounded-2xl border border-slate-200/90 p-5 sm:p-7">
      <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left">
        {/* Framed Author Portrait */}
        <div className="relative shrink-0">
          <div className="author-avatar-ring">
            <img
              src={photoSrc}
              alt={`${authorName} — ${role}`}
              loading="lazy"
              className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover object-top bg-white border-2 border-white block"
            />
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center w-6.5 h-6.5 rounded-full bg-emerald-600 text-white border-2 border-white shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
        </div>

        {/* Author Details */}
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#004ac6]">
              <span className="w-4 h-[2px] rounded-full bg-gradient-to-r from-[#004ac6] to-[#0d9488]" aria-hidden="true" />
              About the Author
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50/90 text-emerald-800 border border-emerald-200 font-label text-[10.5px] font-bold shadow-[0_1px_2px_rgba(16,185,129,0.12)]">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" aria-hidden="true" />
              Verified Publisher
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-[19px] sm:text-[22px] font-extrabold tracking-tight text-slate-900 leading-tight">
              {authorName}
            </h2>
            <p className="font-label text-xs sm:text-[12.5px] font-semibold bg-gradient-to-r from-[#0b2a66] via-[#004ac6] to-[#0f766e] bg-clip-text text-transparent">
              {role}
            </p>
          </div>

          <p className="font-body text-[12.5px] sm:text-[13.5px] text-slate-600 leading-relaxed max-w-3xl">
            {bio}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2.5 mt-0.5 border-t border-slate-200/80">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/85 border border-slate-200/90 font-label text-[11px] font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0f766e] shrink-0" aria-hidden="true" />
              Official Govt Sources Only
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/85 border border-slate-200/90 font-label text-[11px] font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] tabular-nums">
              <CalendarDays className="w-3.5 h-3.5 text-[#004ac6] shrink-0" aria-hidden="true" />
              Reviewed: {updatedOn}
            </span>
            {CONTACT_EMAIL && (
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/90 border border-blue-200/90 font-label text-[11px] font-bold text-[#004ac6] hover:bg-[#004ac6] hover:text-white hover:border-[#004ac6] transition-colors shadow-[0_1px_2px_rgba(0,74,198,0.1)]"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <section aria-label="About the Author and Publisher" className="w-full">
        {card}
      </section>
    );
  }

  return (
    <section
      aria-label="About the Author and Publisher"
      className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pb-6 sm:pb-8"
    >
      {card}
    </section>
  );
}
