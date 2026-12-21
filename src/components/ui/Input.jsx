import React from 'react';

const BASE =
  'w-full bg-[#0D1319]/75 border border-white/16 rounded-2xl px-4 py-2.5 text-sm text-white placeholder:text-white/40 backdrop-blur-md transition-all focus:outline-none focus:border-[#E86A2C]/80 focus:ring-2 focus:ring-[#E86A2C]/20 disabled:opacity-60';

export function Input({ label, error, hint, id, className = '', ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-[11px] font-semibold uppercase tracking-widest text-white/60">
          {label} {props.required && <span className="text-[#E86A2C]">*</span>}
        </label>
      )}
      <input id={inputId} className={`${BASE} ${error ? 'border-[#E86A2C]' : ''} ${className}`} {...props} />
      {hint && !error && <p className="text-xs text-white/45">{hint}</p>}
      {error && <p className="text-xs text-[#FDBA94]">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, id, rows = 4, className = '', ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-[11px] font-semibold uppercase tracking-widest text-white/60">
          {label} {props.required && <span className="text-[#E86A2C]">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={`${BASE} resize-y ${error ? 'border-[#E86A2C]' : ''} ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-white/45">{hint}</p>}
      {error && <p className="text-xs text-[#FDBA94]">{error}</p>}
    </div>
  );
}

export function Select({ label, error, id, children, className = '', ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-[11px] font-semibold uppercase tracking-widest text-white/60">
          {label} {props.required && <span className="text-[#E86A2C]">*</span>}
        </label>
      )}
      <select id={inputId} className={`${BASE} ${error ? 'border-[#E86A2C]' : ''} ${className}`} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-[#FDBA94]">{error}</p>}
    </div>
  );
}
