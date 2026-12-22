import React from 'react';
import { Award, Film, Mail, ShieldCheck, Trophy, Zap } from 'lucide-react';

/**
 * Shared dark navy + royal blue glassmorphism telemetry widgets
 * modeled after the athletic bento dashboard reference.
 * Strictly displays real FIELDLOG / Supabase data passed via props.
 */

function GlossyIcon({ icon: Icon, accent = false }) {
  return (
    <div
      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] ${
        accent
          ? 'bg-gradient-to-br from-[#3B82F6]/35 to-[#1E3A8A]/55 border-[#60A5FA]/40 text-white'
          : 'bg-gradient-to-br from-white/[0.16] to-white/[0.04] border-white/[0.18] text-[#93C5FD]'
      }`}
    >
      <Icon className="w-4.5 h-4.5" />
    </div>
  );
}

/**
 * Bento Card 1 — Activity Pill Matrix (e.g., Sports / Media / Achievements activity)
 */
export function ActivityMatrixCard({
  icon: Icon = Trophy,
  title = 'Sports Matrix',
  caption = 'Real records',
  value = 0,
  unit = 'Active Sports',
  rows = [],
}) {
  return (
    <div className="rounded-[24px] bg-[#0B172A]/78 hover:bg-[#0E1E36]/85 backdrop-blur-2xl border border-white/[0.12] hover:border-[#3B82F6]/45 p-5 flex flex-col justify-between min-h-[210px] transition-all duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.42)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={Icon} accent />
          <span className="text-sm font-semibold text-white">{title}</span>
        </div>
        <span className="text-[10px] font-medium text-[#9DB0C7] whitespace-nowrap">{caption}</span>
      </div>

      {/* Horizontal pill-bar matrix reflecting actual record counts */}
      <div className="space-y-2.5 my-5">
        {rows.map((row) => {
          const filled = Math.min(7, Math.max(0, Number(row.count || 0)));
          return (
            <div key={row.label} className="flex items-center gap-3">
              <span className="text-[10px] text-[#9DB0C7] w-16 truncate text-right">{row.label}</span>
              <div className="flex-1 grid grid-cols-7 gap-1.5">
                {Array.from({ length: 7 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-3.5 rounded-[5px] transition-colors ${
                      idx < filled
                        ? row.color === 'light'
                          ? 'bg-[#60A5FA] shadow-[0_0_8px_rgba(96,165,250,0.45)]'
                          : 'bg-[#2563EB] shadow-[0_0_8px_rgba(37,99,235,0.45)]'
                        : 'bg-white/[0.06]'
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <p className="font-display text-3xl font-extrabold text-white leading-none tracking-tight">
          {value}
        </p>
        <p className="text-[11px] text-[#9DB0C7] mt-1">{unit}</p>
      </div>
    </div>
  );
}

/**
 * Bento Card 2 — Dual Smooth Line Trend Card (real monthly series)
 */
export function DualCurveMiniCard({
  icon: Icon = Award,
  title = 'Growth Curve',
  caption = 'Last 6 months',
  value = 0,
  unit = 'Recorded Items',
  primarySeries = [],
  secondarySeries = [],
  labels = [],
}) {
  const maxVal = Math.max(1, ...primarySeries, ...secondarySeries);
  const buildPath = (arr) => {
    const safe = arr.length > 0 ? arr : [0, 0, 0, 0, 0, 0];
    return safe
      .map((v, i) => {
        const x = (i / Math.max(1, safe.length - 1)) * 220;
        const y = 62 - (v / maxVal) * 48;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="rounded-[24px] bg-[#0B172A]/78 hover:bg-[#0E1E36]/85 backdrop-blur-2xl border border-white/[0.12] hover:border-[#3B82F6]/45 p-5 flex flex-col justify-between min-h-[210px] transition-all duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.42)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={Icon} />
          <span className="text-sm font-semibold text-white">{title}</span>
        </div>
        <span className="text-[10px] font-medium text-[#9DB0C7] whitespace-nowrap">{caption}</span>
      </div>

      <div className="my-4">
        <svg viewBox="0 0 220 72" className="w-full h-[76px] overflow-visible" aria-hidden="true">
          {[14, 38, 62].map((y) => (
            <line key={y} x1="0" y1={y} x2="220" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
          ))}
          <path
            d={buildPath(secondarySeries)}
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <path
            d={buildPath(primarySeries)}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {labels.length > 0 && (
          <div className="flex justify-between text-[9px] text-[#7A97B8] mt-1 uppercase tracking-wider">
            {labels.map((lbl, idx) => (
              <span key={`${lbl}-${idx}`}>{lbl}</span>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="font-display text-3xl font-extrabold text-white leading-none tracking-tight">
          {value}
        </p>
        <p className="text-[11px] text-[#9DB0C7] mt-1">{unit}</p>
      </div>
    </div>
  );
}

/**
 * Bento Card 3 — Vertical Capsule Bar Card (real invitation/category counts)
 */
export function CapsuleBarCard({
  icon: Icon = Mail,
  title = 'Invitations',
  caption = 'Status breakdown',
  value = 0,
  unit = 'Total Received',
  bars = [],
}) {
  const maxBar = Math.max(1, ...bars.map((b) => Number(b.value || 0)));

  return (
    <div className="rounded-[24px] bg-[#0B172A]/78 hover:bg-[#0E1E36]/85 backdrop-blur-2xl border border-white/[0.12] hover:border-[#3B82F6]/45 p-5 flex flex-col justify-between min-h-[210px] transition-all duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.42)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <GlossyIcon icon={Icon} accent />
          <span className="text-sm font-semibold text-white">{title}</span>
        </div>
        <span className="text-[10px] font-medium text-[#9DB0C7] whitespace-nowrap">{caption}</span>
      </div>

      {/* Capsule vertical bars */}
      <div className="grid grid-cols-6 gap-2 items-end h-[82px] my-4 px-1">
        {bars.slice(0, 6).map((b, i) => {
          const pct = Math.max(16, Math.round((Number(b.value || 0) / maxBar) * 100));
          const isZero = Number(b.value || 0) === 0;
          return (
            <div key={`${b.label}-${i}`} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="w-full h-14 rounded-lg bg-white/[0.05] flex items-end justify-center p-1 overflow-hidden">
                <div
                  className={`w-full rounded-md transition-all duration-300 ${
                    isZero
                      ? 'bg-white/10'
                      : b.accent
                        ? 'bg-gradient-to-t from-[#2563EB] to-[#60A5FA] shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                        : 'bg-gradient-to-t from-[#1E3A8A] to-[#3B82F6]'
                  }`}
                  style={{ height: `${isZero ? 14 : pct}%` }}
                />
              </div>
              <span className="text-[9px] text-[#9DB0C7] uppercase tracking-wider truncate max-w-full">
                {b.label}
              </span>
            </div>
          );
        })}
      </div>

      <div>
        <p className="font-display text-3xl font-extrabold text-white leading-none tracking-tight">
          {value}
        </p>
        <p className="text-[11px] text-[#9DB0C7] mt-1">{unit}</p>
      </div>
    </div>
  );
}

/**
 * Tall Right-Column Card — Segmented Semi-Circular Radial Gauge over frosted backdrop
 */
export function RadialGaugeCard({
  percent = 0,
  label = 'Readiness',
  headline = 'Profile Completeness',
  subline = 'Live Supabase profile status',
  image,
}) {
  const safePct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const totalTicks = 40;
  const activeTicks = Math.round((safePct / 100) * totalTicks);
  const cx = 130;
  const cy = 128;
  const rInner = 84;
  const rOuter = 102;

  return (
    <div className="relative rounded-[26px] overflow-hidden border border-white/[0.15] min-h-[380px] lg:h-full flex flex-col justify-between p-5 shadow-[0_22px_60px_rgba(0,0,0,0.55)] bg-[#0B172A]">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1E36]/75 via-[#08111E]/78 to-[#060C16]/94 backdrop-blur-xl"
      />

      {/* Top Row of Frosted Icon Pills matching reference */}
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        {[Trophy, ShieldCheck, Zap, Award, Film, Mail].map((Icon, i) => (
          <div
            key={i}
            className={`w-9 h-9 rounded-full flex items-center justify-center border ${
              i === 2
                ? 'bg-[#2563EB] border-[#93C5FD]/60 text-white shadow-[0_0_20px_rgba(37,99,235,0.65)]'
                : 'bg-white/[0.08] border-white/[0.14] text-white/75'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        ))}
      </div>

      {/* Semi-Circular Segmented Radial Tick Gauge */}
      <div className="relative z-10 flex flex-col items-center justify-center my-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#93C5FD] mb-1">
          {label}
        </span>
        <svg viewBox="0 0 260 155" className="w-full max-w-[260px]" aria-label={`${headline}: ${safePct}%`}>
          {Array.from({ length: totalTicks }).map((_, i) => {
            const angleDeg = 180 + (i / (totalTicks - 1)) * 180;
            const rad = (angleDeg * Math.PI) / 180;
            const x1 = cx + Math.cos(rad) * rInner;
            const y1 = cy + Math.sin(rad) * rInner;
            const x2 = cx + Math.cos(rad) * rOuter;
            const y2 = cy + Math.sin(rad) * rOuter;
            const lit = i < activeTicks;
            return (
              <line
                key={i}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke={lit ? (i > totalTicks * 0.65 ? '#60A5FA' : '#2563EB') : 'rgba(255,255,255,0.16)'}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            );
          })}

          {/* Center percentage readout */}
          <text
            x={cx}
            y={cy - 18}
            textAnchor="middle"
            className="fill-white font-display font-extrabold"
            style={{ fontSize: '42px' }}
          >
            {safePct}%
          </text>

          {/* Subtle flowing sine wave beneath readout */}
          <path
            d="M 55 138 Q 92 122 130 138 T 205 138"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="1.5"
            opacity="0.7"
          />
          <path
            d="M 55 138 Q 92 152 130 138 T 205 138"
            fill="none"
            stroke="#2563EB"
            strokeWidth="1.5"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Footer Label */}
      <div className="relative z-10 text-center space-y-1">
        <p className="font-display text-sm font-bold text-white">{headline}</p>
        <p className="text-[11px] text-[#9DB0C7]">{subline}</p>
      </div>
    </div>
  );
}

