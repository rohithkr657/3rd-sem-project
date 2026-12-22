import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  error: { wrap: 'bg-[#2563EB]/14 border-[#2563EB]/45 text-white', icon: AlertCircle, iconColor: 'text-[#2563EB]' },
  success: { wrap: 'bg-white/[0.08] border-[#2563EB]/40 text-white', icon: CheckCircle2, iconColor: 'text-[#2563EB]' },
  warning: { wrap: 'bg-amber-400/12 border-amber-400/35 text-amber-100', icon: AlertTriangle, iconColor: 'text-amber-300' },
  info: { wrap: 'bg-white/[0.06] border-white/15 text-white/90', icon: Info, iconColor: 'text-[#2563EB]' },
};

export function Alert({ type = 'info', title, children, className = '' }) {
  const cfg = STYLES[type] || STYLES.info;
  const Icon = cfg.icon;
  return (
    <div role="alert" className={`flex items-start gap-3 rounded-2xl border p-4 text-sm backdrop-blur-md ${cfg.wrap} ${className}`}>
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="text-xs sm:text-sm opacity-95 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
