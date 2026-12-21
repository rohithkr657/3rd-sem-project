import React from 'react';
import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading...', fullPage = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-white/60 ${fullPage ? 'min-h-[60vh]' : 'py-12'}`}>
      <Loader2 className="w-7 h-7 animate-spin text-[#E86A2C]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
