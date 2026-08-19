import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { APIReport, AnalyticsSummary } from '../services/api';
import { 
  Search, 
  MapPin, 
  ThumbsUp, 
  MessageSquare, 
  AlertTriangle, 
  TrendingUp, 
  Plus, 
  Filter, 
  ArrowRight,
  Loader
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon asset mapping in Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reports, setReports] = useState<APIReport[]>([]);
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = [
    { name: 'Roads & Infrastructure', icon: '🛣️', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { name: 'Water & Sewage', icon: '🚰', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
    { name: 'Electricity & Lighting', icon: '💡', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    { name: 'Garbage & Sanitation', icon: '🗑️', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { name: 'Traffic & Transport', icon: '🚦', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { name: 'Public Health', icon: '🏥', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  ];

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [reportsData, statsData] = await Promise.all([
        api.getReports({
          category: activeCategory || undefined,
          search: search || undefined
        }),
        api.getAnalyticsSummary()
      ]);
      setReports(reportsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to fetch dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboardData();
  };

  const handleVote = async (e: React.MouseEvent, reportId: string) => {
    e.stopPropagation(); // Avoid navigating to details
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await api.vote(user.token, reportId, 'upvote');
      
      // Update local upvote count optimistically
      setReports(reports.map(r => {
        if (r.id === reportId) {
          const isUpvoted = r.currentUserVote === 'upvote';
          return {
            ...r,
            currentUserVote: isUpvoted ? null : 'upvote',
            upvotesCount: isUpvoted ? r.upvotesCount - 1 : r.upvotesCount + 1
          };
        }
        return r;
      }));
    } catch (err) {
      console.error('Failed to cast vote:', err);
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'HIGH': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'MEDIUM': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'RESOLVED': return 'bg-emerald-500 text-white';
      case 'IN_PROGRESS': return 'bg-brand-blue-500 text-white';
      case 'UNDER_REVIEW': return 'bg-indigo-500 text-white';
      case 'INVALID': return 'bg-red-500 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Citizen Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Welcome to CivicAI. Explore, report, and vote on local community issues.</p>
        </div>
        <form onSubmit={handleSearchSubmit} className="w-full md:w-auto flex gap-2">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-blue-500 text-sm"
            />
          </div>
          <button 
            type="submit"
            className="px-4 bg-brand-blue-500 hover:bg-brand-blue-600 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
          >
            Find
          </button>
        </form>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reports</span>
            <div className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">{stats.summary.total}</div>
            <div className="text-[10px] text-slate-400 mt-1">Across all municipal wards</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">In Progress</span>
              <span className="w-2 h-2 rounded-full bg-brand-blue-500 animate-pulse" />
            </div>
            <div className="text-3xl font-extrabold text-brand-blue-500 mt-2">{stats.summary.inProgress}</div>
            <div className="text-[10px] text-slate-400 mt-1">Currently being worked on</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolved</span>
            <div className="text-3xl font-extrabold text-brand-green-500 mt-2">{stats.summary.resolved}</div>
            <div className="text-[10px] text-slate-400 mt-1">Marked completed by Officers</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Critical</span>
              <AlertTriangle className="w-4 h-4 text-red-500 animate-bounce" />
            </div>
            <div className="text-3xl font-extrabold text-red-500 mt-2">{stats.summary.critical}</div>
            <div className="text-[10px] text-slate-400 mt-1">High danger alerts</div>
          </div>
        </div>
      )}

      {/* Category Filters Horizontal Row */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-lg">Category Filters</h3>
            <p className="text-xs text-slate-400">Filter issues below by tapping standard categories.</p>
          </div>
          <button
            onClick={() => navigate('/report')}
            className="py-2.5 px-5 bg-gradient-to-r from-brand-blue-500 to-brand-green-500 hover:from-brand-blue-600 hover:to-brand-green-600 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98] transition cursor-pointer text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Report New Issue</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setActiveCategory(null)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-semibold transition cursor-pointer ${
              activeCategory === null
                ? 'bg-brand-blue-500/10 border-brand-blue-500 text-brand-blue-500'
                : 'border-slate-200 dark:border-slate-805 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <span>🌍 All Categories</span>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded-full text-slate-400 font-bold">{reports.length}</span>
          </button>
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(isSelected ? null : cat.name)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-semibold transition cursor-pointer ${
                  isSelected
                    ? 'bg-brand-blue-500/10 border-brand-blue-500 text-brand-blue-500'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>{cat.icon} {cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-width Centered Map Preview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm w-full">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="font-bold text-lg">AI Heatmap Preview</h3>
            <p className="text-xs text-slate-400">Click a pin to view report details. Visited hotspots from here.</p>
          </div>
          <button
            onClick={() => navigate('/heatmap')}
            className="text-xs text-brand-blue-500 hover:underline flex items-center gap-1 font-bold"
          >
            <span>Fullscreen Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="h-[450px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative">
          <MapContainer center={[12.9716, 77.6410]} zoom={12} scrollWheelZoom={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {reports.map((report) => (
              <Marker key={report.id} position={[report.latitude, report.longitude]}>
                <Popup>
                  <div className="p-1">
                    <h4 className="font-bold text-xs leading-tight mb-1">{report.title}</h4>
                    <p className="text-[10px] text-slate-400 mb-1">{report.category}</p>
                    <button
                      onClick={() => navigate(`/issue/${report.id}`)}
                      className="text-[10px] text-brand-blue-500 hover:underline font-semibold block mt-1 cursor-pointer"
                    >
                      Inspect Details
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Main Reports feed */}
      <div className="space-y-4">
        <h3 className="font-bold text-xl">Recent Reports</h3>

        {loading ? (
          <div className="flex justify-center items-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <Loader className="w-8 h-8 text-brand-blue-500 animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400">
            <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No civic complaints found matching the criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((report) => (
              <div
                key={report.id}
                onClick={() => navigate(`/issue/${report.id}`)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Photo + Details header */}
                  <div className="flex gap-4">
                    <img
                      src={report.imageUrl}
                      alt={report.title}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 border dark:border-slate-800"
                    />
                    <div className="space-y-1 overflow-hidden">
                      <span className="text-[10px] font-bold text-brand-blue-500 tracking-wider uppercase">{report.category}</span>
                      <h4 className="font-bold text-base leading-snug truncate text-slate-800 dark:text-slate-100">{report.title}</h4>
                      <p className="text-xs text-slate-400 truncate">{report.description}</p>
                    </div>
                  </div>

                  {/* Ward details */}
                  <div className="mt-3 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-brand-green-500" />
                    <span>{report.ward.name}</span>
                  </div>
                </div>

                {/* Badges footer */}
                <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                  <div className="flex gap-2">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${getSeverityBadgeColor(report.severity)}`}>
                      {report.severity}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadgeColor(report.status)}`}>
                      {report.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  {/* Vote button */}
                  <button
                    onClick={(e) => handleVote(e, report.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition cursor-pointer ${
                      report.currentUserVote === 'upvote'
                        ? 'bg-brand-blue-500 text-white border-brand-blue-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{report.upvotesCount} upvotes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