/**
 * Bottom Wide Card 1 — Multi-Wave Performance Overview
 */
export function MultiWaveScoreCard({
  title = 'Readiness Score',
  score = '0%',
  statusLabel = 'Profile Status',
  statusSub = 'Based on live profile records',
  leftLabel = 'Sports',
  leftValue = 0,
  rightLabel = 'Media',
  rightValue = 0,
}) {
  return (
    <div className="rounded-[24px] bg-[#0B172A]/78 hover:bg-[#0E1E36]/85 backdrop-blur-2xl border border-white/[0.12] hover:border-[#3B82F6]/45 p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.42)]">
      <div className="flex items-start justify-between gap-4">
        <span className="text-sm font-semibold text-white">{title}</span>
        <div className="text-center flex-1 pr-6 sm:pr-16">
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#60A5FA] leading-none">
            {score}
          </p>
          <p className="text-xs font-semibold text-white mt-1 capitalize">{statusLabel}</p>
          <p className="text-[11px] text-[#9DB0C7]">{statusSub}</p>
        </div>
      </div>

      {/* Flowing overlapping sine waves */}
      <svg viewBox="0 0 420 56" className="w-full h-14 my-4" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 28 C 70 4, 140 52, 210 28 S 350 4, 420 28"
          fill="none"
          stroke="#2563EB"
          strokeWidth="2"
          opacity="0.9"
        />
        <path
          d="M0 28 C 70 50, 140 6, 210 28 S 350 50, 420 28"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="1.8"
          opacity="0.65"
        />
        <path
          d="M0 28 C 90 16, 160 42, 240 28 S 360 16, 420 28"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="1.2"
          opacity="0.4"
        />
      </svg>

      <div className="flex items-end justify-between gap-4 text-xs">
        <div>
          <p className="text-[10px] text-[#9DB0C7] uppercase tracking-wider">{leftLabel}</p>
          <p className="font-display text-lg font-bold text-white mt-0.5">{leftValue}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] text-[#93C5FD] font-medium">
          Verified Data
        </span>
        <div className="text-right">
          <p className="text-[10px] text-[#9DB0C7] uppercase tracking-wider">{rightLabel}</p>
          <p className="font-display text-lg font-bold text-white mt-0.5">{rightValue}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Bottom Wide Card 2 — Spectrum / Activity Tick Equalizer
 */
export function SpectrumActivityCard({
  title = 'Activity Spectrum',
  score = 0,
  statusLabel = 'Total Evidence',
  statusSub = 'Achievements & media uploads',
  leftLabel = 'Achievements',
  leftValue = 0,
  rightLabel = 'Invitations',
  rightValue = 0,
}) {
  const barCount = 44;
  const activeRatio = Math.min(1, Math.max(0.15, Number(score) / 12));

  return (
    <div className="rounded-[24px] bg-[#0B172A]/78 hover:bg-[#0E1E36]/85 backdrop-blur-2xl border border-white/[0.12] hover:border-[#3B82F6]/45 p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.42)]">
      <div className="flex items-start justify-between gap-4">
        <span className="text-sm font-semibold text-white">{title}</span>
        <div className="text-center flex-1 pr-6 sm:pr-16">
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#3B82F6] leading-none">
            {score}
          </p>
          <p className="text-xs font-semibold text-white mt-1">{statusLabel}</p>
          <p className="text-[11px] text-[#9DB0C7]">{statusSub}</p>
        </div>
      </div>

      {/* Equalizer tick spectrum */}
      <div className="flex items-center justify-between gap-[3px] h-14 my-4 px-1" aria-hidden="true">
        {Array.from({ length: barCount }).map((_, idx) => {
          const distFromCenter = Math.abs(idx - (barCount - 1) / 2) / ((barCount - 1) / 2);
          const envelope = Math.exp(-distFromCenter * distFromCenter * 5);
          const heightPct = Math.round((0.18 + envelope * 0.82 * (0.55 + activeRatio * 0.45)) * 100);
          const isPeak = distFromCenter < 0.22;
          return (
            <span
              key={idx}
              className="flex-1 rounded-full transition-all"
              style={{
                height: `${heightPct}%`,
                backgroundColor: isPeak ? (distFromCenter < 0.1 ? '#60A5FA' : '#2563EB') : 'rgba(148, 163, 184, 0.25)',
              }}
            />
          );
        })}
      </div>

      <div className="flex items-end justify-between gap-4 text-xs">
        <div>
          <p className="text-[10px] text-[#9DB0C7] uppercase tracking-wider">{leftLabel}</p>
          <p className="font-display text-lg font-bold text-white mt-0.5">{leftValue}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] text-[#93C5FD] font-medium">
          Live Sync
        </span>
        <div className="text-right">
          <p className="text-[10px] text-[#9DB0C7] uppercase tracking-wider">{rightLabel}</p>
          <p className="font-display text-lg font-bold text-white mt-0.5">{rightValue}</p>
        </div>
      </div>
    </div>
  );
}
