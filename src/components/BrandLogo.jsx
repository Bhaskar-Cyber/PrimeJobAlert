import React from 'react';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 group/brand select-none">
      {/* Sleek Shield + Bell Alert Crest SVG */}
      <span
        aria-hidden="true"
        className={`relative shrink-0 inline-flex items-center justify-center rounded-xl shadow-[0_4px_16px_rgba(251,191,36,0.28)] transition-transform duration-200 group-hover/brand:scale-[1.05] ${
          isSmall ? 'w-9 h-9' : 'w-11 h-11 sm:w-12 sm:h-12'
        }`}
      >
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          <defs>
            <linearGradient id="pjaCrestBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="pjaCrestRing" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          {/* Shield outer shape */}
          <path
            d="M24 3 L41 9.5 V22.5 C41 33.5 33.6 41.2 24 45 C14.4 41.2 7 33.5 7 22.5 V9.5 L24 3 Z"
            fill="url(#pjaCrestBg)"
            stroke="url(#pjaCrestRing)"
            strokeWidth="2.6"
          />
          {/* Crisp Notification Bell */}
          <path
            d="M24 12 C19.5 12 16.5 15.2 16.5 19.5 V25 L14 28.2 H34 L31.5 25 V19.5 C31.5 15.2 28.5 12 24 12 Z"
            fill="#fde047"
          />
          <circle cx="24" cy="31.5" r="2.7" fill="#fde047" />
          {/* Live Alert Dot */}
          <circle cx="33.5" cy="13.5" r="3.8" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      </span>

      {/* Prominent Prime Job Alert.com Wordmark + Tagline */}
      <span className="flex flex-col justify-center min-w-0">
        <span
          className={`inline-flex items-baseline whitespace-nowrap leading-none ${
            isSmall
              ? 'text-[18px]'
              : compactMobile
              ? 'text-[18px] sm:text-[26px]'
              : 'text-[22px] sm:text-[27px]'
          }`}
        >
          <span className="font-headline font-black tracking-[-0.025em] text-[#fde047] drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
            Prime
          </span>
          <span className="font-headline font-black tracking-[-0.025em] text-white ml-1.5">
            Job Alert
          </span>
          <span className="font-mono font-extrabold text-[10.5px] sm:text-[12px] tracking-[0.02em] text-[#0b2a66] bg-[#fbbf24] rounded px-1.5 py-[2px] ml-1.5 leading-tight shadow-sm">
            .com
          </span>
        </span>

        {!isSmall && (
          <span className="hidden sm:block mt-1 font-label text-[10.5px] font-semibold tracking-[0.1em] uppercase text-amber-100/80 leading-none">
            Govt Jobs · Admit Cards · Results
          </span>
        )}
      </span>
    </span>
  );
}
