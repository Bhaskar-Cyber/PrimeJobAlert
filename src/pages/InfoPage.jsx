import React from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  Lock,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { submitContactMessage } from '../api/client.js';
import { CONTACT_EMAIL } from '../config/siteConfig.js';

const LAST_UPDATED_LABEL = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}).format(new Date());

const INFO_CONTENT = {
  disclaimer: {
    id: 'disclaimer-page',
    title: 'Disclaimer',
    subtitle:
      'Important notice regarding official government recruitment links, independent publishing, and verification rules.',
    Icon: AlertTriangle,
    accentClass: 'from-[#943700] via-[#d97706] to-[#f59e0b]',
    sections: [
      {
        heading: 'Independent Career Information Portal',
        Icon: ShieldCheck,
        body: [
          'AlphaBetaCareers.com is an independent informational portal published by Bhaskar Vadai to help students and job seekers discover Central and State government job notifications, admit cards, results, answer keys, and official syllabus PDFs in one ad-free place.',
          'AlphaBetaCareers.com is NOT affiliated with, endorsed by, or connected to any government agency, ministry, recruitment board, or examination commission (including SSC, UPSC, RRB, IBPS, SBI, State PSCs, or Defence boards).',
        ],
      },
      {
        heading: 'Always Verify Official Recruitment Notices',
        Icon: CheckCircle2,
        body: [
          'Every listing on this portal links directly to the respective official recruitment website or government PDF notice. Before submitting any application form, paying fees, or relying on exam dates, eligibility rules, age limits, or reservation criteria, candidates must carefully read and verify the original official notification.',
          'Dates, vacancy counts, and examination schedules may be revised or cancelled by the conducting authority without prior notice.',
        ],
      },
      {
        heading: 'External Links & Fraud Prevention',
        Icon: ExternalLink,
        body: [
          'We never ask candidates for application fees, OTPs, banking credentials, or identity documents on AlphaBetaCareers.com. Always confirm that the browser address bar shows the genuine official government domain (typically ending in .gov.in or .nic.in) before logging in or making a payment.',
          'External websites linked from this portal are governed by their own policies, security practices, and terms of service.',
        ],
      },
    ],
  },
  privacy: {
    id: 'privacy-page',
    title: 'Privacy Policy',
    subtitle:
      'How AlphaBetaCareers.com handles account information, saved bookmarks, preferences, and browser storage.',
    Icon: Lock,
    accentClass: 'from-[#0b2a66] via-[#1d4ed8] to-[#0f766e]',
    sections: [
      {
        heading: 'Information You Choose to Save',
        Icon: Database,
        body: [
          'You can browse all government job notifications, admit cards, results, answer keys, and syllabus PDFs without creating an account.',
          'If you register for a Candidate Dashboard account, we store only basic account fields needed to personalize your experience: your name, email address, optional mobile number, preferred exam category, saved bookmarks, and alert category toggles.',
        ],
      },
      {
        heading: 'Development & Local Storage Notice',
        Icon: ShieldCheck,
        body: [
          'While the portal is running in development mode without a connected remote database, account profiles, saved items, state filters, and alert preferences are stored locally in your own browser storage (localStorage / sessionStorage) and never leave your device.',
          'When connected to the Flask and MySQL backend, passwords are stored exclusively as salted one-way cryptographic hashes on the server, database credentials never appear in frontend code, and API access uses explicit origin allowlists.',
        ],
      },
      {
        heading: 'No Ads, No Data Selling',
        Icon: CheckCircle2,
        body: [
          'AlphaBetaCareers.com is strictly ad-free. We do not sell, rent, or trade user data to third-party advertisers, coaching centers, or marketing brokers.',
          'You can clear your saved items, sign out, or remove locally stored preferences from your browser at any time.',
        ],
      },
    ],
  },
  about: {
    id: 'about-page',
    title: 'About AlphaBetaCareers',
    subtitle:
      'An independent, ad-free Indian government career portal for jobs, admit cards, results, answer keys, and syllabus PDFs.',
    Icon: Info,
    accentClass: 'from-[#0b2a66] via-[#004ac6] to-[#0d9488]',
    sections: [
      {
        heading: 'Our Mission',
        Icon: ShieldCheck,
        body: [
          'AlphaBetaCareers.com helps aspirants across India quickly track official Central and State government recruitment notifications without pop-up ads, clickbait banners, or broken redirects.',
          'All job matching and recommendations run deterministically using transparent qualification, category, and state rules—never requiring proprietary external AI APIs.',
        ],
      },
      {
        heading: 'Independent Publisher',
        Icon: CheckCircle2,
        body: [
          'Published independently by Bhaskar Vadai. Every notification links directly back to the respective official government recruitment portal or PDF notice for final verification.',
        ],
      },
    ],
  },
  contact: {
    id: 'contact-page',
    title: 'Contact Us',
    subtitle:
      'Reach out for broken official links, outdated notification dates, privacy requests, or general feedback.',
    Icon: Mail,
    accentClass: 'from-[#0f766e] via-[#0d9488] to-[#0284c7]',
    sections: [
      {
        heading: 'Editorial & Corrections',
        Icon: CheckCircle2,
        body: [
          'If you spot an expired application date, typo, or broken official link, please send the notification title and official recruitment URL to our public contact address below.',
          'Please do NOT send passwords, OTPs, Aadhaar numbers, PAN details, or banking credentials by email.',
        ],
      },
    ],
  },
  terms: {
    id: 'terms-page',
    title: 'Terms of Use',
    subtitle:
      'Clear usage rules for browsing recruitment notices, saving bookmarks, and managing a candidate account on AlphaBetaCareers.com.',
    Icon: FileText,
    accentClass: 'from-[#1e293b] via-[#334155] to-[#0f766e]',
    sections: [
      {
        heading: 'Informational Use Only',
        Icon: ShieldCheck,
        body: [
          'Listings published on AlphaBetaCareers.com are provided strictly for informational convenience. Candidates must always verify final eligibility, fee waivers, syllabus changes, and dates directly on the official conducting authority website.',
        ],
      },
      {
        heading: 'Account Responsibility',
        Icon: Lock,
        body: [
          'Keep your account password private. Do not attempt unauthorized access to backend services, administrative consoles, or other candidate profiles.',
        ],
      },
    ],
  },
  'not-found': {
    id: 'not-found-page',
    title: 'Page Not Found',
    subtitle:
      'The requested portal route could not be found. Return to Home or jump to Disclaimer, Privacy Policy, or Contact details.',
    Icon: HelpCircle,
    accentClass: 'from-[#64748b] via-[#475569] to-[#0f172a]',
    sections: [
      {
        heading: 'Try a Valid Portal Section',
        Icon: ExternalLink,
        body: [
          'Use the navigation bar above to browse Latest Jobs, Admit Cards, Results, Answer Keys, or Syllabus PDFs.',
        ],
      },
    ],
  },
};

