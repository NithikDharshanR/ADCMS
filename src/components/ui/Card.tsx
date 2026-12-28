import React from 'react';
import { motion } from 'motion/react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'glass' | 'outline' | 'flat';
  animate?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  className = '',
  headerAction,
  footer,
  onClick,
  variant = 'default',
  animate = false,
}) => {
  const hasCustomBg = /\bbg-/.test(className);
  const hasCustomBorder = /\bborder(-none)?\b/.test(className);

  const variants = {
    default: `${hasCustomBg ? '' : 'bg-white'} ${hasCustomBorder ? '' : 'border border-gray-100'} shadow-soft shadow-gray-200/50`,
    glass: 'glass shadow-soft shadow-gray-200/30',
    outline: 'bg-transparent border-2 border-gray-100 hover:border-brand-200',
    flat: `${hasCustomBg ? '' : 'bg-gray-50'} border-none`,
  };

  const animationProps = animate ? {
    initial: { opacity: 0, y: 10 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.4, ease: "easeOut" as any },
    whileHover: onClick ? { y: -4, scale: 1.005 } : undefined,
    whileTap: onClick ? { scale: 0.99 } : undefined,
  } : {};

  return (
    <motion.div
      className={`rounded-2xl overflow-hidden transition-all duration-300 ${variants[variant]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      {...(animationProps as any)}
    >
      {(title || subtitle || headerAction) && (
        <div className="px-6 py-5 border-b border-gray-50/50 flex items-center justify-between">
          <div>
            {title && <h3 className="text-lg font-bold text-gray-900 font-display tracking-tight">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-500 font-medium mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
      {footer && (
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-50/50">
          {footer}
        </div>
      )}
    </motion.div>
  );
};
