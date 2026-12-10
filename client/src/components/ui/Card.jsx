import React from 'react';

export function Card({
  children,
  variant = 'light', // 'light' (white), 'dark' (navy near-black), 'hero' (gradient)
  className = '',
  padding = 'p-6',
  ...props
}) {
  const baseStyles = 'anim-card rounded-3xl transition-all duration-200';

  const variants = {
    light: 'bg-surface-light border border-border-subtle shadow-sm hover:shadow-md text-text-primary',
    dark: 'bg-surface-dark text-surface-bright shadow-lg',
    hero: 'bg-gradient-to-br from-hero-mint to-secondary-container text-text-primary shadow-xl overflow-hidden relative'
  };

  return (
    <div className={`${baseStyles} ${variants[variant] || variants.light} ${padding} ${className}`} {...props}>
      {children}
    </div>
  );
}

export default Card;
