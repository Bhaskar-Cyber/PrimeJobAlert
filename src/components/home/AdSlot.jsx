import React, { useEffect, useRef } from 'react';
import './AdSlot.css';

const ADSENSE_CLIENT = (import.meta.env?.VITE_ADSENSE_CLIENT_ID || '').trim();

/**
 * Clean, CLS-safe reserved space for Google AdSense display units.
 * Shows a subtle placeholder until VITE_ADSENSE_CLIENT_ID and slotId are configured.
 */
export default function AdSlot({
  slotId = '',
  variant = 'leaderboard',
  sizeHint = 'Responsive · 728 × 90 / 970 × 90',
}) {
  const insRef = useRef(null);
  const isLive = Boolean(ADSENSE_CLIENT && slotId);

  useEffect(() => {
    if (!isLive || !insRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded or blocked.
    }
  }, [isLive]);

  const variantClass = variant === 'infeed' ? 'abc-ad-infeed' : 'abc-ad-leaderboard';

  return (
    <aside className="abc-ad-wrap" aria-label="Sponsored Space">
      {isLive ? (
        <div className={`abc-ad-live ${variantClass}`}>
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className={`abc-ad-box ${variantClass}`}>
          <span className="abc-ad-title">Google Ad Space Reserved</span>
          <span className="abc-ad-hint">{sizeHint}</span>
        </div>
      )}
    </aside>
  );
}
