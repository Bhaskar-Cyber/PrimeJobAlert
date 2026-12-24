import React from 'react';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 group/brand select-none">
      {/* New Shield/Alert PJA Emblem */}
      <span
        aria-hidden="true"
        className={`relative shrink-0 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#fbbf24] via-[#f59e0b] to-[#38bdf8] p-[2px] shadow-[0_4px_14px_rgba(245,158,11,0.34)] transition-transform duration-200 group-hover/brand:scale-[1.04] ${
          isSmall ? 'w-9 h-9' : 'w-11 h-11 sm:w-12 sm:h-12'
        }`}
      >
        <span className="w-full h-full rounded-[10px] bg-gradient-to-br from-[#0b2a66] via-[#1d4ed8] to-[#0f766e] flex items-center justify-center">
          <span
            className={`font-headline font-black tracking-[-0.04em] leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] ${
              isSmall ? 'text-[11px]' : 'text-[13px] sm:text-[15px]'
            }`}
          >
            PJA
          </span>
        </span>
        {/* Live Alert Red Dot */}
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-[#091529] shadow-sm" />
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
          <span className="font-headline font-black tracking-[-0.025em] text-[#fde047] drop-shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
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
          <span className="hidden sm:block mt-1 font-label text-[10.5px] font-semibold tracking-[0.09em] uppercase text-sky-200/90 leading-none">
            Govt Jobs · Admit Cards · Results
          </span>
        )}
      </span>
    </span>
  );
}
