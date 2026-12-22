import React from 'react';
import { ChevronRight } from 'lucide-react';

export function DashboardHeroPanel({
  eyebrow,
  title,
  ctaLabel,
  onCtaClick,
  image,
  stats = [],
  onStatsArrowClick,
}) {
  return (
    <div className="relative rounded-[26px] overflow-hidden border border-white/[0.12] bg-gradient-to-br from-[#10213A]/95 via-[#08111E]/92 to-[#0E2750]/85 min-h-[340px] flex flex-col justify-between p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
      {/* Dramatic Right-Aligned Image Blend */}
      {image && (
        <>
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-3/4 sm:w-[62%] object-cover object-center opacity-80 mix-blend-lighten"
            style={{
              maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08111E]/94 via-[#08111E]/55 to-transparent"
          />
        </>
      )}

      {/* Subtle Warm/Lime Atmospheric Rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#2563EB]/12 blur-3xl"
      />

      {/* Top Copy + CTA */}
      <div className="relative z-10 max-w-sm space-y-4">
        {eyebrow && (
          <p className="text-[11px] font-medium tracking-wider uppercase text-white/65">
            {eyebrow}
          </p>
        )}
        <h2 className="text-3xl sm:text-[38px] font-extrabold text-white leading-[1.08] tracking-tight">
          {title}
        </h2>
        {ctaLabel && (
          <button
            type="button"
            onClick={onCtaClick}
            className="inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-white hover:bg-[#2563EB] text-[#08111E] hover:text-white text-sm font-bold shadow-lg transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            {ctaLabel}
          </button>
        )}
      </div>

      {/* Bottom Overlaid Frosted Glass 4-Metric Strip */}
      <div className="relative z-10 mt-8 rounded-[22px] bg-white/[0.11] backdrop-blur-xl border border-white/[0.16] px-4 sm:px-5 py-4 flex items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 flex-1">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0">
              <p className="text-xl sm:text-[26px] font-extrabold text-white font-display leading-none tracking-tight">
                {s.value}
              </p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: s.dotColor || '#2563EB' }}
                />
                <span className="text-[11px] text-white/75 truncate">{s.label}</span>
              </div>
              <div className="h-[2px] w-full bg-white/15 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(12, Math.min(100, s.progress ?? 60))}%`,
                    backgroundColor: s.dotColor || '#2563EB',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onStatsArrowClick}
          aria-label="View full details"
          className="hidden sm:flex w-9 h-9 rounded-full bg-[#0B172A] hover:bg-[#2563EB] text-white hover:text-white items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
