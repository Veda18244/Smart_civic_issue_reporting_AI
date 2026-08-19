import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, MapPin, Cpu, BarChart3, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: <Cpu className="w-6 h-6" />,
    color: 'from-brand-blue-500 to-indigo-600',
    title: 'AI-Powered Classification',
    desc: 'GPT-4o automatically categorizes every complaint and predicts severity.'
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    color: 'from-brand-green-500 to-teal-600',
    title: 'Live Heatmaps',
    desc: 'See civic problem hotspots update in real time on OpenStreetMap.'
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    color: 'from-amber-500 to-orange-600',
    title: 'Accountability Scorecards',
    desc: 'Track your MLA and ward councillor\'s resolution rate transparently.'
  }
];

const Splash: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(0);
  const [appLoading, setAppLoading] = useState(true);

  // Simulate a brief app-loading phase
  useEffect(() => {
    const timer = setTimeout(() => setAppLoading(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  // If already authenticated, skip splash
  useEffect(() => {
    if (!loading && user) {
      navigate('/', { replace: true });
    }
  }, [user, loading, navigate]);

  // Auto-rotate feature highlights
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(i => (i + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // App Loading Screen
  if (appLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-6">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
        >
          <img src="/logo.jpg" alt="Logo" className="w-24 h-24 rounded-3xl object-cover shadow-2xl" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <span className="text-2xl font-extrabold text-white tracking-tight">
            Civic<span className="text-brand-green-400">AI</span>
          </span>
          <div className="flex gap-1.5">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-brand-blue-400 rounded-full"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col relative overflow-hidden">

      {/* ── Animated Background ───────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large glowing orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="absolute -top-32 -left-32 w-96 h-96 bg-brand-blue-500 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut', delay: 1 }}
          className="absolute -bottom-32 -right-32 w-96 h-96 bg-brand-green-500 rounded-full blur-3xl"
        />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: '28px 28px'
          }}
        />
      </div>

      {/* ── Header ───────────────────────────── */}
      <div className="relative z-10 flex justify-between items-center p-6">
        <div className="flex items-center gap-2.5">
          <img src="/logo.jpg" alt="Logo" className="w-9 h-9 rounded-xl object-cover shadow" />
          <span className="font-extrabold text-white text-lg tracking-tight">
            Civic<span className="text-brand-green-400">AI</span>
          </span>
        </div>
        <span className="text-[10px] bg-white/10 backdrop-blur-sm text-white/70 px-3 py-1.5 rounded-full border border-white/15 font-semibold tracking-wider uppercase">
          MVP v1.0
        </span>
      </div>

      {/* ── Main Hero Content ─────────────────── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center gap-8">

        {/* Icon with orbiting ring */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 180 }}
          className="relative"
        >
          {/* Outer animated ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            className="absolute -inset-4 rounded-full border-2 border-dashed border-brand-green-500/30"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
            className="absolute -inset-8 rounded-full border border-brand-blue-500/20"
          />
          <div className="relative w-28 h-28 flex items-center justify-center">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full rounded-3xl object-cover shadow-2xl shadow-brand-blue-500/20" />
            {/* Pulsing dot indicator */}
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-brand-green-500 rounded-full flex items-center justify-center shadow-lg">
              <span className="w-2 h-2 bg-white rounded-full animate-ping absolute" />
              <span className="w-2 h-2 bg-white rounded-full relative" />
            </span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="space-y-3"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight">
            Citizen-Powered<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-green-400 to-cyan-400">
              City Intelligence
            </span>
          </h1>
          <p className="text-white/60 text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
            Report local civic issues. Let AI classify them. Track resolution by your ward representative — publicly.
          </p>
        </motion.div>

        {/* Auto-rotating feature card */}
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFeature}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="bg-white/8 backdrop-blur-md border border-white/12 rounded-2xl p-5 flex items-center gap-4 text-left"
            >
              <div className={`p-3 bg-gradient-to-br ${features[activeFeature].color} rounded-xl shrink-0 shadow-lg`}>
                <span className="text-white">{features[activeFeature].icon}</span>
              </div>
              <div>
                <div className="font-bold text-white text-sm">{features[activeFeature].title}</div>
                <div className="text-white/60 text-xs leading-relaxed mt-0.5">{features[activeFeature].desc}</div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dot indicators */}
          <div className="flex justify-center gap-1.5 mt-4">
            {features.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveFeature(i)}
                className={`rounded-full transition-all duration-300 cursor-pointer ${
                  i === activeFeature ? 'w-6 h-2 bg-brand-green-400' : 'w-2 h-2 bg-white/25 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA Footer ───────────────────────── */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="relative z-10 p-6 space-y-3 w-full max-w-sm mx-auto"
      >
        <button
          onClick={() => navigate('/login')}
          className="w-full py-4 bg-gradient-to-r from-brand-blue-500 to-brand-blue-600 hover:from-brand-blue-400 hover:to-brand-blue-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-brand-blue-500/30 active:scale-[0.97] transition-all duration-200 cursor-pointer"
        >
          <span>Get Started — It's Free</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-center text-xs text-white/40">
          Already a citizen?{' '}
          <button onClick={() => navigate('/login')} className="text-brand-green-400 font-semibold hover:underline cursor-pointer">
            Sign in here
          </button>
        </p>

        {/* Trust indicators */}
        <div className="flex justify-center items-center gap-4 pt-2">
          {['🔒 Secure', '🤖 AI-Powered', '🗺️ Live Maps'].map(item => (
            <span key={item} className="text-[10px] text-white/35 font-medium">{item}</span>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Splash;
