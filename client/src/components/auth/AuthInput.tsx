import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  icon: React.ReactNode;
  error?: string;
  autoComplete?: string;
  required?: boolean;
}

const AuthInput: React.FC<AuthInputProps> = ({
  id, label, type = 'text', value, onChange, placeholder, icon, error, autoComplete, required
}) => {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative group">
        <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200 ${
          error ? 'text-red-400' : 'text-slate-400 group-focus-within:text-brand-blue-500'
        }`}>
          {icon}
        </span>
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`w-full pl-11 pr-${isPassword ? '11' : '4'} py-3 rounded-xl border text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-slate-900 ${
            error
              ? 'border-red-400 focus:ring-red-400/20 text-red-700 dark:text-red-400'
              : 'border-slate-200 dark:border-slate-800 focus:ring-brand-blue-500/30 focus:border-brand-blue-500'
          }`}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1 pl-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
};

export default AuthInput;
