import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-3xl border border-dashed border-white/15 bg-white/[0.03] backdrop-blur-md">
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-[#E86A2C]/14 border border-[#E86A2C]/38 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-[#E86A2C]" />
        </div>
      )}
      <h4 className="text-base font-semibold text-white">{title}</h4>
      {description && <p className="text-sm text-white/55 mt-1.5 max-w-md">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
