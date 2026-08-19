import React from 'react';
import { Loader2 } from 'lucide-react';

interface AuthButtonProps {
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'ghost';
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  icon?: React.ReactNode;
}

const AuthButton: React.FC<AuthButtonProps> = ({
  children, loading, disabled, variant = 'primary', onClick, type = 'button', className = '', icon
}) => {
  const base = 'w-full py-3.5 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-gradient-to-r from-brand-blue-500 to-brand-blue-600 hover:from-brand-blue-600 hover:to-brand-blue-700 text-white shadow-lg shadow-brand-blue-500/20 hover:shadow-brand-blue-500/30',
    outline: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-sm',
    ghost: 'text-brand-blue-500 hover:bg-brand-blue-50 dark:hover:bg-brand-blue-500/10'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : icon ? (
        <span className="flex items-center justify-center w-5 h-5 shrink-0">{icon}</span>
      ) : null}
      <span>{loading ? 'Please wait...' : children}</span>
    </button>
  );
};

export default AuthButton;
