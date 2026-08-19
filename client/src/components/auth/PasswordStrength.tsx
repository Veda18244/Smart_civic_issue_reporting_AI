import React from 'react';

interface PasswordStrengthProps {
  password: string;
}

const getStrength = (password: string) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', 'bg-red-400', 'bg-amber-400', 'bg-blue-500', 'bg-emerald-500'];
  const textColors = ['', 'text-red-500', 'text-amber-500', 'text-blue-500', 'text-emerald-500'];

  return { score, label: labels[score], color: colors[score], textColor: textColors[score] };
};

const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
  const { score, label, color, textColor } = getStrength(password);
  if (!password) return null;

  return (
    <div className="space-y-1.5 mt-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= score ? color : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>
      <p className={`text-[11px] font-semibold ${textColor}`}>{label} password</p>
    </div>
  );
};

export default PasswordStrength;
