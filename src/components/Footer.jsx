import React from 'react';
import { Mail, ShieldCheck } from 'lucide-react';
import { CONTACT_EMAIL } from '../config/siteConfig.js';
import BrandLogo from './BrandLogo.jsx';
import SocialLinks from './SocialLinks.jsx';

const TOP_CATEGORIES = [
  { id: 'ssc', label: 'SSC Jobs' },
  { id: 'banking', label: 'Banking Jobs' },
  { id: 'railways', label: 'Railway Jobs' },
  { id: 'upsc', label: 'UPSC Exams' },
  { id: 'defence', label: 'Defence Jobs' },
  { id: 'state-govt', label: 'State Govt Jobs' },
];

export default function Footer({
  items = [],
  onNavigate,
  onOpenDashboard,
  onOpenLogin,
  onOpenInfo,
  onShowNotice,
}) {
  const currentYear = new Date().getFullYear();

  const handleOpenInfo = (pageKey, fallbackTitle, fallbackMessage) => {
    if (onOpenInfo) {
      onOpenInfo(pageKey);
    } else if (onShowNotice) {
      onShowNotice(`${fallbackTitle}: ${fallbackMessage}`, 'success');
    }
  };

  return (
    <footer className="w-full bg-gradient-to-r from-[#0b1224] via-[#101d3b] to-[#0f172a] text-on-brand-slate border-t border-white/10 mt-auto">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-8 pb-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => onNavigate?.('Home', { filterId: 'all', clearSearch: true })}
            className="self-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
          >
            <BrandLogo size="sm" />
          </button>
          <p className="font-body text-xs text-light-inverse-on-surface/75 leading-relaxed">
            Your trusted career portal for verified government job notifications, admit cards, exam results, answer keys, and official syllabus PDFs across India.
          </p>
          <div className="inline-flex items-center gap-1.5 font-label text-[11px] font-semibold text-emerald-300/95">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Verified Official Recruitment Links
          </div>
          {CONTACT_EMAIL && (
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="self-start inline-flex items-center gap-1.5 font-label text-xs font-medium text-sky-300 hover:text-white transition-colors break-all"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{CONTACT_EMAIL}</span>
            </a>
          )}
          <div className="pt-1">
            <SocialLinks variant="compact" />
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-xs font-bold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <nav aria-label="Footer Navigation" className="flex flex-col gap-2">
            {items.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.(item.name, { filterId: 'all', clearSearch: true });
                }}
                className="self-start font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors"
              >
                {item.name}
              </a>
            ))}
          </nav>
        </div>

        {/* Top Categories Column */}
        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-xs font-bold uppercase tracking-wider text-white">
            Top Categories
          </h3>
          <ul className="flex flex-col gap-2">
            {TOP_CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate?.('Latest Jobs', { filterId: cat.id, clearSearch: true })
                  }
                  className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Account & Info Column */}
        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-xs font-bold uppercase tracking-wider text-white">
            Account &amp; Info
          </h3>
          <ul className="flex flex-col gap-2">
            <li>
              <button
                type="button"
                onClick={() => onOpenDashboard?.()}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Candidate Dashboard
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenLogin?.()}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Login / Register
              </button>
            </li>
            <li>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInfo(
                    'about',
                    'About',
                    'AlphaBetaCareers.com is an independent, ad-free Indian government career portal.'
                  );
                }}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                About Us
              </a>
            </li>
            <li>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInfo(
                    'contact',
                    'Contact',
                    'Reach us for link corrections, feedback, or privacy requests.'
                  );
                }}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Contact Us
              </a>
            </li>
            <li>
              <a
                href="#disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInfo(
                    'disclaimer',
                    'Disclaimer',
                    'AlphaBetaCareers.com is an independent portal. Always verify official notices before applying.'
                  );
                }}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Disclaimer
              </a>
            </li>
            <li>
              <a
                href="#privacy"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInfo(
                    'privacy',
                    'Privacy Policy',
                    'Account preferences and saved jobs stay private and are never sold to third parties.'
                  );
                }}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a
                href="#terms"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInfo(
                    'terms',
                    'Terms of Use',
                    'Always verify official recruitment notices before applying.'
                  );
                }}
                className="font-label text-xs font-medium text-light-inverse-on-surface/80 hover:text-white transition-colors cursor-pointer"
              >
                Terms of Use
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom All Rights Reserved & Disclaimer Strip */}
      <div className="w-full border-t border-white/10 bg-[#070d1b]/70">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 flex flex-col gap-2 text-center">
          <p className="font-body text-xs text-light-inverse-on-surface/85">
            &copy; {currentYear}{' '}
            <span className="font-semibold text-white">AlphaBetaCareers.com</span>. All Rights Reserved.
          </p>
          <p className="font-body text-[11px] text-light-inverse-on-surface/65 leading-relaxed max-w-4xl mx-auto">
            Disclaimer: AlphaBetaCareers.com is an independent career information portal and is not affiliated with any government agency, commission, or board. Candidates are strongly advised to verify all eligibility criteria, dates, and fees on the respective official recruitment website before submitting any application.
          </p>
        </div>
      </div>
    </footer>
  );
}
