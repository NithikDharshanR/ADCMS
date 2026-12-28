import React from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost' | 'brand';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  animate?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  animate = true,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-xl font-bold transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const hasCustomText = /(?:^|\s)text-(?!xs|sm|base|lg|xl|2xl|left|right|center)/.test(className);
  const hasCustomBg = /(?:^|\s)bg-/.test(className);

  const variants = {
    primary: `${hasCustomBg ? '' : 'bg-gray-900 hover:bg-gray-800'} ${hasCustomText ? '' : 'text-white'} focus:ring-gray-500 shadow-soft shadow-gray-200`,
    brand: `${hasCustomBg ? '' : 'bg-brand-600 hover:bg-brand-700'} ${hasCustomText ? '' : 'text-white'} focus:ring-brand-500 shadow-soft shadow-brand-200`,
    secondary: `${hasCustomBg ? '' : 'bg-white hover:bg-gray-50'} ${hasCustomText ? '' : 'text-gray-900'} border border-gray-100 focus:ring-gray-500 shadow-soft shadow-gray-100`,
    outline: `border-2 border-gray-100 ${hasCustomBg ? '' : 'bg-transparent hover:bg-gray-50'} ${hasCustomText ? '' : 'text-gray-700'} hover:border-gray-200 focus:ring-gray-500`,
    danger: `${hasCustomBg ? '' : 'bg-red-600 hover:bg-red-700'} ${hasCustomText ? '' : 'text-white'} focus:ring-red-500 shadow-soft shadow-red-100`,
    success: `${hasCustomBg ? '' : 'bg-emerald-600 hover:bg-emerald-700'} ${hasCustomText ? '' : 'text-white'} focus:ring-emerald-500 shadow-soft shadow-emerald-100`,
    ghost: `${hasCustomBg ? '' : 'bg-transparent hover:bg-gray-50'} ${hasCustomText ? '' : 'text-gray-600'} focus:ring-gray-500`,
  };

  const sizes = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-5 py-3 text-sm min-h-[44px]',
    lg: 'px-8 py-4 text-base min-h-[48px]',
    icon: 'p-3 min-w-[44px] min-h-[44px]',
  };

  const ButtonWrapper = animate ? motion.button : 'button';
  const animationProps = animate ? {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
  } : {};

  return (
    <ButtonWrapper
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...animationProps}
      {...(props as any)}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
      ) : leftIcon ? (
        <span className="mr-2">{leftIcon}</span>
      ) : null}
      <span className="relative z-10">{children}</span>
      {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
    </ButtonWrapper>
  );
};
