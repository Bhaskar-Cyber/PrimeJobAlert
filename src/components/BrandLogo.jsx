import React from 'react';

const LOGO_SRC = '/apna-job-alert-logo.svg';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 select-none">
      {/* Crisp centered tricolor Apna Job Alert logo */}
      <span className={`pja-logo-img-wrap shrink-0 ${isSmall ? 'pja-icon-sm' : ''}`}>
        <img
          src={LOGO_SRC}
          alt="ApnaJobAlert Logo"
          className="pja-logo-img"
        />
      </span>

      {/* Wordmark: ApnaJobAlert keeping exact existing gold/white/sky colors */}
      <span className="pja-brand-stack">
        <span
          className={`pja-brand-wordmark ${
            isSmall ? 'is-sm' : compactMobile ? 'is-compact-mobile' : ''
          }`}
        >
          <span className="pja-brand-prime">Apna</span>
          <span className="pja-brand-job">Job</span>
          <span className="pja-brand-alert">Alert</span>
        </span>

        {!isSmall && (
          <span className="pja-brand-tagline">
            Govt Jobs · Admit Cards · Results
          </span>
        )}
      </span>
    </span>
  );
}
