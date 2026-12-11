import React from 'react';

/**
 * Custom Daraz brand emblem & wordmark in a deep indigo + golden-amber palette.
 */
export default function BrandLogo({ showText = true, size = 'md' }) {
  const iconBox =
    size === 'sm'
      ? 'w-10 h-10 rounded-xl'
      : 'w-10 h-10 md:w-11 md:h-11 rounded-xl';

  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4338CA] border border-amber-300/60 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-hidden="true">
          {/* Shopping bag handle */}
          <path
            d="M14 13C14 9.5 16.7 7 20 7C23.3 7 26 9.5 26 13"
            stroke="#FDE047"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Stylized D-crest body */}
          <path
            d="M10 13H22.5C27.8 13 31 16.3 31 22C31 27.7 27.8 31 22.5 31H10V13Z"
            fill="#FACC15"
          />
          {/* Inner fast-forward arrow cut */}
          <path
            d="M16.5 18L22.5 22L16.5 26"
            stroke="#1E1B4B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="leading-none">
          <div className="flex items-baseline gap-1">
            <span className="text-[23px] md:text-[27px] font-black tracking-tight bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#FFFFFF] bg-clip-text text-transparent">
              daraz
            </span>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#1E1B4B] text-[#FACC15] border border-amber-300/40 tracking-wide">
              PK
            </span>
          </div>
          <span className="text-[9px] uppercase tracking-[0.18em] text-amber-100/95 font-semibold hidden sm:block mt-0.5">
            Shop Smart &bull; Fast
          </span>
        </div>
      )}
    </div>
  );
}
