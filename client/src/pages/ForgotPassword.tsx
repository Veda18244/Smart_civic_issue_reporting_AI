import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Send, CheckCircle2, ShieldAlert } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthCard from '../components/auth/AuthCard';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import AuthAlert from '../components/auth/AuthAlert';
import { clientAuth } from '../services/firebase';

const ForgotPasswordPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [alert, setAlert] = useState({ message: '', type: 'error' as 'error' | 'success' | 'info' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      navigate('/', { replace: true });
    }
  }, [user, authLoading, navigate]);

  // Resend countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const validate = () => {
    if (!email) {
      setEmailError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setAlert({ message: '', type: 'error' });
    setLoading(true);

    try {
      await clientAuth.resetPassword(email);
      setSent(true);
      setCountdown(60);
      setAlert({
        message: clientAuth.isMock
          ? 'Mock mode: Password reset simulated! In production, an email would be sent.'
          : `Password reset email sent to ${email}. Check your inbox.`,
        type: 'success'
      });
    } catch (err: any) {
      const msg = err.message || 'Failed to send reset email.';
      if (msg.includes('user-not-found')) {
        setAlert({ message: 'No account found with this email address.', type: 'error' });
      } else if (msg.includes('too-many-requests')) {
        setAlert({ message: 'Too many requests. Please wait before trying again.', type: 'error' });
      } else {
        setAlert({ message: msg, type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setLoading(true);
    try {
      await clientAuth.resetPassword(email);
      setCountdown(60);
      setAlert({ message: 'Reset email resent successfully.', type: 'success' });
    } catch (err: any) {
      setAlert({ message: err.message || 'Failed to resend.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        {sent ? (
          /* ── Email Sent Confirmation ──────────── */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-5"
          >
            {/* Success icon */}
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-brand-green-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg shadow-brand-green-500/30">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Check your email</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                We've sent a password reset link to<br />
                <span className="font-semibold text-slate-700 dark:text-slate-300">{email}</span>
              </p>
            </div>

            <div className="mb-2">
              <AuthAlert message={alert.message} type={alert.type} />
            </div>

            {/* Visual email instructions */}
            <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 text-left space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Next Steps:</p>
              {[
                'Open the email from CivicAI',
                'Click the password reset link',
                'Create a new secure password',
                'Sign in with your new credentials'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-brand-blue-500/10 text-brand-blue-500 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>

            {/* Resend button with countdown */}
            <div className="space-y-3">
              <button
                onClick={handleResend}
                disabled={countdown > 0 || loading}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  countdown > 0
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {countdown > 0 ? `Resend available in ${countdown}s` : 'Resend Email'}
              </button>

              <Link
                to="/login"
                className="w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold text-brand-blue-500 hover:bg-brand-blue-50 dark:hover:bg-brand-blue-500/10 rounded-xl transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          /* ── Initial Form ────────────────────── */
          <>
            {/* Back link */}
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold transition mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>

            {/* Icon */}
            <div className="mb-5">
              <div className="w-14 h-14 bg-gradient-to-br from-brand-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-blue-500/20 mb-4">
                <ShieldAlert className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Reset your password
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Enter the email address linked to your account. We'll send instructions to create a new password.
              </p>
            </div>

            {/* Alert */}
            <div className="mb-4">
              <AuthAlert message={alert.message} type={alert.type} />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <AuthInput
                id="forgot-email"
                label="Email Address"
                type="email"
                value={email}
                onChange={val => { setEmail(val); setEmailError(''); }}
                placeholder="you@example.com"
                icon={<Mail className="w-4 h-4" />}
                error={emailError}
                autoComplete="email"
                required
              />

              <AuthButton type="submit" loading={loading} icon={<Send className="w-4 h-4" />}>
                Send Reset Link
              </AuthButton>
            </form>

            {/* Additional help */}
            <div className="mt-6 p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <span className="font-semibold text-slate-600 dark:text-slate-350">Didn't receive the email?</span>{' '}
                Check your spam or junk folder. If you used Google to sign up, try the{' '}
                <Link to="/login" className="text-brand-blue-500 font-semibold hover:underline">Google sign-in</Link>{' '}
                option instead.
              </p>
            </div>
          </>
        )}
      </AuthCard>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
