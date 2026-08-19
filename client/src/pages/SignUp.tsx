import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ArrowRight, CheckCircle } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthCard from '../components/auth/AuthCard';
import AuthInput from '../components/auth/AuthInput';
import AuthButton from '../components/auth/AuthButton';
import AuthDivider from '../components/auth/AuthDivider';
import AuthAlert from '../components/auth/AuthAlert';
import GoogleButton from '../components/auth/GoogleButton';
import PasswordStrength from '../components/auth/PasswordStrength';
import CinematicTransition from '../components/auth/CinematicTransition';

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

const validateName = (name: string) => {
  if (!name) return 'Full name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return '';
};

const SignUpPage: React.FC = () => {
  const { signUp, loginWithGoogle, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errors, setErrors] = useState({ fullName: '', email: '', password: '', confirmPassword: '', terms: '' });
  const [alert, setAlert] = useState({ message: '', type: 'error' as 'error' | 'success' | 'info' });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showLogoTransition, setShowLogoTransition] = useState(false);



  const validate = () => {
    const nameErr = validateName(fullName);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    let confirmErr = '';
    let termsErr = '';

    if (!confirmPassword) {
      confirmErr = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      confirmErr = 'Passwords do not match';
    }

    if (!agreeTerms) {
      termsErr = 'You must accept the terms to continue';
    }

    setErrors({ fullName: nameErr, email: emailErr, password: passErr, confirmPassword: confirmErr, terms: termsErr });
    return !nameErr && !emailErr && !passErr && !confirmErr && !termsErr;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setAlert({ message: '', type: 'error' });
    setLoading(true);

    try {
      setShowLogoTransition(true);
      await signUp(email, password, fullName);
    } catch (err: any) {
      setShowLogoTransition(false);
      const msg = err.message || 'Sign up failed.';
      if (msg.includes('already') || msg.includes('email-already-in-use')) {
        setAlert({ message: 'An account with this email already exists. Try signing in instead.', type: 'error' });
      } else if (msg.includes('weak-password')) {
        setAlert({ message: 'Password is too weak. Use at least 6 characters.', type: 'error' });
      } else {
        setAlert({ message: msg, type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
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
        title="Creating Citizen Profile"
        subtitle="Initializing Account Security Keys"
      />
    );
  }

  return (
    <AuthLayout>
      <AuthCard>
        {/* Heading */}
        <div className="mb-7">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Create your account
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Join thousands of citizens making their city better.
          </p>
        </div>

        {/* Alert */}
        <div className="mb-4">
          <AuthAlert message={alert.message} type={alert.type} />
        </div>

        {/* Google sign-up first (higher conversion) */}
        <GoogleButton onClick={handleGoogleSignUp} loading={googleLoading} label="Sign up with Google" />

        <AuthDivider label="or sign up with email" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="signup-name"
            label="Full Name"
            type="text"
            value={fullName}
            onChange={val => { setFullName(val); setErrors(e => ({ ...e, fullName: '' })); }}
            placeholder="John Doe"
            icon={<User className="w-4 h-4" />}
            error={errors.fullName}
            autoComplete="name"
            required
          />

          <AuthInput
            id="signup-email"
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
              id="signup-password"
              label="Password"
              type="password"
              value={password}
              onChange={val => { setPassword(val); setErrors(e => ({ ...e, password: '' })); }}
              placeholder="Min. 6 characters"
              icon={<Lock className="w-4 h-4" />}
              error={errors.password}
              autoComplete="new-password"
              required
            />
            <PasswordStrength password={password} />
          </div>

          <AuthInput
            id="signup-confirm"
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={val => { setConfirmPassword(val); setErrors(e => ({ ...e, confirmPassword: '' })); }}
            placeholder="Re-enter your password"
            icon={<Lock className="w-4 h-4" />}
            error={errors.confirmPassword}
            autoComplete="new-password"
            required
          />

          {/* Terms checkbox */}
          <div className="space-y-1">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={e => { setAgreeTerms(e.target.checked); setErrors(er => ({ ...er, terms: '' })); }}
                className="w-4 h-4 rounded accent-brand-blue-500 mt-0.5 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                I agree to CivicAI's{' '}
                <span className="text-brand-blue-500 font-semibold cursor-pointer hover:underline">Terms of Service</span> and{' '}
                <span className="text-brand-blue-500 font-semibold cursor-pointer hover:underline">Privacy Policy</span>
              </span>
            </label>
            {errors.terms && (
              <p className="text-xs text-red-500 pl-6">⚠ {errors.terms}</p>
            )}
          </div>

          <AuthButton type="submit" loading={loading} icon={<ArrowRight className="w-4 h-4" />}>
            Create Account
          </AuthButton>
        </form>

        {/* Sign In link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-blue-500 font-semibold hover:underline">
            Sign in
          </Link>
        </p>

        {/* Benefits */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { icon: '🏆', label: 'Earn Badges' },
            { icon: '📊', label: 'Track Issues' },
            { icon: '🗺️', label: 'Live Maps' },
          ].map(item => (
            <div key={item.label} className="text-center p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-lg block">{item.icon}</span>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 block">{item.label}</span>
            </div>
          ))}
        </div>
      </AuthCard>
    </AuthLayout>
  );
};

export default SignUpPage;
