import React from 'react';

const TONES = {
  orange: 'bg-[#E86A2C]/18 text-[#FDBA94] border-[#E86A2C]/40',
  red: 'bg-[#E86A2C]/18 text-[#FDBA94] border-[#E86A2C]/40',
  lime: 'bg-[#E86A2C]/18 text-[#FDBA94] border-[#E86A2C]/40',
  blue: 'bg-[#7A97A6]/20 text-[#D4E3EB] border-[#7A97A6]/35',
  cyan: 'bg-[#7A97A6]/20 text-[#D4E3EB] border-[#7A97A6]/35',
  green: 'bg-white/[0.12] text-white border-white/25',
  amber: 'bg-amber-400/15 text-amber-200 border-amber-400/35',
  slate: 'bg-white/[0.08] text-white/85 border-white/16',
  violet: 'bg-[#7A97A6]/18 text-white/85 border-white/20',
};

export function Badge({ children, tone = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border tracking-wide ${TONES[tone] || TONES.slate} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    verified: { label: 'Verified', tone: 'orange' },
    approved: { label: 'Approved', tone: 'orange' },
    accepted: { label: 'Accepted', tone: 'orange' },
    resolved: { label: 'Resolved', tone: 'orange' },
    public: { label: 'Public', tone: 'blue' },
    pending: { label: 'Pending', tone: 'amber' },
    in_review: { label: 'In Review', tone: 'amber' },
    new: { label: 'New', tone: 'orange' },
    draft: { label: 'Draft', tone: 'slate' },
    private: { label: 'Private', tone: 'slate' },
    closed: { label: 'Closed', tone: 'slate' },
    rejected: { label: 'Rejected', tone: 'amber' },
    declined: { label: 'Declined', tone: 'slate' },
    cancelled: { label: 'Cancelled', tone: 'slate' },
    revoked: { label: 'Revoked', tone: 'slate' },
    expired: { label: 'Expired', tone: 'slate' },
    flagged: { label: 'Flagged', tone: 'amber' },
    removed: { label: 'Removed', tone: 'slate' },
    athlete: { label: 'Athlete', tone: 'orange' },
    coach: { label: 'Coach', tone: 'blue' },
    scout: { label: 'Scout', tone: 'slate' },
    admin: { label: 'Admin', tone: 'amber' },
  };
  const cfg = map[status] || { label: String(status || 'Unknown'), tone: 'slate' };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
