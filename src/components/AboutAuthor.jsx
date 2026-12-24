import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { CONTACT_EMAIL } from '../config/siteConfig.js';
import './AboutAuthor.css';

const DEFAULT_REVIEW_DATE = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}).format(new Date());

function getInitials(name) {
  return String(name || 'AB')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function AboutAuthor({
  authorName = 'Bhaskar Vadai',
  role = 'Admin, Founder & Publisher · Prime Job Alert.com',
  bio = 'Dedicated to bringing accurate, verified, and timely government recruitment notifications, admit cards, answer keys, results, and syllabus PDFs from official Indian government portals. Every update is carefully reviewed before publishing so candidates stay safe and informed.',
  updatedOn = DEFAULT_REVIEW_DATE,
  photoSrc = '/assets/aistudio/photo_de7d8ef4.jpeg',
  embedded = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const card = (
    <div className="abc-author-card">
      <div className="abc-author-banner">
        <span className="abc-author-kicker">About the Admin</span>
        <span className="abc-author-verified">
          <CheckCircle2 size={13} strokeWidth={2.5} aria-hidden="true" />
          Verified Admin
        </span>
      </div>

      <div className="abc-author-body">
        <div className="abc-author-avatar-wrap">
          {!imgFailed && photoSrc ? (
            <img
              src={photoSrc}
              alt={`${authorName} — ${role}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="abc-author-avatar"
            />
          ) : (
            <div className="abc-author-monogram" aria-hidden="true">
              {getInitials(authorName)}
            </div>
          )}
          <span className="abc-author-tick" aria-hidden="true">
            <CheckCircle2 size={14} strokeWidth={2.5} />
          </span>
        </div>

        <div className="abc-author-info">
          <h2 className="abc-author-name">{authorName}</h2>
          <p className="abc-author-role">{role}</p>
          <p className="abc-author-bio">{bio}</p>

          <div className="abc-author-meta">
            <span className="abc-author-pill">
              <ShieldCheck size={14} color="#0f766e" aria-hidden="true" />
              Official Govt Sources Only
            </span>
            <span className="abc-author-pill" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <CalendarDays size={14} color="#0b2a66" aria-hidden="true" />
              Reviewed: {updatedOn}
            </span>
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}`} className="abc-author-pill abc-author-email">
                <Mail size={14} aria-hidden="true" />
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
