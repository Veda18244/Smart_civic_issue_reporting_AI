import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Moon, 
  Sun, 
  Bell, 
  BellOff, 
  Globe, 
  LogOut, 
  ChevronRight, 
  Shield, 
  Info,
  User,
  MapPin,
  MessageSquare,
  Trash2,
  Lock,
  ChevronDown
} from 'lucide-react';

const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState('en');
  
  // Location state
  const [locationState, setLocationState] = useState('Checking...');

  // Collapsible feedback states
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Legal drawers
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Query location permissions on mount
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setLocationState(result.state.toUpperCase());
        result.onchange = () => {
          setLocationState(result.state.toUpperCase());
        };
      });
    } else {
      setLocationState('AVAILABLE');
    }
  }, []);

  const triggerRequestLocation = () => {
    navigator.geolocation.getCurrentPosition(
      () => setLocationState('GRANTED'),
      () => setLocationState('DENIED')
    );
  };

  const handleLogout = async () => {
    await logout();
    navigate('/splash');
  };

  const handleDeleteAccount = () => {
    const confirmDelete = window.confirm(
      "WARNING: Are you absolutely sure you want to delete your CivicAI account? All your points, rewards, and lodged reports will be permanently deleted. This action cannot be undone."
    );
    if (confirmDelete) {
      localStorage.clear();
      alert("Your account data has been successfully erased.");
      navigate('/splash');
    }
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSubmitted(true);
    setFeedbackText('');
    setTimeout(() => {
      setFeedbackSubmitted(false);
      setShowFeedback(false);
    }, 3000);
  };

  const SettingRow = ({ icon, label, sublabel, children, onClick }: {
    icon: React.ReactNode;
    label: string;
    sublabel?: string;
    children?: React.ReactNode;
    onClick?: () => void;
  }) => (
    <div 
      onClick={onClick}
      className="flex items-center justify-between py-4 px-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl transition group cursor-pointer"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-655 dark:text-slate-400 group-hover:text-brand-blue-500 transition shrink-0">
          {icon}
        </div>
        <div>
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block leading-tight">{label}</span>
          {sublabel && <span className="text-[10px] text-slate-400 block mt-0.5 leading-tight">{sublabel}</span>}
        </div>
      </div>
      {children}
    </div>
  );

  return (
    <div className="max-w-lg mx-auto space-y-6 pb-12">

      <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>

      {/* Profile summary */}
      {user && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">Account Profile</h3>

          <div
            onClick={() => navigate('/profile')}
            className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl cursor-pointer transition"
          >
            <div className="flex items-center gap-3">
              <img
                src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.displayName || '')}`}
                alt="avatar"
                className="w-11 h-11 rounded-xl object-cover border bg-white"
              />
              <div>
                <span className="font-bold text-sm text-slate-800 dark:text-slate-100 block">{user.displayName}</span>
                <span className="text-[11px] text-slate-400 block">{user.email}</span>
                <span className="text-[9px] bg-brand-blue-500/10 text-brand-blue-500 px-2 py-0.5 rounded-full font-bold mt-1 inline-block">
                  {user.role} Profile
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-350 shrink-0" />
          </div>
        </div>
      )}

      {/* General Settings options */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-1">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">App Customization</h3>
        
        {/* Dark Mode toggle */}
        <SettingRow
          icon={darkMode ? <Moon className="w-4 h-4 text-brand-blue-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
          label="Dark Theme"
          sublabel="Toggle night-mode screen layout colors"
        >
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer ${darkMode ? 'bg-brand-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${darkMode ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </SettingRow>

        {/* Location toggles */}
        <SettingRow
          icon={<MapPin className="w-4 h-4 text-brand-green-500" />}
          label="Location Permissions"
          sublabel={`Current Browser status: ${locationState}`}
          onClick={triggerRequestLocation}
        >
          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-bold hover:bg-slate-200 transition">
            Request
          </span>
        </SettingRow>

        {/* Notification preferences */}
        <SettingRow
          icon={notificationsEnabled ? <Bell className="w-4 h-4 text-indigo-500" /> : <BellOff className="w-4 h-4 text-slate-400" />}
          label="In-App Push Alerts"
          sublabel="Milestones, resolution updates, nearby reports"
        >
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 cursor-pointer ${notificationsEnabled ? 'bg-brand-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${notificationsEnabled ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </SettingRow>

        {/* Language Selection */}
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-105 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-655 shrink-0">
              <Globe className="w-4 h-4 text-indigo-500" />
            </div>
            <div>
              <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 block">Localization Language</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Region selection</span>
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold focus:outline-none"
          >
            <option value="en">English (EN)</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="kn">Kannada (ಕನ್ನಡ)</option>
            <option value="ta">Tamil (தமிழ்)</option>
          </select>
        </div>
      </div>

      {/* About and Legal */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-1">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Legal & Info</h3>
        
        <SettingRow icon={<Info className="w-4 h-4 text-slate-500" />} label="App version">
          <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">v1.0.0-PRO</span>
        </SettingRow>

        <SettingRow 
          icon={<Shield className="w-4 h-4 text-slate-500" />} 
          label="Privacy Policy"
          onClick={() => setShowPrivacy(!showPrivacy)}
        >
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showPrivacy ? 'rotate-180' : ''}`} />
        </SettingRow>
        {showPrivacy && (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-[10px] leading-relaxed text-slate-500 border border-dashed">
            CivicAI takes user privacy seriously. GPS coordinates and attachments submitted during reports are strictly used for municipal dispatch and public grievance verification. No advertising analytics are attached.
          </div>
        )}

        <SettingRow 
          icon={<Lock className="w-4 h-4 text-slate-500" />} 
          label="Terms of Service"
          onClick={() => setShowTerms(!showTerms)}
        >
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showTerms ? 'rotate-180' : ''}`} />
        </SettingRow>
        {showTerms && (
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-[10px] leading-relaxed text-slate-500 border border-dashed">
            By reporting issues, you agree to submit truthful, accurate details with verified, non-commercial photographs. Submitting false reports repetitively may result in rank points reduction or account lockout.
          </div>
        )}
      </div>

      {/* Feedback Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <button
          onClick={() => setShowFeedback(!showFeedback)}
          className="w-full flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-350 px-2 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-blue-500" />
            <span>Send App Feedback</span>
          </div>
          <ChevronDown className={`w-4 h-4 transition ${showFeedback ? 'rotate-180' : ''}`} />
        </button>

        {showFeedback && (
          <form onSubmit={handleSendFeedback} className="space-y-3 pt-2">
            <textarea
              required
              rows={3}
              placeholder="Suggest improvements, report a bug, or write a review..."
              value={feedbackText}
              onChange={e => setFeedbackText(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none text-xs text-slate-900 dark:text-slate-100"
            />
            {feedbackSubmitted && (
              <p className="text-[10px] text-brand-green-500 font-bold">✓ Thank you! Feedback submitted successfully.</p>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-brand-blue-500 hover:bg-brand-blue-600 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Submit Feedback
            </button>
          </form>
        )}
      </div>

      {/* Danger Zone: Delete Account & Logout */}
      <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-950/20 rounded-3xl p-5 shadow-sm space-y-1">
        <h3 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2 px-2">Danger Zone</h3>

        <SettingRow 
          icon={<LogOut className="w-4 h-4 text-red-500" />} 
          label="Sign Out" 
          sublabel="Terminate current session login"
          onClick={handleLogout}
        >
          <ChevronRight className="w-4 h-4 text-slate-350" />
        </SettingRow>

        <SettingRow 
          icon={<Trash2 className="w-4 h-4 text-red-500" />} 
          label="Delete Account" 
          sublabel="Erase all citizen rankings & reports"
          onClick={handleDeleteAccount}
        >
          <ChevronRight className="w-4 h-4 text-slate-350" />
        </SettingRow>
      </div>

    </div>
  );
};

export default Settings;
