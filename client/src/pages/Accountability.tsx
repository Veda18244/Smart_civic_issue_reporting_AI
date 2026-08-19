import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { WardStat, APIReport } from '../services/api';
import { 
  Building, 
  MapPin, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Percent, 
  Phone, 
  Users,
  Loader,
  ArrowRight,
  TrendingUp,
  Award,
  Zap,
  ShieldAlert,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom Leaflet marker for Wards
const wardMarkerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [20, 32],
  iconAnchor: [10, 32],
});

// Map controller sub-component to pan to selected ward coordinates
const MapPanController: React.FC<{ center?: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 13, { animate: true, duration: 1 });
    }
  }, [center, map]);
  return null;
};

const Accountability: React.FC = () => {
  const navigate = useNavigate();

  const [wards, setWards] = useState<WardStat[]>([]);
  const [reports, setReports] = useState<APIReport[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selected ward filter for lists
  const [selectedWardId, setSelectedWardId] = useState<string | null>(null);

  // Mock coordinates for Wards to render on the mini map
  const wardLocations: Record<string, [number, number]> = {
    'ward-1': [12.9716, 77.6408], // Indiranagar
    'ward-2': [12.9885, 77.5946], // Vasanth Nagar
    'default': [12.9716, 77.5946]
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [wardStats, reportsData] = await Promise.all([
        api.getWardAccountability(),
        api.getReports()
      ]);
      setWards(wardStats);
      setReports(reportsData);
      
      // Default to select first ward if available
      if (wardStats.length > 0) {
        setSelectedWardId(wardStats[0].id);
      }
    } catch (err) {
      console.warn('Failed to load live accountability stats, loading mock fallbacks.', err);
      // Fallbacks
      const mockWards = [
        { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP Public Works Department', totalIssues: 12, pendingIssues: 4, resolvedIssues: 8, criticalIssues: 2, resolutionRate: 66 },
        { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BESCOM Electricity Board', totalIssues: 16, pendingIssues: 8, resolvedIssues: 8, criticalIssues: 3, resolutionRate: 50 }
      ];
      setWards(mockWards);
      setSelectedWardId(mockWards[0].id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const getFilteredReports = () => {
    if (!selectedWardId) return [];
    return reports.filter(r => r.wardId === selectedWardId);
  };

  const selectedWard = wards.find(w => w.id === selectedWardId);
  const filteredReports = getFilteredReports();

  const getProgressColor = (rate: number) => {
    if (rate >= 75) return 'bg-brand-green-500';
    if (rate >= 50) return 'bg-brand-blue-500';
    if (rate >= 30) return 'bg-amber-500';
    return 'bg-red-500';
  };

  // Mock Average Resolution time calculation
  const getAverageResolutionTime = (wardId: string) => {
    switch (wardId) {
      case 'ward-1': return '3.2 Days';
      case 'ward-2': return '4.8 Days';
      default: return '4.1 Days';
    }
  };

  // Department performance metrics calculation
  const departmentStats = [
    { name: 'BBMP Solid Waste Management', resolved: 14, pending: 3, rate: 82, color: 'from-brand-green-400 to-emerald-600' },
    { name: 'BESCOM Electricity Board', resolved: 12, pending: 5, rate: 70, color: 'from-amber-400 to-orange-500' },
    { name: 'BBMP Public Works Department', resolved: 9, pending: 6, rate: 60, color: 'from-brand-blue-400 to-indigo-500' },
    { name: 'BWSSB Water & Sewage', resolved: 6, pending: 8, rate: 42, color: 'from-red-400 to-rose-600' }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <Loader className="w-10 h-10 text-brand-blue-500 animate-spin" />
      </div>
    );
  }

  const selectedCoords = selectedWardId ? (wardLocations[selectedWardId] || wardLocations['default']) : wardLocations['default'];

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-start flex-col sm:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Public Accountability Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor constituency metrics. Track the grievance speed, MLA scorecards, and corporator resolution records.
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Live Stats</span>
        </button>
      </div>

      {/* Ward Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {wards.map((ward) => {
          const isSelected = selectedWardId === ward.id;
          return (
            <div
              key={ward.id}
              onClick={() => setSelectedWardId(ward.id)}
              className={`p-6 rounded-3xl border transition duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-brand-blue-500 ring-2 ring-brand-blue-500/10 shadow-lg shadow-brand-blue-500/5'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-350'
              }`}
            >
              {/* Top highlight bar */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${getProgressColor(ward.resolutionRate)}`} />

              <div className="space-y-4 pt-1">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                      {ward.constituency}
                    </span>
                    <h3 className="font-extrabold text-lg text-slate-800 dark:text-slate-100 mt-1">{ward.name}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-semibold">Resolution Rate</span>
                    <span className={`text-base font-extrabold ${
                      ward.resolutionRate >= 75 ? 'text-brand-green-500' :
                      ward.resolutionRate >= 50 ? 'text-brand-blue-500' : 'text-amber-500'
                    }`}>{ward.resolutionRate}%</span>
                  </div>
                </div>

                {/* Info block */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border dark:border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 block">MLA</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{ward.mlaName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Corporator</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{ward.councillorName}</span>
                  </div>
                </div>

                {/* Score bar */}
                <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/40">
                  <span>Issues: <strong>{ward.totalIssues}</strong></span>
                  <span>Avg Speed: <strong>{getAverageResolutionTime(ward.id)}</strong></span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ward details inspection panel */}
      {selectedWard && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Ward Details Card */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            
            <div className="space-y-1">
              <span className="text-[9px] bg-brand-blue-500/10 text-brand-blue-500 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                Ward Grievance Inspection
              </span>
              <h3 className="font-extrabold text-xl pt-2">{selectedWard.name}</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-brand-blue-500" />
                <span>Primary Agency: {selectedWard.responsibleDepartment}</span>
              </p>
            </div>

            {/* Resolution Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold">Resolution Performance:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{selectedWard.resolutionRate}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border dark:border-slate-800">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${getProgressColor(selectedWard.resolutionRate)}`}
                  style={{ width: `${selectedWard.resolutionRate}%` }}
                />
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border text-center">
                <CheckCircle className="w-5 h-5 text-brand-green-500 mx-auto mb-1.5" />
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Resolved</span>
                <span className="font-extrabold text-base text-slate-800 dark:text-slate-200">{selectedWard.resolvedIssues}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border text-center">
                <Clock className="w-5 h-5 text-brand-blue-500 mx-auto mb-1.5" />
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pending</span>
                <span className="font-extrabold text-base text-slate-800 dark:text-slate-200">{selectedWard.pendingIssues}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border text-center col-span-2 flex justify-between items-center px-4">
                <div className="flex items-center gap-1.5 text-xs">
                  <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider">Avg Response Speed</span>
                </div>
                <span className="font-extrabold text-sm text-slate-700 dark:text-slate-400">{getAverageResolutionTime(selectedWard.id)}</span>
              </div>
            </div>

            {/* Mini Ward map */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ward Location:</span>
              <div className="h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative z-10">
                <MapContainer center={selectedCoords} zoom={13} scrollWheelZoom={false}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapPanController center={selectedCoords} />
                  <Marker position={selectedCoords} icon={wardMarkerIcon} />
                </MapContainer>
              </div>
            </div>

            {/* Representative details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800 text-xs space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b pb-1.5">Ward Representative Scores:</span>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block">MLA ({selectedWard.constituency}):</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{selectedWard.mlaName}</span>
                  </div>
                  <button className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-brand-blue-500/10 text-slate-600 hover:text-brand-blue-500 rounded-lg cursor-pointer transition">
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Councillor (Corporator):</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">{selectedWard.councillorName}</span>
                  </div>
                  <button className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-brand-blue-500/10 text-slate-600 hover:text-brand-blue-500 rounded-lg cursor-pointer transition">
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Ward Complaints List Column */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
              Complaints logged in {selectedWard.name} ({filteredReports.length})
            </h3>
            
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {filteredReports.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30 animate-bounce" />
                  <p className="text-xs">No active reports registered in this ward.</p>
                </div>
              ) : (
                filteredReports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => navigate(`/issue/${report.id}`)}
                    className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 hover:border-brand-blue-500 rounded-2xl flex items-center justify-between gap-4 cursor-pointer transition"
                  >
                    <div className="flex gap-3 overflow-hidden">
                      <img src={report.imageUrl} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0 border" />
                      <div className="overflow-hidden">
                        <span className="text-[9px] bg-slate-250 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          {report.category}
                        </span>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 leading-tight truncate mt-1">{report.title}</h4>
                        <span className="text-[9px] text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                        report.status === 'RESOLVED' ? 'bg-emerald-550 text-white bg-brand-green-500' :
                        report.status === 'IN_PROGRESS' ? 'bg-brand-blue-500 text-white' :
                        'bg-slate-400 text-white'
                      }`}>
                        {report.status.replace('_', ' ')}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard / Department Performance block */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Leaderboard panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Award className="w-5 h-5 text-amber-500" />
            <span>Leaderboard: Department Performance</span>
          </h3>
          <p className="text-xs text-slate-400">
            Compare resolution rates across civic agencies in Bengaluru.
          </p>

          <div className="space-y-4">
            {departmentStats.map((dept, index) => (
              <div key={dept.name} className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold ${
                      index === 0 ? 'bg-amber-100 text-amber-600' :
                      index === 1 ? 'bg-slate-100 text-slate-600' :
                      'bg-slate-50 text-slate-400'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{dept.name}</span>
                  </div>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{dept.rate}% resolved</span>
                </div>
                
                {/* CSS Responsive Bar Chart */}
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border dark:border-slate-800">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${dept.color}`}
                    style={{ width: `${dept.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Accountability Worst/Best score insight details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5 text-brand-green-500" />
            <span>Constituency Standings</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Top Area */}
            <div className="p-4 bg-emerald-500/5 border border-brand-green-500/10 rounded-2xl space-y-2">
              <span className="text-[10px] bg-brand-green-500/10 text-brand-green-500 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                Top Performing Area
              </span>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Indiranagar Ward</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Boasts a **66% resolution rate** this quarter with an average response speed of 3.2 days.
              </p>
            </div>

            {/* Worst Area */}
            <div className="p-4 bg-red-550/5 bg-red-500/5 border border-red-500/10 rounded-2xl space-y-2">
              <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                Needs Improvement
              </span>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Vasanth Nagar Ward</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Currently holding **50% resolution rate** with 3 unresolved critical hazards.
              </p>
            </div>

          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs space-y-2">
            <span className="font-bold text-slate-500 dark:text-slate-400 block">💡 Citizen Suggestion Box:</span>
            <p className="text-slate-500 leading-normal">
              High volume of street light complaints in Vasanth Nagar requires direct corporator attention. Use the **Report Issue** tool to escalate critical infrastructure concerns.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Accountability;
