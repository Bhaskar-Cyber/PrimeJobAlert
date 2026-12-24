import React from 'react';

export default function BrandLogo({ size = 'md', compactMobile = false }) {
  const isSmall = size === 'sm';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 group/brand select-none">
      {/* Bold layered PJA monogram emblem */}
      <span
        aria-hidden="true"
        className={`relative shrink-0 inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#f59e0b] p-[2px] shadow-[0_4px_16px_rgba(56,189,248,0.38)] transition-all duration-200 group-hover/brand:shadow-[0_6px_22px_rgba(56,189,248,0.55)] ${
          isSmall ? 'w-9 h-9' : 'w-10 h-10 sm:w-11 sm:h-11'
        }`}
      >
        <span className="w-full h-full rounded-[10px] bg-gradient-to-br from-[#0c1c3e] via-[#132b5e] to-[#0a1631] flex items-center justify-center">
          <span
            className={`font-headline font-black tracking-[-0.06em] leading-none bg-gradient-to-br from-white via-[#bae6fd] to-[#fde68a] bg-clip-text text-transparent ${
              isSmall ? 'text-[11px]' : 'text-[12.5px] sm:text-[14px]'
            }`}
          >
            PJA
          </span>
        </span>
      </span>

      {/* Prominent Big Prime Job Alert.com wordmark */}
      <span className="flex flex-col justify-center min-w-0">
        <span
          className={`relative inline-flex items-baseline whitespace-nowrap leading-none ${
            isSmall
              ? 'text-[18px]'
              : compactMobile
              ? 'text-[18px] sm:text-[26px]'
              : 'text-[21px] sm:text-[26px]'
          }`}
        >
          <span className="font-headline font-black tracking-[-0.03em] text-white">
            Prime
          </span>
          <span className="font-headline font-black tracking-[-0.03em] bg-gradient-to-r from-[#38bdf8] via-[#60a5fa] to-[#fde68a] bg-clip-text text-transparent ml-1.5">
            Job Alert
          </span>
          <span className="font-mono font-extrabold text-[11px] sm:text-[12px] tracking-[0.02em] text-[#fde68a] bg-white/12 border border-amber-300/45 rounded-md px-1.5 py-[2px] ml-1.5 leading-tight hidden sm:inline-block">
            .com
          </span>
          <span className="font-mono font-bold text-[11px] text-[#fde68a] sm:hidden ml-[2px]">
            .com
          </span>
        </span>

        {/* Crisp permanent tri-tone brand signature line */}
        <span
          aria-hidden="true"
          className={`mt-[4px] h-[2.5px] rounded-full bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#f59e0b] transition-all duration-200 ${
            isSmall ? 'w-16 opacity-85' : 'w-24 sm:w-36 opacity-95 group-hover/brand:w-full'
          }`}
        />
      </span>
    </span>
  );
}
