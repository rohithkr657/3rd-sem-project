import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export function SafeImage({ src, alt = '', className = '', fallbackLabel }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 bg-white/[0.04] border border-white/10 text-white/40 ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || 'Image unavailable'}
      >
        <ImageIcon className="w-6 h-6 opacity-60" />
        {fallbackLabel && <span className="text-[11px] font-medium px-2 text-center">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
