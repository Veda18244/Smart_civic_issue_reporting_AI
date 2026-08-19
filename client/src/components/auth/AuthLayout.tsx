import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, MapPin, TrendingUp, Users } from 'lucide-react';

// Decorative floating badge component
const FloatingBadge: React.FC<{ icon: React.ReactNode; label: string; sub: string; style: string }> = ({ icon, label, sub, style }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.8, duration: 0.5, type: 'spring' }}
    className={`absolute glass rounded-2xl p-3 shadow-xl border border-white/30 dark:border-white/10 flex items-center gap-3 ${style}`}
  >
    <div className="w-9 h-9 rounded-xl bg-white/20 dark:bg-white/10 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div>
      <div className="font-bold text-xs text-white leading-tight">{label}</div>
      <div className="text-[10px] text-white/70">{sub}</div>
    </div>
  </motion.div>
);

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">

      {/* ── Left Panel: Brand hero (desktop only) ─────────── */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
        {/* Deep gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-blue-900 via-brand-blue-700 to-brand-green-600" />

        {/* Radial glow overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(16,185,129,0.15)_0%,transparent_60%)]" />

        {/* Animated background grid */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '32px 32px'
          }}
        />

        {/* Blurred glow orbs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-brand-green-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3.5"
          >
            <img src="/logo.jpg" alt="Logo" className="w-14 h-14 rounded-2xl object-cover shadow-lg border border-white/10" />
            <div>
              <span className="text-2xl font-extrabold text-white tracking-tight">
                Civic<span className="text-brand-green-400">AI</span>
              </span>
              <div className="text-[10px] text-white/60 font-medium tracking-widest uppercase mt-0.5">
                Smart Governance Platform
              </div>
            </div>
          </motion.div>

          {/* Main hero text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="space-y-6"
          >
            <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight">
              Making Cities<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-green-400 to-cyan-400">
                Smarter
              </span>
              <br />& Accountable
            </h1>
            <p className="text-white/70 text-base leading-relaxed max-w-sm">
              Report civic issues instantly. AI classifies complaints, maps hotspots, and holds local representatives accountable in real time.
            </p>

            {/* Feature list */}
            <div className="space-y-3 pt-2">
              {[
                { icon: '🗺️', text: 'Live AI heatmaps of civic problem zones' },
                { icon: '⚡', text: 'Instant AI categorization & severity detection' },
                { icon: '🏛️', text: 'Public ward & MLA accountability scorecards' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.15 }}
                  className="flex items-center gap-3"
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-sm text-white/80 font-medium">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Floating stats badges */}
          <div className="relative h-36">
            <FloatingBadge
              icon={<MapPin className="w-4 h-4 text-brand-green-400" />}
              label="2,847 Active Reports"
              sub="Across 48 wards"
              style="left-0 top-0"
            />
            <FloatingBadge
              icon={<TrendingUp className="w-4 h-4 text-cyan-400" />}
              label="78% Resolution Rate"
              sub="This month"
              style="right-8 top-4"
            />
            <FloatingBadge
              icon={<Users className="w-4 h-4 text-amber-400" />}
              label="12,400+ Citizens"
              sub="Actively reporting"
              style="left-8 bottom-0"
            />
          </div>
        </div>
      </div>

      {/* ── Right Panel: Auth Form ─────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-10 relative overflow-y-auto">
        {/* Subtle decorative background blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-green-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Mobile-only logo */}
        <div className="lg:hidden flex flex-col items-center gap-3.5 mb-8">
          <img src="/logo.jpg" alt="Logo" className="w-16 h-16 rounded-3xl object-cover shadow-xl border border-slate-200 dark:border-slate-800" />
          <span className="text-2xl font-extrabold tracking-tight">
            Civic<span className="text-brand-green-500">AI</span>
          </span>
        </div>

        {/* Form slot */}
        <div className="w-full max-w-md">
          {children}
        </div>

        {/* Footer */}
        <p className="text-[11px] text-slate-400 mt-8 text-center">
          © 2026 CivicAI · Smart Governance Platform · Hackathon Edition
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
