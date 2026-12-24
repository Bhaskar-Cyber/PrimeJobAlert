import React from 'react';
import { BellRing, ExternalLink } from 'lucide-react';
import { SOCIAL_PROFILE_URLS } from '../../config/siteConfig.js';
import './JoinChannelBar.css';

function isValidHttp(url) {
  try {
    const p = new URL(String(url || '').trim());
    return p.protocol === 'https:' || p.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function JoinChannelBar() {
  const hasWa = isValidHttp(SOCIAL_PROFILE_URLS.whatsapp);
  const hasTg = isValidHttp(SOCIAL_PROFILE_URLS.telegram);
  if (!hasWa && !hasTg) return null;

  return (
    <div className="abc-jc-bar" role="region" aria-label="Official Alert Channels">
      <span className="abc-jc-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
        <BellRing size={15} color="#15803d" aria-hidden="true" />
        Get instant AlphaBetaCareers job alerts on your phone
      </span>
      <div className="abc-jc-actions">
        {hasWa && (
          <a
            href={SOCIAL_PROFILE_URLS.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="abc-jc-btn abc-jc-wa"
          >
            <span>Join WhatsApp</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
        {hasTg && (
          <a
            href={SOCIAL_PROFILE_URLS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="abc-jc-btn abc-jc-tg"
          >
            <span>Join Telegram</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
