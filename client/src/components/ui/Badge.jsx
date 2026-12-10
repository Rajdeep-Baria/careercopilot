import React from 'react';

export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    neutral: 'bg-surface-container-high text-text-primary',
    success: 'bg-success-pill-bg text-success-green font-bold',
    warning: 'bg-warning-pill-bg text-warning-amber font-bold',
    danger: 'bg-red-100 text-red-700 font-bold',
    mint: 'bg-hero-mint/20 text-secondary font-bold',
    dark: 'bg-surface-dark text-surface-bright font-medium'
  };

  return (
    <span className={`anim-badge inline-flex items-center px-2.5 py-0.5 rounded-full font-label-pill text-label-pill ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}

export default Badge;
