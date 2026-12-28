import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'brand';
  className?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
  icon,
  size = 'md',
}) => {
  const variants = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100/50',
    danger: 'bg-red-50 text-red-700 border-red-100/50',
    warning: 'bg-amber-50 text-amber-700 border-amber-100/50',
    info: 'bg-sky-50 text-sky-700 border-sky-100/50',
    brand: 'bg-brand-50 text-brand-700 border-brand-100/50',
    neutral: 'bg-gray-50 text-gray-700 border-gray-100/50',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px] uppercase tracking-widest',
    md: 'px-3 py-1 text-xs font-black uppercase tracking-wider',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${variants[variant]} ${sizes[size]} ${className}`}>
      {icon && <span className="w-3.5 h-3.5">{icon}</span>}
      {children}
    </span>
  );
};
