import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { APIReport, WardStat } from '../services/api';
import { 
  Filter, 
  MapPin, 
  AlertTriangle, 
  Calendar, 
  CheckCircle,
  Eye,
  Loader,
  Navigation,
  RefreshCw,
  Building
} from 'lucide-react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Leaflet icon fixes
const userLocationIcon = L.divIcon({
  className: 'relative flex items-center justify-center',
  html: `
    <span className="absolute inline-flex h-6 w-6 animate-ping rounded-full bg-brand-blue-400 opacity-75"></span>
    <span className="relative inline-flex rounded-full h-4 w-4 bg-brand-blue-500 border-2 border-white shadow-md"></span>
  `,
  iconSize: [24, 24]
});

const reportPinIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface CoordinateCluster {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  reports: APIReport[];
}

// Sub-component to handle map centering and panning
const MapController: React.FC<{ center?: [number, number]; zoom?: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom(), { animate: true, duration: 1 });
    }
  }, [center, zoom, map]);
  return null;
};

const Heatmap: React.FC = () => {
  const navigate = useNavigate();

  const [reports, setReports] = useState<APIReport[]>([]);
  const [wards, setWards] = useState<WardStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCluster, setSelectedCluster] = useState<CoordinateCluster | null>(null);

  // Filters State
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [selectedWardId, setSelectedWardId] = useState('');
  const [timePeriod, setTimePeriod] = useState('all'); // all, week, month

  // Location tracking state
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]);
  const [mapZoom, setMapZoom] = useState(13);

  const categories = [
    'Roads & Infrastructure',
    'Water & Sewage',
    'Electricity & Lighting',
    'Garbage & Sanitation',
    'Traffic & Transport',
    'Public Health',
  ];

  // Fetch Wards list for filtering on mount
  useEffect(() => {
    const fetchWards = async () => {
      try {
        const data = await api.getWardAccountability();
        setWards(data);
      } catch (err) {
        console.warn('Failed to load wards. Offline fallback applied.', err);
        setWards([
          { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP PWD', totalIssues: 5, pendingIssues: 2, resolvedIssues: 3, criticalIssues: 1, resolutionRate: 60 },
          { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BESCOM', totalIssues: 7, pendingIssues: 3, resolvedIssues: 4, criticalIssues: 1, resolutionRate: 57 }
        ]);
      }
    };
    fetchWards();
    geolocateUser(false); // Silent geolocation on mount
  }, []);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      const data = await api.getReports({
        category: category || undefined,
        status: status || undefined,
      });

      let filteredData = [...data];

      // Filter by Ward
      if (selectedWardId) {
        filteredData = filteredData.filter(r => r.wardId === selectedWardId);
      }

      // Filter by Date
      if (timePeriod === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        filteredData = filteredData.filter(r => new Date(r.createdAt) >= oneWeekAgo);
      } else if (timePeriod === 'month') {
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        filteredData = filteredData.filter(r => new Date(r.createdAt) >= oneMonthAgo);
      }

      setReports(filteredData);
      setSelectedCluster(null);
    } catch (err) {
      console.error('Failed to load reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [category, status, selectedWardId, timePeriod]);

  // Request browser GPS position
  const geolocateUser = (pan = true) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserCoords([lat, lng]);
          if (pan) {
            setMapCenter([lat, lng]);
            setMapZoom(15);
          }
        },
        (err) => console.log('Location access denied.')
      );
    }
  };

  // Spatial clustering algorithm
  const generateClusters = (): CoordinateCluster[] => {
    const clusters: CoordinateCluster[] = [];
    const threshold = 0.005; // ~500 meters grid clustering margin

    reports.forEach((report) => {
      let matchedCluster = clusters.find(
        (c) =>
          Math.abs(c.latitude - report.latitude) < threshold &&
          Math.abs(c.longitude - report.longitude) < threshold
      );

      if (matchedCluster) {
        matchedCluster.count += 1;
        matchedCluster.reports.push(report);
      } else {
        clusters.push({
          id: `cluster-${report.id}`,
          latitude: report.latitude,
          longitude: report.longitude,
          count: 1,
          reports: [report],
        });
      }
    });

    return clusters;
  };

  const clusters = generateClusters();

  // Colors mapping (Green -> Yellow -> Orange -> Red)
  const getClusterColors = (count: number) => {
    if (count >= 4) {
      return { fillColor: '#ef4444', color: '#dc2626' }; // Red
    } else if (count === 3) {
      return { fillColor: '#f97316', color: '#ea580c' }; // Orange
    } else if (count === 2) {
      return { fillColor: '#eab308', color: '#ca8a04' }; // Yellow
    } else {
      return { fillColor: '#10b981', color: '#059669' }; // Green
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex justify-between items-start flex-col sm:flex-row gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">AI Heatmap</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Density distribution of community reports. Colors transition Green → Red based on issue volume.
          </p>
        </div>
        <button
          onClick={fetchReportsData}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Realtime</span>
        </button>
      </div>

      {/* Filters Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
          
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" />
            <span>Map Filters:</span>
          </span>

          {/* Ward Filter */}
          <div>
            <select
              value={selectedWardId}
              onChange={(e) => setSelectedWardId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs font-semibold"
            >
              <option value="">All Wards</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs font-semibold"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs font-semibold"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="INVALID">Invalid</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs font-semibold"
            >
              <option value="all">All Time</option>
              <option value="week">Past Week</option>
              <option value="month">Past Month</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Leaflet Map Card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm h-[520px] overflow-hidden relative">
          
          {loading && (
            <div className="absolute inset-0 bg-white/70 dark:bg-slate-950/70 z-50 flex items-center justify-center rounded-3xl">
              <Loader className="w-8 h-8 text-brand-blue-500 animate-spin" />
            </div>
          )}

          {/* Geolocation Pin HUD */}
          <button
            onClick={() => geolocateUser(true)}
            className="absolute bottom-6 right-6 z-[1000] p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl hover:bg-slate-50 text-brand-blue-500 transition cursor-pointer"
            title="Pan to current position"
          >
            <Navigation className="w-5 h-5 fill-brand-blue-500/20" />
          </button>
          
          <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Smooth Pan controller */}
            <MapController center={mapCenter} zoom={mapZoom} />

            {/* Current user geolocation indicator */}
            {userCoords && (
              <Marker position={userCoords} icon={userLocationIcon}>
                <Popup>You are here</Popup>
              </Marker>
            )}

            {/* Clusters overlay */}
            {clusters.map((cluster) => {
              const radiusSize = 160 + cluster.count * 90;

              // Generate heat intensity configurations
              // We render tight concentric circles to simulate sharper thermal signatures
              const getHeatLayers = (count: number) => {
                if (count >= 4) {
                  // Red Hotspot: Sharp Red Core -> Orange -> Yellow -> tight edge
                  return [
                    { radius: radiusSize * 1.0, color: '#ef4444', opacity: 0.18 },
                    { radius: radiusSize * 0.65, color: '#f97316', opacity: 0.38 },
                    { radius: radiusSize * 0.35, color: '#eab308', opacity: 0.62 },
                    { radius: radiusSize * 0.15, color: '#ef4444', opacity: 0.90 }
                  ];
                } else if (count === 3) {
                  // Orange Hotspot
                  return [
                    { radius: radiusSize * 0.9, color: '#f97316', opacity: 0.18 },
                    { radius: radiusSize * 0.55, color: '#eab308', opacity: 0.38 },
                    { radius: radiusSize * 0.25, color: '#f97316', opacity: 0.68 },
                    { radius: radiusSize * 0.1, color: '#ef4444', opacity: 0.90 }
                  ];
                } else if (count === 2) {
                  // Yellow Hotspot
                  return [
                    { radius: radiusSize * 0.8, color: '#eab308', opacity: 0.18 },
                    { radius: radiusSize * 0.45, color: '#eab308', opacity: 0.45 },
                    { radius: radiusSize * 0.18, color: '#ca8a04', opacity: 0.85 }
                  ];
                } else {
                  // Green Hotspot
                  return [
                    { radius: radiusSize * 0.7, color: '#10b981', opacity: 0.18 },
                    { radius: radiusSize * 0.4, color: '#10b981', opacity: 0.48 },
                    { radius: radiusSize * 0.15, color: '#059669', opacity: 0.85 }
                  ];
                }
              };

              const layers = getHeatLayers(cluster.count);

              return (
                <React.Fragment key={cluster.id}>
                  {/* Concentric rings to construct heat signature */}
                  {layers.map((layer, idx) => (
                    <Circle
                      key={`${cluster.id}-layer-${idx}`}
                      center={[cluster.latitude, cluster.longitude]}
                      radius={layer.radius}
                      pathOptions={{
                        fillColor: layer.color,
                        color: 'transparent',
                        stroke: false,
                        fillOpacity: layer.opacity,
                      }}
                      eventHandlers={{
                        click: () => {
                          setSelectedCluster(cluster);
                        },
                      }}
                    />
                  ))}
                  
                  {/* Highly interactive invisible target node for easy clicking */}
                  <Circle
                    center={[cluster.latitude, cluster.longitude]}
                    radius={Math.max(25, radiusSize * 0.2)}
                    pathOptions={{
                      fillColor: 'transparent',
                      color: 'transparent',
                      stroke: false,
                      fillOpacity: 0
                    }}
                    eventHandlers={{
                      click: () => {
                        setSelectedCluster(cluster);
                      },
                    }}
                  />
                </React.Fragment>
              );
            })}
          </MapContainer>
        </div>

        {/* Side Panel Hotspot Drawer */}
        <div className="lg:col-span-1 space-y-4">
          
          {selectedCluster ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-850 pb-3">
                <div>
                  <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Hotspot Details</h3>
                  <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                    Lat: {selectedCluster.latitude.toFixed(5)}, Lng: {selectedCluster.longitude.toFixed(5)}
                  </span>
                </div>
                <span className="px-3.5 py-1.5 bg-red-500/10 text-red-500 text-xs font-bold rounded-full">
                  {selectedCluster.count} {selectedCluster.count === 1 ? 'Report' : 'Reports'}
                </span>
              </div>

              {/* Cluster items listing */}
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {selectedCluster.reports.map((report) => (
                  <div
                    key={report.id}
                    onClick={() => navigate(`/issue/${report.id}`)}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 hover:border-brand-blue-500 rounded-2xl cursor-pointer transition group"
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <span className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-400 px-2 py-0.5 rounded font-bold">{report.category}</span>
                      <span className="text-[9px] text-slate-400 font-semibold">{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 group-hover:text-brand-blue-500 transition leading-snug truncate">
                      {report.title}
                    </h4>
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-200 dark:border-slate-800/40">
                      <span className="text-[10px] font-bold text-red-500">{report.severity}</span>
                      <span className="text-[10px] text-brand-blue-500 flex items-center gap-1 font-semibold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center text-slate-400 shadow-sm min-h-[260px] flex flex-col justify-center items-center">
              <MapPin className="w-12 h-12 text-slate-350 dark:text-slate-800 animate-pulse mb-3" />
              <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Select Hotspot Node</h4>
              <p className="text-xs text-slate-500 max-w-[200px] mt-1 mx-auto leading-normal">
                Click on any heatmap cluster ring on the map to display the specific reports filed in that local sector.
              </p>
            </div>
          )}

          {/* Density legend */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <h4 className="font-bold text-xs text-slate-450 uppercase tracking-wider">Density Legend</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-[#ef4444]/40 border border-[#dc2626] shrink-0" />
                <span className="font-medium text-slate-600 dark:text-slate-300">Critical Hotspot (4+ reports)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-[#f97316]/40 border border-[#ea580c] shrink-0" />
                <span className="font-medium text-slate-600 dark:text-slate-300">Heavy Hotspot (3 reports)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-[#eab308]/40 border border-[#ca8a04] shrink-0" />
                <span className="font-medium text-slate-600 dark:text-slate-300">Developing Hotspot (2 reports)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 h-4 rounded-full bg-[#10b981]/40 border border-[#059669] shrink-0" />
                <span className="font-medium text-slate-600 dark:text-slate-300">Isolated Hotspot (1 report)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Heatmap;
