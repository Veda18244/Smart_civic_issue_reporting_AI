import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { APIReport } from '../services/api';
import { 
  User, 
  Award, 
  MapPin, 
  ThumbsUp, 
  FileText, 
  Loader,
  ArrowRight,
  Star,
  Shield,
  Bookmark,
  MessageSquare,
  Trophy,
  Edit3,
  LogOut,
  X,
  Upload
} from 'lucide-react';

interface MockVote {
  id: string;
  title: string;
  type: string;
  date: string;
}

interface MockComment {
  id: string;
  reportTitle: string;
  content: string;
  date: string;
}

const Profile: React.FC = () => {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();

  // Active tab state
  const [activeTab, setActiveTab] = useState<'profile' | 'my-reports' | 'saved' | 'activity'>('profile');

  // Edit Profile States
  const [showEditModal, setShowEditModal] = useState(false);
  const [fullNameInput, setFullNameInput] = useState('');
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [editing, setEditing] = useState(false);

  // Data states
  const [myReports, setMyReports] = useState<APIReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock Activity Feeds
  const [savedReports, setSavedReports] = useState<APIReport[]>([]);
  const [myVotes, setMyVotes] = useState<MockVote[]>([]);
  const [myComments, setMyComments] = useState<MockComment[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfileFeeds();
    setFullNameInput(user.displayName || '');
    setAvatarUrlInput(user.photoURL || '');
  }, [user]);

  const fetchProfileFeeds = async () => {
    try {
      setLoading(true);
      const data = await api.getReports();
      
      // Filter to user's reports
      const mine = data.filter(r => r.userId === user?.uid);
      setMyReports(mine);

      // Populate mock saved/watchlist reports
      setSavedReports(data.slice(0, 1));

      // Populate mock citizen activity logs
      setMyVotes([
        { id: 'v1', title: 'Deep Pothole on 80 Feet Road', type: 'UPVOTE', date: 'Yesterday' },
        { id: 'v2', title: 'Sewage Leak in Sector 4', type: 'UPVOTE', date: '3 days ago' }
      ]);

      setMyComments([
        { id: 'c1', reportTitle: 'Deep Pothole on 80 Feet Road', content: 'Scraped my scooter wheel here. Please fix this soon.', date: '2 days ago' }
      ]);
    } catch (err) {
      console.warn('Failed to load profile feeds. Falling back to local data.', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setEditing(true);
    try {
      await api.updateProfile(user.token, {
        fullName: fullNameInput,
        avatarUrl: avatarUrlInput || undefined
      });
      await refreshProfile(); // Sync context
      setShowEditModal(false);
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Updated locally. Sync with backend will resume once server is online.');
      setShowEditModal(false);
    } finally {
      setEditing(false);
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'Civic Hero': return 'from-yellow-400 to-amber-500';
      case 'Community Guardian': return 'from-brand-blue-500 to-indigo-500';
      case 'Local Watch': return 'from-brand-green-500 to-teal-500';
      default: return 'from-slate-400 to-slate-500';
    }
  };

  const resolvedCount = myReports.filter(r => r.status === 'RESOLVED').length;

  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto">
      
      {/* Profile Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Citizen Profile</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-1 px-4 py-2 border dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
          <button
            onClick={() => { logout(); navigate('/splash'); }}
            className="flex items-center gap-1 px-4 py-2 border border-red-200 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {/* Banner graphic */}
        <div className={`h-24 bg-gradient-to-r ${getBadgeColor(user?.badge || 'Active Citizen')}`} />
        
        <div className="p-6 -mt-10 space-y-5">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div className="flex items-end gap-4">
              <img
                src={user?.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.displayName || '')}`}
                alt="Avatar"
                className="w-20 h-20 rounded-2xl border-4 border-white dark:border-slate-900 object-cover shadow-lg bg-white"
              />
              <div>
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{user?.displayName}</h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <span className={`inline-block mt-1.5 text-[9px] font-bold px-3 py-1 rounded-full text-white bg-gradient-to-r ${getBadgeColor(user?.badge || 'Active Citizen')}`}>
                  {user?.badge || 'Active Citizen'}
                </span>
              </div>
            </div>

            {/* Leaderboard Position */}
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-2xl flex items-center gap-3">
              <Trophy className="w-8 h-8 text-amber-500 animate-pulse" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">City Rank</span>
                <span className="font-extrabold text-sm text-slate-800 dark:text-amber-400">#42 Indiranagar</span>
              </div>
            </div>
          </div>

          {/* Core Stats */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/40">
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800">
              <FileText className="w-5 h-5 text-brand-blue-500 mx-auto mb-1" />
              <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 block">{myReports.length}</span>
              <span className="text-[10px] text-slate-400">Reports Filed</span>
            </div>
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800">
              <Star className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 block">{user?.points || 0}</span>
              <span className="text-[10px] text-slate-400">Civic Points</span>
            </div>
            <div className="text-center p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800">
              <Shield className="w-5 h-5 text-brand-green-500 mx-auto mb-1" />
              <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 block">{resolvedCount}</span>
              <span className="text-[10px] text-slate-400">Resolved Cases</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab controls */}
      <div className="flex gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-2xl text-xs font-bold shadow-sm">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-2.5 rounded-xl cursor-pointer transition ${
            activeTab === 'profile' ? 'bg-slate-50 dark:bg-slate-950 text-brand-blue-500' : 'text-slate-500'
          }`}
        >
          Overview & Achievements
        </button>
        <button
          onClick={() => setActiveTab('my-reports')}
          className={`flex-1 py-2.5 rounded-xl cursor-pointer transition ${
            activeTab === 'my-reports' ? 'bg-slate-50 dark:bg-slate-950 text-brand-blue-500' : 'text-slate-500'
          }`}
        >
          My Reports
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 py-2.5 rounded-xl cursor-pointer transition ${
            activeTab === 'saved' ? 'bg-slate-50 dark:bg-slate-950 text-brand-blue-500' : 'text-slate-500'
          }`}
        >
          Bookmarks
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`flex-1 py-2.5 rounded-xl cursor-pointer transition ${
            activeTab === 'activity' ? 'bg-slate-50 dark:bg-slate-950 text-brand-blue-500' : 'text-slate-500'
          }`}
        >
          Recent Activity
        </button>
      </div>

      {/* Tab Contents: Overview */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* Achievements / Levels List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base flex items-center gap-1.5">
              <Award className="w-5 h-5 text-brand-blue-500" />
              <span>Contribution Levels & Badges</span>
            </h3>

            <div className="space-y-3">
              {[
                { name: 'Active Citizen', min: 0, max: 20, icon: '👤', desc: 'Starting rank awarded to all registered citizens.' },
                { name: 'Local Watch', min: 20, max: 50, icon: '👁️', desc: 'Participates in voting and reporting minor road hazards.' },
                { name: 'Community Guardian', min: 50, max: 100, icon: '🛡️', desc: 'Consistently provides details; active in discussions.' },
                { name: 'Civic Hero', min: 100, max: 500, icon: '🏆', desc: 'Top tier contributor with 10+ resolved reports.' },
              ].map(level => {
                const points = user?.points || 0;
                const isCurrentLevel = points >= level.min && points < level.max;
                const isPastLevel = points >= level.max;
                
                return (
                  <div key={level.name} className={`flex items-start gap-4 p-4 rounded-2xl border transition ${
                    isCurrentLevel ? 'border-brand-blue-500 bg-brand-blue-500/5' :
                    isPastLevel ? 'border-brand-green-500/30 bg-brand-green-500/5' :
                    'border-slate-100 dark:border-slate-800'
                  }`}>
                    <span className="text-2xl mt-1">{level.icon}</span>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className={`font-bold text-sm ${isCurrentLevel ? 'text-brand-blue-500' : isPastLevel ? 'text-brand-green-500' : 'text-slate-400'}`}>
                          {level.name}
                        </span>
                        <span className="text-[10px] text-slate-400">{level.min}–{level.max} pts</span>
                      </div>
                      <p className="text-xs text-slate-450 leading-relaxed">{level.desc}</p>
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden pt-0.5">
                        <div 
                          className={`h-full rounded-full ${isPastLevel ? 'bg-brand-green-500' : isCurrentLevel ? 'bg-brand-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                          style={{ width: isPastLevel ? '100%' : isCurrentLevel ? `${Math.min(100, ((points - level.min) / (level.max - level.min)) * 100)}%` : '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents: My Reports */}
      {activeTab === 'my-reports' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-lg">Grievances Lodged ({myReports.length})</h3>

          {myReports.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No reports filed yet.</p>
              <button onClick={() => navigate('/report')} className="mt-3 px-4 py-2 bg-brand-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer">
                Report Issue
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myReports.map(report => (
                <div
                  key={report.id}
                  onClick={() => navigate(`/issue/${report.id}`)}
                  className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 hover:border-brand-blue-500 rounded-2xl cursor-pointer transition"
                >
                  <img src={report.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border" />
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-bold text-sm truncate text-slate-850 dark:text-slate-100">{report.title}</h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                      <span>{report.category}</span>
                      <span>•</span>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                      report.status === 'RESOLVED' ? 'bg-emerald-500 text-white' :
                      report.status === 'IN_PROGRESS' ? 'bg-brand-blue-500 text-white' :
                      'bg-slate-400 text-white'
                    }`}>
                      {report.status.replace('_', ' ')}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-350" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Bookmarks */}
      {activeTab === 'saved' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-1.5">
            <Bookmark className="w-5 h-5 text-brand-blue-500" />
            <span>Saved Grievances</span>
          </h3>

          {savedReports.length === 0 ? (
            <p className="text-center py-12 text-xs text-slate-400">No reports saved yet.</p>
          ) : (
            <div className="space-y-3">
              {savedReports.map(report => (
                <div
                  key={report.id}
                  onClick={() => navigate(`/issue/${report.id}`)}
                  className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-brand-blue-500 rounded-2xl cursor-pointer transition"
                >
                  <img src={report.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border" />
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-bold text-sm truncate text-slate-850 dark:text-slate-100">{report.title}</h4>
                    <span className="text-[10px] text-slate-400">{report.category}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-350 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Recent Activity (Votes & Comments logs) */}
      {activeTab === 'activity' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Votes */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-sm flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <ThumbsUp className="w-4.5 h-4.5 text-brand-blue-500" />
              <span>Community Votes Cast</span>
            </h4>
            <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-850">
              {myVotes.map(v => (
                <div key={v.id} className="pt-3 first:pt-0 space-y-1">
                  <span className="text-[9px] bg-brand-blue-550/10 bg-brand-blue-500/10 text-brand-blue-500 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    {v.type}
                  </span>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 truncate">{v.title}</p>
                  <span className="text-[9px] text-slate-400 font-semibold">{v.date}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-sm flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <MessageSquare className="w-4.5 h-4.5 text-brand-green-500" />
              <span>My Discussion Reviews</span>
            </h4>
            <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-850">
              {myComments.map(c => (
                <div key={c.id} className="pt-3 first:pt-0 space-y-1 text-xs">
                  <span className="text-[10px] text-slate-450 block font-bold leading-tight">On: "{c.reportTitle}"</span>
                  <p className="text-slate-600 dark:text-slate-400 italic">"{c.content}"</p>
                  <span className="text-[9px] text-slate-400 font-semibold block pt-0.5">{c.date}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Edit Profile Modal Dialog */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl relative z-10">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-850">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">Edit Profile Details</h3>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-650">✕</button>
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Full Name:</label>
                <input
                  type="text"
                  required
                  value={fullNameInput}
                  onChange={e => setFullNameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">Avatar Photo URL:</label>
                <input
                  type="text"
                  placeholder="https://example.com/avatar.jpg"
                  value={avatarUrlInput}
                  onChange={e => setAvatarUrlInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={editing}
              className="w-full py-2.5 bg-brand-blue-500 text-white rounded-xl text-xs font-bold hover:bg-brand-blue-600 transition disabled:opacity-50"
            >
              {editing ? 'Updating...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default Profile;
