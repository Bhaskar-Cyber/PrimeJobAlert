import React from 'react';
import { ShieldCheck } from 'lucide-react';
import './DomainSafetyNotice.css';

export default function DomainSafetyNotice() {
  return (
    <section className="abc-safety-card" role="note" aria-label="Official Safety Notice">
      <div className="abc-safety-head">
        <ShieldCheck size={17} strokeWidth={2.3} aria-hidden="true" />
        <span>Safety &amp; Verification Notice</span>
      </div>
      <div className="abc-safety-body">
        <p>
          Always verify <strong>PrimeJobAlert</strong> in your browser address bar. We are an{' '}
          <strong>independent career information portal</strong> and are{' '}
          <strong>not affiliated with any government ministry, board, or commission</strong>.
          Before submitting personal details or fees, always verify final eligibility, dates, and
          vacancies on official <strong>.gov.in</strong> / <strong>.nic.in</strong> recruitment
          websites.
        </p>
      </div>
    </section>
  );
}
