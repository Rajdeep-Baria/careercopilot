import React, { useRef, useEffect, useState } from 'react';
import { slideIndicator, isReducedMotion } from '../../utils/motion';

export function SegmentedControl({
  options = [],
  value,
  onChange,
  className = '',
  size = 'md', // 'sm' | 'md'
  variant = 'dark', // 'dark' (black active pill) | 'mint'
  ariaLabel = 'Segmented Options'
}) {
  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const buttonRefs = useRef({});
  const [indicatorReady, setIndicatorReady] = useState(false);

  // Normalize options to object format { value, label, icon }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) return opt;
    return { value: opt, label: opt };
  });

  // Slide active indicator pill smoothly to selected option
  useEffect(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    const activeBtn = buttonRefs.current[value];

    if (!container || !indicator || !activeBtn) return;

    const targetRect = activeBtn.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const left = targetRect.left - containerRect.left;
    const top = targetRect.top - containerRect.top;
    const width = targetRect.width;
    const height = targetRect.height;

    if (isReducedMotion() || !indicatorReady) {
      indicator.style.transform = `translate(${left}px, ${top}px)`;
      indicator.style.width = `${width}px`;
      indicator.style.height = `${height}px`;
      indicator.style.opacity = '1';
      setIndicatorReady(true);
    } else {
      slideIndicator(indicator, activeBtn, container, { duration: 0.18, ease: 'power2.out' });
    }
  }, [value, indicatorReady, normalizedOptions.length]);

  // Handle window resize to realign indicator
  useEffect(() => {
    const handleResize = () => {
      const container = containerRef.current;
      const indicator = indicatorRef.current;
      const activeBtn = buttonRefs.current[value];
      if (!container || !indicator || !activeBtn) return;

      const targetRect = activeBtn.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      indicator.style.transform = `translate(${targetRect.left - containerRect.left}px, ${targetRect.top - containerRect.top}px)`;
      indicator.style.width = `${targetRect.width}px`;
      indicator.style.height = `${targetRect.height}px`;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [value]);

  const sizeClasses = {
    sm: 'p-0.5 text-xs',
    md: 'p-1 text-xs sm:text-sm'
  };

  const btnPadding = {
    sm: 'px-2.5 py-1',
    md: 'px-3.5 py-1.5'
  };

  const activeIndicatorStyles = {
    dark: 'bg-surface-dark text-white shadow-sm',
    mint: 'bg-hero-mint text-surface-dark shadow-sm'
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center bg-surface-container-low rounded-full border border-border-subtle select-none ${sizeClasses[size]} ${className}`}
    >
      {/* Sliding Active Pill Indicator */}
      <div
        ref={indicatorRef}
        aria-hidden="true"
        className={`absolute rounded-full pointer-events-none transition-opacity ${activeIndicatorStyles[variant]}`}
        style={{
          top: 0,
          left: 0,
          width: 0,
          height: 0,
          opacity: indicatorReady ? 1 : 0,
          zIndex: 1
        }}
      />

      {/* Option Buttons */}
      {normalizedOptions.map((opt) => {
        const isSelected = opt.value === value;
        const Icon = opt.icon;

        return (
          <button
            key={opt.value}
            ref={(el) => (buttonRefs.current[opt.value] = el)}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full font-label-pill text-label-pill font-semibold transition-colors duration-150 cursor-pointer ${btnPadding[size]} ${
              isSelected
                ? variant === 'dark'
                  ? 'text-white'
                  : 'text-surface-dark'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {Icon && (
              <span className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                {typeof Icon === 'function' ? <Icon className="w-3.5 h-3.5" /> : Icon}
              </span>
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
