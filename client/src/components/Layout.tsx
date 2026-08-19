import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Map, 
  PlusCircle, 
  BarChart3, 
  ShieldAlert, 
  Settings, 
  LogOut, 
  Bell, 
  Moon, 
  Sun, 
  Menu, 
  X,
  User,
  Award,
  TrendingUp
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Stateful notification system with localStorage cache
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    title: string;
    desc: string;
    type: 'accepted' | 'assigned' | 'status_changed' | 'resolved' | 'nearby';
    read: boolean;
    time: string;
  }>>(() => {
    const cached = localStorage.getItem('civic_ai_notifications');
    if (cached) return JSON.parse(cached);
    return [
      { id: '1', title: "Issue Accepted", desc: "Your pothole report in Indiranagar Ward was reviewed and accepted.", type: 'accepted', read: false, time: "10m ago" },
      { id: '2', title: "Issue Assigned", desc: "BWSSB was assigned to resolve your water leakage report.", type: 'assigned', read: false, time: "2h ago" },
      { id: '3', title: "Status Changed", desc: "Road repair on 12th Main changed status to 'IN PROGRESS'.", type: 'status_changed', read: true, time: "1d ago" },
      { id: '4', title: "Resolved! 🎉", desc: "Streetlight outage in Ward 2 has been cleared and fixed.", type: 'resolved', read: true, time: "2d ago" }
    ];
  });

  // Persist notifications on update
  useEffect(() => {
    localStorage.setItem('civic_ai_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Request browser Notification permissions on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Expose global notification trigger for other pages (like Report / Vote / Admin status edits)
  useEffect(() => {
    (window as any).triggerCivicNotification = (title: string, desc: string, type: 'accepted' | 'assigned' | 'status_changed' | 'resolved' | 'nearby') => {
      const newNotif = {
        id: Math.random().toString(36).substring(2, 6),
        title,
        desc,
        type,
        read: false,
        time: 'Just now'
      };

      setNotifications(prev => [newNotif, ...prev]);

      // Trigger HTML5 Desktop Notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`CivicAI: ${title}`, {
          body: desc,
          icon: '/favicon.svg'
        });
      }
    };
  }, []);

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'AI Heatmap', icon: Map, path: '/heatmap' },
    { name: 'Report Issue', icon: PlusCircle, path: '/report' },
    { name: 'Accountability', icon: BarChart3, path: '/accountability' },
    { name: 'Analytics', icon: TrendingUp, path: '/analytics' },
    ...(user?.role === 'ADMIN' ? [{ name: 'Admin Portal', icon: ShieldAlert, path: '/admin' }] : []),
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/splash');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotifIconColor = (type: string) => {
    switch (type) {
      case 'resolved': return 'bg-emerald-500 text-white';
      case 'accepted': return 'bg-indigo-500 text-white';
      case 'assigned': return 'bg-amber-500 text-white';
      case 'status_changed': return 'bg-brand-blue-500 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl md:hidden cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <img src="/logo.jpg" alt="Logo" className="w-9 h-9 rounded-xl object-cover shadow" />
            <span className="font-bold text-xl tracking-tight">Civic<span className="text-brand-green-500 font-extrabold">AI</span></span>
          </div>
        </div>

        {/* Header Right */}
        <div className="flex items-center gap-4">
          
          {/* Light/Dark Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition cursor-pointer"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition relative cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-white dark:border-slate-900 animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Menu dropdown */}
            {notificationsOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setNotificationsOpen(false)} />
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-20 overflow-hidden">
                  <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <span className="font-extrabold text-sm">Notifications</span>
                    <div className="flex gap-2 text-xs">
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-brand-blue-500 hover:underline cursor-pointer font-semibold">
                          All Read
                        </button>
                      )}
                      <button onClick={clearAll} className="text-red-500 hover:underline cursor-pointer font-semibold">
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-150 dark:divide-slate-850">
                    {notifications.length === 0 ? (
                      <p className="text-center py-8 text-xs text-slate-450">No notifications in history.</p>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n.id} 
                          onClick={() => markRead(n.id)}
                          className={`p-4 text-xs transition cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex gap-3 ${!n.read ? 'bg-slate-50/50 dark:bg-slate-800/10 font-bold' : ''}`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${getNotifIconColor(n.type)}`} />
                          <div className="flex-1">
                            <div className="flex justify-between items-start gap-2 mb-0.5">
                              <span className="text-slate-800 dark:text-slate-200">{n.title}</span>
                              <span className="text-[9px] text-slate-400 font-mono whitespace-nowrap">{n.time}</span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 font-normal leading-relaxed">{n.desc}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Score & Badge */}
          {user && (
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3.5 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/50">
              <Award className="w-4 h-4 text-brand-green-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {user.points} pts
              </span>
              <span className="text-[10px] bg-brand-blue-500/10 text-brand-blue-500 px-2 py-0.5 rounded-full font-bold">
                {user.badge}
              </span>
            </div>
          )}

          {/* User Profile Avatar */}
          {user && (
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/settings')}>
              <img
                src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.displayName || '')}`}
                alt="Avatar"
                className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-700 object-cover"
              />
            </div>
          )}
        </div>
      </header>

      {/* App Frame */}
      <div className="flex-1 flex relative">
        
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col justify-between w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 shrink-0 min-h-[calc(100vh-73px)]">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-sm font-semibold rounded-2xl transition cursor-pointer ${
                    active 
                      ? 'bg-gradient-to-r from-brand-blue-500/10 to-brand-green-500/5 text-brand-blue-500 border-l-4 border-brand-blue-500' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${active ? 'text-brand-blue-500' : ''}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 text-sm font-semibold text-red-500 hover:bg-red-550/10 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl transition cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </aside>

        {/* Mobile Slide-out Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black z-40 md:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 bottom-0 left-0 w-72 bg-white dark:bg-slate-900 z-50 p-6 flex flex-col justify-between shadow-2xl md:hidden"
              >
                <div>
                  <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-2.5">
                      <img src="/logo.jpg" alt="Logo" className="w-8 h-8 rounded-xl object-cover shadow-sm" />
                      <span className="font-bold text-xl tracking-tight">Civic<span className="text-brand-green-500 font-extrabold">AI</span></span>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer">
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  {user && (
                    <div className="mb-6 p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/50 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <img 
                          src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.displayName || '')}`} 
                          alt="Avatar" 
                          className="w-10 h-10 rounded-full border" 
                        />
                        <div>
                          <div className="font-bold text-sm truncate max-w-[150px]">{user.displayName}</div>
                          <div className="text-[10px] text-slate-400 uppercase tracking-wider">{user.role} Profile</div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700">
                        <span className="text-xs text-slate-500">Points:</span>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{user.points} pts</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-500">Badge:</span>
                        <span className="text-[10px] bg-brand-blue-500/10 text-brand-blue-500 px-2 py-0.5 rounded-full font-bold">{user.badge}</span>
                      </div>
                    </div>
                  )}

                  <nav className="space-y-1">
                    {menuItems.map((item) => {
                      const active = location.pathname === item.path;
                      return (
                        <button
                          key={item.name}
                          onClick={() => {
                            navigate(item.path);
                            setSidebarOpen(false);
                          }}
                          className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-sm font-semibold rounded-2xl transition cursor-pointer ${
                            active 
                              ? 'bg-gradient-to-r from-brand-blue-500/10 to-brand-green-500/5 text-brand-blue-500' 
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <item.icon className="w-5 h-5" />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3.5 px-4 py-3.5 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl transition cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Core Main View */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full pb-24 md:pb-8">
          {children}
        </main>

        {/* Mobile Navigation Footer Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 backdrop-blur-md flex justify-around py-3 px-2 shadow-2xl">
          {menuItems.slice(0, 4).map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 cursor-pointer transition ${active ? 'text-brand-blue-500 scale-105' : 'text-slate-400 dark:text-slate-500'}`}
              >
                <item.icon className="w-5.5 h-5.5" />
                <span className="text-[10px] font-semibold">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Layout;
