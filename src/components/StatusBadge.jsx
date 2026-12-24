import React from 'react';

const VARIANT_CLASSES = {
  success: 'bg-success-container text-on-success-container',
  error: 'bg-light-error-container text-light-on-error-container',
  primary: 'bg-light-surface-container text-light-primary',
};

export default function StatusBadge({ children, variant = 'primary', compact = false }) {
  return (
    <span
      role="status"
      className={`shrink-0 inline-flex items-center rounded-full font-label font-bold whitespace-nowrap ${
        compact ? 'px-2 py-[1px] text-[10px] leading-tight' : 'px-2.5 py-0.5 text-xs'
      } ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary}`}
    >
      {children}
    </span>
  );
}