const INFO_TABS = [
  { key: 'disclaimer', label: 'Disclaimer' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'about', label: 'About' },
  { key: 'terms', label: 'Terms' },
  { key: 'contact', label: 'Contact' },
];

export default function InfoPage({ pageKey = 'disclaimer', onBackHome, onSwitchPage }) {
  const safeKey = Object.prototype.hasOwnProperty.call(INFO_CONTENT, pageKey)
    ? pageKey
    : 'disclaimer';
  const isPrivacy = safeKey === 'privacy';
  const isContact = safeKey === 'contact';
  const content = INFO_CONTENT[safeKey];
  const HeaderIcon = content.Icon;

  const [contactName, setContactName] = React.useState('');
  const [contactEmail, setContactEmail] = React.useState('');
  const [contactSubject, setContactSubject] = React.useState('');
  const [contactMessage, setContactMessage] = React.useState('');
  const [contactSubmitting, setContactSubmitting] = React.useState(false);
  const [contactFeedback, setContactFeedback] = React.useState(null);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactFeedback(null);
    setContactSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage,
      });
      if (!res.ok) {
        setContactFeedback({ type: 'error', text: res.message || 'Could not send message.' });
        return;
      }
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
      setContactFeedback({ type: 'success', text: res.message });
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <main
      id={content.id}
      className="flex-1 w-full max-w-[1040px] mx-auto px-3 sm:px-5 lg:px-6 py-5 sm:py-7 flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-light-primary/50 hover:text-light-primary font-label text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-white border border-slate-200 p-1">
          {INFO_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSwitchPage?.(tab.key)}
              className={`px-3 py-1.5 rounded-md font-label text-xs font-semibold transition-colors cursor-pointer ${
                safeKey === tab.key
                  ? 'bg-[#0b2a66] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <section className="hero-portal-strip rounded-2xl border border-slate-200/90 p-5 sm:p-7 overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            aria-hidden="true"
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${content.accentClass} text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.4)]`}
          >
            <HeaderIcon className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[22px] sm:text-[26px] leading-[30px] sm:leading-[34px] font-extrabold text-slate-900 tracking-tight">
              {content.title}
            </h1>
            <p className="font-body text-xs sm:text-[13.5px] text-slate-600 leading-relaxed">
              {content.subtitle}
            </p>
            <span className="font-label text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
              Last reviewed: {LAST_UPDATED_LABEL} · AlphaBetaCareers.com
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4">
        {content.sections.map((section) => {
          const SectionIcon = section.Icon;
          return (
            <article
              key={section.heading}
              className="card-motion rounded-xl bg-white border border-slate-200/90 shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-5 sm:p-6 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-light-primary border border-blue-100 shrink-0"
                >
                  <SectionIcon className="w-4 h-4" />
                </span>
                <h2 className="font-title text-[16px] leading-[22px] font-bold text-slate-900">
                  {section.heading}
                </h2>
              </div>
              <div className="flex flex-col gap-2.5">
                {section.body.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="font-body text-[13.5px] leading-[22px] text-slate-700"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {isContact && (
        <section
          aria-label="Send a Message"
          className="card-motion rounded-xl bg-white border border-slate-200/90 shadow-[0_2px_6px_rgba(15,23,42,0.05)] p-5 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 shrink-0"
            >
              <Send className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-title text-[16px] leading-[22px] font-bold text-slate-900">
                Send a Message
              </h2>
              <p className="font-body text-xs text-slate-500">
                Report a broken link, outdated date, or general portal question.
              </p>
            </div>
          </div>

          {contactFeedback && (
            <div
              role={contactFeedback.type === 'error' ? 'alert' : 'status'}
              className={`rounded-lg px-3.5 py-2.5 text-xs font-medium border ${
                contactFeedback.type === 'error'
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {contactFeedback.text}
            </div>
          )}

          <form onSubmit={handleContactSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-name" className="font-label text-xs font-semibold text-slate-700">
                Your Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                maxLength={120}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Full name"
                className="h-9.5 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="contact-email" className="font-label text-xs font-semibold text-slate-700">
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                maxLength={190}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-9.5 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="contact-subject" className="font-label text-xs font-semibold text-slate-700">
                Subject *
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={160}
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                placeholder="e.g. Broken link on SSC CGL notification"
                className="h-9.5 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="contact-message" className="font-label text-xs font-semibold text-slate-700">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                maxLength={2000}
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Include the notification title and official URL if reporting a correction."
                className="p-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 resize-y"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={contactSubmitting}
                className="btn-shine inline-flex items-center gap-1.5 h-9.5 px-5 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-xs font-semibold shadow-[0_2px_6px_rgba(0,74,198,0.2)] disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {CONTACT_EMAIL && (
        <section
          aria-label="Contact Us"
          className="card-motion rounded-xl bg-gradient-to-r from-[#eff6ff] via-white to-[#f0fdf9] border border-blue-200/80 shadow-[0_2px_6px_rgba(15,23,42,0.04)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-primary text-white shrink-0"
            >
              <Mail className="w-4.5 h-4.5" />
            </span>
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-[15px] font-bold text-slate-900">
                Contact &amp; Corrections
              </h2>
              <p className="font-body text-xs sm:text-[13px] text-slate-600">
                {isPrivacy
                  ? 'Have a privacy question or want your account details removed? Email us anytime.'
                  : 'Spot a broken link or outdated recruitment notice? Let us know so we can fix it quickly.'}
              </p>
            </div>
          </div>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="self-start sm:self-center inline-flex items-center gap-2 h-9.5 px-4 rounded-lg bg-white border border-blue-200 text-light-primary hover:bg-blue-50 font-label text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{CONTACT_EMAIL}</span>
          </a>
        </section>
      )}
    </main>
  );
}
