import React from 'react';

const AuthDivider: React.FC<{ label?: string }> = ({ label = 'or continue with' }) => (
  <div className="relative flex items-center justify-center my-6">
    <div className="absolute inset-x-0 top-1/2 border-t border-slate-200 dark:border-slate-800" />
    <span className="relative bg-white dark:bg-slate-900 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
      {label}
    </span>
  </div>
);

export default AuthDivider;
