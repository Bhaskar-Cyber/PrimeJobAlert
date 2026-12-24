import React from 'react';
import { ShieldCheck } from 'lucide-react';
import './DomainSafetyNotice.css';

export default function DomainSafetyNotice() {
  return (
    <div className="abc-safety-strip" role="note">
      <ShieldCheck size={18} color="#15803d" style={{ flexShrink: 0 }} aria-hidden="true" />
      <span>
        <strong>Safety Notice:</strong> Always check <strong>AlphaBetaCareers.com</strong> in your address bar. We are an independent job information portal and not affiliated with any government body — always verify details on official <strong>.gov.in</strong> / <strong>.nic.in</strong> websites before applying.
      </span>
    </div>
  );
}
