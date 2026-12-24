import React from 'react';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0 group/brand select-none">
      {/* Layered geometric AB monogram emblem */}
      <span
        aria-hidden="true"
        className={`relative shrink-0 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#f59e0b] p-[1.5px] shadow-[0_3px_14px_rgba(56,189,248,0.32)] transition-all duration-200 group-hover/brand:shadow-[0_4px_18px_rgba(56,189,248,0.48)] ${
          isSmall ? 'w-7.5 h-7.5' : 'w-8 h-8 sm:w-9 sm:h-9'
        }`}
      >
        <span className="w-full h-full rounded-[10px] bg-gradient-to-br from-[#0c1c3e] via-[#132b5e] to-[#0a1631] flex items-center justify-center">
          <span
            className={`font-headline font-black tracking-[-0.06em] leading-none bg-gradient-to-br from-white via-[#bae6fd] to-[#fde68a] bg-clip-text text-transparent ${
              isSmall ? 'text-[11px]' : 'text-[11.5px] sm:text-[13px]'
            }`}
          >
            AB
          </span>
        </span>
      </span>

      {/* Distinct stylized AlphaBetaCareers.com wordmark */}
      <span className="flex flex-col justify-center min-w-0">
        <span
          className={`relative inline-flex items-baseline whitespace-nowrap leading-none ${
            isSmall
              ? 'text-[15px]'
              : compactMobile
              ? 'text-[14.5px] sm:text-[19px]'
              : 'text-[17px] sm:text-[19px]'
          }`}
        >
          <span className="font-headline font-black tracking-[-0.04em] text-white">
            Alpha
          </span>
          <span className="font-headline font-black tracking-[-0.04em] bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#c084fc] bg-clip-text text-transparent">
            Beta
          </span>
          <span className="font-headline font-bold tracking-[-0.02em] text-[#f8fafc] ml-[1.5px]">
            Careers
          </span>
          <span className="font-mono font-bold text-[9.5px] sm:text-[10px] tracking-[0.02em] text-[#fde68a] bg-white/10 border border-amber-300/35 rounded px-1 py-[1px] ml-1 leading-tight hidden sm:inline-block">
            .com
          </span>
          <span className="font-mono font-bold text-[10px] text-[#fde68a] sm:hidden ml-[1px]">
            .com
          </span>
        </span>

        {/* Crisp permanent tri-tone brand signature line */}
        <span
          aria-hidden="true"
          className={`mt-[3px] h-[2px] rounded-full bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#f59e0b] transition-all duration-200 ${
            isSmall ? 'w-14 opacity-85' : 'w-16 sm:w-24 opacity-90 group-hover/brand:w-full'
          }`}
        />
      </span>
    </span>
  );
}
