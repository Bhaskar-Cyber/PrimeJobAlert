import React from 'react';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 select-none">
      {/* Crisp static Shield + Bell + Checkmark Crest Logo (no motion) */}
      <span
        aria-hidden="true"
        className={`pja-icon-orbit shrink-0 ${isSmall ? 'pja-icon-sm' : ''}`}
      >
        <span className="pja-icon-orbit-inner">
          <svg viewBox="0 0 48 48" width={isSmall ? 22 : 28} height={isSmall ? 22 : 28} fill="none">
            <defs>
              <linearGradient id="pjaLogoShield" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1d4ed8" />
                <stop offset="55%" stopColor="#0b2a66" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="pjaLogoGold" x1="14" y1="12" x2="34" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            {/* Outer crisp shield */}
            <path
              d="M24 3 L41 9.5 V22.5 C41 33.4 33.6 41.2 24 45 C14.4 41.2 7 33.4 7 22.5 V9.5 L24 3 Z"
              fill="url(#pjaLogoShield)"
              stroke="#fbbf24"
              strokeWidth="2.2"
            />
            {/* Inner highlight sheen */}
            <path
              d="M24 6.5 L37.5 11.8 V22 C37.5 30.8 31.6 37.3 24 40.6"
              stroke="rgba(186,230,253,0.32)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Alert bell */}
            <path
              d="M24 12 C19.6 12 16.5 15.1 16.5 19.4 V24.8 L14 28 H34 L31.5 24.8 V19.4 C31.5 15.1 28.4 12 24 12 Z"
              fill="url(#pjaLogoGold)"
            />
            <circle cx="24" cy="31.5" r="2.6" fill="#fde047" />
            {/* Small bell checkmark */}
            <path
              d="M21 21 L23.2 23.2 L27.6 18.6"
              stroke="#0b2a66"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Live notification dot */}
            <circle cx="34.5" cy="13" r="4" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
          </svg>
        </span>
      </span>

      {/* Clean PrimeJobAlert wordmark (no spaces, no .com, static) */}
      <span className="flex flex-col justify-center min-w-0">
        <span
          className={`inline-flex items-baseline whitespace-nowrap leading-none font-headline font-black tracking-[-0.03em] ${
            isSmall
              ? 'text-[18px]'
              : compactMobile
              ? 'text-[19px] sm:text-[26px]'
              : 'text-[22px] sm:text-[27px]'
          }`}
        >
          <span className="text-[#fde047] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">Prime</span>
          <span className="text-white">Job</span>
          <span className="text-[#38bdf8]">Alert</span>
        </span>

        {!isSmall && (
          <span className="hidden sm:block mt-1 font-label text-[10.5px] font-normal tracking-[0.09em] uppercase text-amber-100/85 leading-none">
            Govt Jobs · Admit Cards · Results
          </span>
        )}
      </span>
    </span>
  );
}
