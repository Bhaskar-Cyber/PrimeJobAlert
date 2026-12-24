import React from 'react';
import { Building2, CheckCircle2, Globe, Lock, ShieldCheck } from 'lucide-react';
import './DomainSafetyNotice.css';

export default function DomainSafetyNotice() {
  return (
    <section className="abc-safety-card" role="note" aria-label="Safety and Verification Notice">
      <div className="abc-safety-head">
        <div className="abc-safety-head-left">
          <ShieldCheck size={17} strokeWidth={2.2} aria-hidden="true" />
          <span>Safety &amp; Verification Notice</span>
        </div>
        <span className="abc-safety-tag">
          <CheckCircle2 size={12} strokeWidth={2.4} aria-hidden="true" />
          Independent Portal
        </span>
      </div>

      <div className="abc-safety-body">
        <p className="abc-safety-text">
          Always verify <strong>PrimeJobAlert</strong> in your browser address bar. We are an
          independent career information portal and are not affiliated with any government ministry,
          board, or commission. Before submitting personal details or fees, always verify final
          eligibility, dates, and vacancies on official{' '}
          <code className="abc-safety-domain">.gov.in</code> /{' '}
          <code className="abc-safety-domain">.nic.in</code> recruitment websites.
        </p>

        <div className="abc-safety-points">
          <span className="abc-safety-point">
            <Lock size={14} aria-hidden="true" />
            <span>Check the address bar before proceeding</span>
          </span>
          <span className="abc-safety-point">
            <Building2 size={14} aria-hidden="true" />
            <span>Not affiliated with any government body</span>
          </span>
          <span className="abc-safety-point">
            <Globe size={14} aria-hidden="true" />
            <span>Confirm final notices on official portals</span>
          </span>
        </div>
      </div>
    </section>
  );
}
