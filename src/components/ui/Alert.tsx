import React from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

interface AlertProps {
  title?: string;
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info';
  className?: string;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({
  title,
  children,
  variant = 'info',
  className = '',
  onClose,
}) => {
  const variants = {
    success: {
      bg: 'bg-green-50 border-green-100',
      text: 'text-green-800',
      icon: <CheckCircle2 className="w-5 h-5 text-green-500" />,
    },
    danger: {
      bg: 'bg-red-50 border-red-100',
      text: 'text-red-800',
      icon: <XCircle className="w-5 h-5 text-red-500" />,
    },
    warning: {
      bg: 'bg-yellow-50 border-yellow-100',
      text: 'text-yellow-800',
      icon: <AlertCircle className="w-5 h-5 text-yellow-500" />,
    },
    info: {
      bg: 'bg-blue-50 border-blue-100',
      text: 'text-blue-800',
      icon: <Info className="w-5 h-5 text-blue-500" />,
    },
  };

  const { bg, text, icon } = variants[variant];

  return (
    <div className={`p-4 rounded-xl border flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${bg} ${text} ${className}`}>
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1">
        {title && <h4 className="text-sm font-bold mb-1">{title}</h4>}
        <div className="text-sm font-medium opacity-90">{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors"
        >
          <XCircle className="w-4 h-4 opacity-50" />
        </button>
      )}
    </div>
  );
};
