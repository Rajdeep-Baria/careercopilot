import React from 'react';

export function Button({
  children,
  variant = 'primary', // 'primary' (dark), 'secondary' (white outline), 'mint', 'ghost', 'danger'
  size = 'md', // 'sm', 'md', 'lg'
  fullWidth = false,
  icon: Icon,
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  const baseStyles = 'anim-btn inline-flex items-center justify-center font-body-medium font-semibold rounded-full transition-all duration-150 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';

  const variants = {
    primary: 'bg-surface-dark text-surface-bright hover:bg-black shadow-sm',
    secondary: 'bg-surface-light border border-border-subtle text-text-primary hover:bg-surface-container-low shadow-sm',
    mint: 'bg-hero-mint text-text-primary hover:bg-secondary-container shadow-sm',
    ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-container-high',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm'
  };

  const sizes = {
    sm: 'h-8 px-3 text-caption',
    md: 'h-10 px-5 text-body-medium',
    lg: 'h-12 px-6 text-title-sm'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
      ) : Icon ? (
        <Icon className="w-4 h-4 mr-2 flex-shrink-0" />
      ) : null}
      {children}
    </button>
  );
}

export default Button;
