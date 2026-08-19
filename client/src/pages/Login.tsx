import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthCard from '../components/auth/AuthCard';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import AuthDivider from '../components/auth/AuthDivider';
import AuthAlert from '../components/auth/AuthAlert';
import GoogleButton from '../components/auth/GoogleButton';
import CinematicTransition from '../components/auth/CinematicTransition';

// Field-level validation
const validateEmail = (email: string) => {
  if (!email) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address';
  return '';
};

const validatePassword = (password: string) => {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return '';
};

const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [alert, setAlert] = useState({ message: '', type: 'error' as 'error' | 'success' | 'info' });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showLogoTransition, setShowLogoTransition] = useState(false);

  // Restore "remember me" saved email
  useEffect(() => {
    const savedEmail = localStorage.getItem('civic_ai_remember_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);



  const validate = () => {
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    setErrors({ email: emailErr, password: passErr });
    return !emailErr && !passErr;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setAlert({ message: '', type: 'error' });
    setLoading(true);

    try {
      // Handle "Remember Me"
      if (rememberMe) {
        localStorage.setItem('civic_ai_remember_email', email);
      } else {
        localStorage.removeItem('civic_ai_remember_email');
      }

      setShowLogoTransition(true);
      await login(email, password);
    } catch (err: any) {
      setShowLogoTransition(false);
      const msg = err.message || 'Login failed. Please check your credentials.';
      // Map Firebase error codes to friendly messages
      if (msg.includes('invalid-credential') || msg.includes('user-not-found') || msg.includes('wrong-password')) {
        setAlert({ message: 'Incorrect email or password. Please try again.', type: 'error' });
      } else if (msg.includes('too-many-requests')) {
        setAlert({ message: 'Too many failed attempts. Please wait a moment.', type: 'error' });
      } else {
        setAlert({ message: msg, type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAlert({ message: '', type: 'error' });
    setGoogleLoading(true);
    try {
      setShowLogoTransition(true);
      await loginWithGoogle();
    } catch (err: any) {
      setShowLogoTransition(false);
      setAlert({ message: err.message || 'Google sign-in failed.', type: 'error' });
    } finally {
      setGoogleLoading(false);
    }
  };

  if (showLogoTransition) {
    return (
      <CinematicTransition 
        onComplete={() => navigate('/', { replace: true })} 
        title="Authorizing Connection"
        subtitle="Verifying Secure Token Key"
      />
    );
  }

  return (
    <AuthLayout>
      <AuthCard>
        {/* Heading */}
        <div className="mb-7">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sign in to your CivicAI account to continue.
          </p>
        </div>

        {/* Alert */}
        <div className="mb-4">
          <AuthAlert message={alert.message} type={alert.type} />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={val => { setEmail(val); setErrors(e => ({ ...e, email: '' })); }}
            placeholder="you@example.com"
            icon={<Mail className="w-4 h-4" />}
            error={errors.email}
            autoComplete="email"
            required
          />
          <div>
            <AuthInput
              id="login-password"
              label="Password"
              type="password"
              value={password}
              onChange={val => { setPassword(val); setErrors(e => ({ ...e, password: '' })); }}
              placeholder="••••••••"
              icon={<Lock className="w-4 h-4" />}
              error={errors.password}
              autoComplete="current-password"
              required
            />
          </div>

          {/* Remember Me + Forgot Password */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded accent-brand-blue-500 cursor-pointer"
              />
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-brand-blue-500 hover:text-brand-blue-600 font-semibold hover:underline transition"
            >
              Forgot password?
            </Link>
          </div>

          <AuthButton type="submit" loading={loading} icon={<ArrowRight className="w-4 h-4" />}>
            Sign In
          </AuthButton>
        </form>

        {/* Google Sign-In */}
        <AuthDivider />
        <GoogleButton onClick={handleGoogleLogin} loading={googleLoading} />

        {/* Sign Up link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-blue-500 font-semibold hover:underline">
            Create account
          </Link>
        </p>

        {/* Demo credentials box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800"
        >
          <p className="text-[10px] font-bold text-brand-blue-500 uppercase tracking-widest mb-2">
            🚀 Hackathon Demo Credentials
          </p>
          <div className="space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex justify-between items-center">
              <span className="text-[10px] bg-brand-blue-500/10 text-brand-blue-500 px-2 py-0.5 rounded font-bold">Citizen</span>
              <span className="font-mono">likhith@gmail.com / password123</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-bold">Admin</span>
              <span className="font-mono">admin@civicai.gov / password123</span>
            </div>
          </div>
        </motion.div>
      </AuthCard>
    </AuthLayout>
  );
};

export default LoginPage;
