import React from 'react';

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function SmoothLineChart({
  labels = [],
  primarySeries = [],
  secondarySeries = [],
  height = 148,
  primaryColor = '#2563EB',
  secondaryColor = '#F4F8FB',
}) {
  const width = 380;
  const padL = 26;
  const padR = 14;
  const padT = 24;
  const padB = 24;

  const allVals = [...primarySeries, ...secondarySeries, 1];
  const maxVal = Math.max(...allVals, 1);

  const count = Math.max(labels.length, primarySeries.length, 2);
  const toPoint = (val, i) => ({
    x: padL + (i / (count - 1)) * (width - padL - padR),
    y: padT + (1 - Math.max(0, val) / maxVal) * (height - padT - padB),
    val,
  });

  const pPts = primarySeries.map(toPoint);
  const sPts = secondarySeries.map(toPoint);

  const peakIdx = pPts.length
    ? pPts.reduce((best, p, i) => (p.val >= pPts[best].val ? i : best), 0)
    : 0;
  const peak = pPts[peakIdx];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
      <defs>
        <linearGradient id="peakColGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.20)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.01)" />
        </linearGradient>
      </defs>

      {/* Subtle Y-axis reference numbers */}
      {[0, Math.round(maxVal / 2), maxVal].map((tick, idx) => {
        const y = padT + (1 - tick / maxVal) * (height - padT - padB);
        return (
          <text
            key={idx}
            x={2}
            y={y + 4}
            fill="rgba(255,255,255,0.45)"
            fontSize="10"
            fontFamily="Inter, sans-serif"
          >
            {tick}
          </text>
        );
      })}

      {/* Vertical translucent highlight column at peak */}
      {peak && (
        <path
          d={`M ${peak.x - 14} ${peak.y + 4} L ${peak.x + 14} ${peak.y + 4} L ${peak.x + 18} ${
            height - padB
          } L ${peak.x - 18} ${height - padB} Z`}
          fill="url(#peakColGrad)"
        />
      )}

      {/* Secondary curve (white/muted) */}
      {sPts.length > 0 && (
        <path
          d={buildSmoothPath(sPts)}
          fill="none"
          stroke={secondaryColor}
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}

      {/* Primary curve (lime/gold accent) */}
      {pPts.length > 0 && (
        <path
          d={buildSmoothPath(pPts)}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Peak dot + dark pill tooltip */}
      {peak && (
        <g>
          <circle cx={peak.x} cy={peak.y} r="4" fill={primaryColor} />
          <circle cx={peak.x} cy={peak.y} r="8" fill={primaryColor} fillOpacity="0.22" />
          <rect
            x={Math.min(width - 44, Math.max(padL, peak.x - 18))}
            y={Math.max(2, peak.y - 26)}
            width="36"
            height="19"
            rx="9.5"
            fill="#07090D"
          />
          <text
            x={Math.min(width - 26, Math.max(padL + 18, peak.x))}
            y={Math.max(15, peak.y - 13)}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="700"
          >
            {peak.val}
          </text>
        </g>
      )}

      {/* X-axis labels */}
      {labels.map((lbl, i) => {
        const x = padL + (i / (count - 1)) * (width - padL - padR);
        return (
          <text
            key={lbl + i}
            x={x}
            y={height - 4}
            textAnchor="middle"
            fill="rgba(255,255,255,0.5)"
            fontSize="10"
          >
            {lbl}
          </text>
        );
      })}
    </svg>
  );
}

export function MiniSparkline({ values = [], color = '#2563EB' }) {
  const safe = values.length >= 2 ? values : [0, 1, 0, 2, 1, values[0] || 0];
  const max = Math.max(...safe, 1);
  const w = 68;
  const h = 24;
  const pts = safe.map((v, i) => ({
    x: (i / (safe.length - 1)) * w,
    y: 4 + (1 - v / max) * (h - 8),
  }));
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-[68px] h-[24px] shrink-0 overflow-visible">
      <path
        d={buildSmoothPath(pts)}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Groups an array of records with `created_at` (or custom date field)
 * into the last 6 calendar months so charts always reflect real Supabase data.
 */
export function buildMonthlySeries(records = [], dateField = 'created_at', months = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-US', { month: 'short' }),
      count: 0,
    });
  }
  records.forEach((rec) => {
    const raw = rec?.[dateField];
    if (!raw) return;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const b = buckets.find((x) => x.key === key);
    if (b) b.count += 1;
  });
  return {
    labels: buckets.map((b) => b.label),
    values: buckets.map((b) => b.count),
  };
}
