import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Camera, 
  MapPin, 
  Sparkles, 
  AlertCircle, 
  Check, 
  ChevronRight, 
  Loader, 
  Image as ImageIcon,
  RefreshCw,
  Video,
  X,
  UploadCloud,
  CheckCircle,
  Building
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Leaflet icon fix for Vite bundler
const customMarkerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const ReportIssue: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  // Core Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Roads & Infrastructure');
  const [severity, setSeverity] = useState('MEDIUM');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [imageUrl, setImageUrl] = useState('');
  const [suggestedDept, setSuggestedDept] = useState('');

  // UI Control states
  const [imageUploadProgress, setImageUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // AI Assist State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    category: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    suggestedTitle: string;
    rationale: string;
    suggestedDepartment: string;
  } | null>(null);

  // General State
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const categoriesList = [
    'Roads & Infrastructure',
    'Water & Sewage',
    'Electricity & Lighting',
    'Garbage & Sanitation',
    'Traffic & Transport',
    'Public Health',
  ];

  // Preset cases for hackathon testing
  const presets = [
    {
      name: '⚠️ Pothole',
      desc: 'Deep pothole on the main avenue near Shanti Nagar crossing. Vehicles are swerving to avoid it.',
      image: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '🗑️ Trash Pile',
      desc: 'Overflowing dumpster at the corner of 5th cross. Foul smell is spreading and dogs are littering it.',
      image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '💧 Sewage Leak',
      desc: 'Sewage drain pipe has burst and dirty water is leaking on the pedestrian lane.',
      image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '💡 Light Out',
      desc: 'The entire set of streetlights on this block is dark. Pediatric safety hazard at night.',
      image: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=600'
    }
  ];

  // Geolocation trigger
  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (err) => console.log('Geolocation denied or unavailable.')
      );
    }
  };

  const selectPreset = (preset: typeof presets[0]) => {
    setDescription(preset.desc);
    setImageUrl(preset.image);
    setAiSuggestion(null); // Clear previous suggestions
    autoTriggerAI(preset.desc, preset.image);
  };

  // Automated AI trigger after description/image are set
  const autoTriggerAI = async (descText: string, imgLink: string) => {
    if (!descText) return;
    setAiLoading(true);
    setError('');
    try {
      const suggestions = await api.analyzeIssue(user?.token || '', descText, imgLink || undefined);
      setAiSuggestion(suggestions);
    } catch (err: any) {
      console.warn('AI analysis fallback triggered:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const triggerManualAIAssist = () => {
    if (!description) {
      setError('Please write an issue description first before calling AI.');
      return;
    }
    autoTriggerAI(description, imageUrl);
  };

  const applyAISuggestions = () => {
    if (!aiSuggestion) return;
    setTitle(aiSuggestion.suggestedTitle);
    setCategory(aiSuggestion.category);
    setSeverity(aiSuggestion.severity);
    setSuggestedDept(aiSuggestion.suggestedDepartment);
  };

  // Mock upload implementation with loading bar
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setImageUploadProgress(10);
    setError('');

    const interval = setInterval(() => {
      setImageUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 20;
      });
    }, 150);

    const reader = new FileReader();
    reader.onloadend = () => {
      setTimeout(() => {
        clearInterval(interval);
        setImageUploadProgress(100);
        setTimeout(() => {
          setImageUrl(reader.result as string);
          setIsUploading(false);
          setImageUploadProgress(0);
          // Auto-trigger AI inspect when image completes
          if (description) {
            autoTriggerAI(description, reader.result as string);
          }
        }, 300);
      }, 500);
    };
    reader.readAsDataURL(file);
  };

  // Camera Snapshot setup
  const startCamera = async () => {
    setCameraActive(true);
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      setCameraError('Permission denied or camera device not found.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImageUrl(dataUrl);
      stopCamera();
      // Auto-trigger AI if description is entered
      if (description) {
        autoTriggerAI(description, dataUrl);
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (!imageUrl) {
      setError('Please provide or capture a photo of the civic concern.');
      return;
    }

    if (!title) {
      setError('Please provide an issue title.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createReport(user.token, {
        title,
        description,
        category,
        severity,
        latitude,
        longitude,
        imageUrl,
      });

      await refreshProfile(); // Refresh points state
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  // Interactive Leaflet coordinate mapping helper
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setLatitude(e.latlng.lat);
        setLongitude(e.latlng.lng);
      },
    });
    return (
      <Marker 
        position={[latitude, longitude]} 
        draggable={true} 
        icon={customMarkerIcon}
        eventHandlers={{
          dragend: (e) => {
            const marker = e.target;
            const position = marker.getLatLng();
            setLatitude(position.lat);
            setLongitude(position.lng);
          }
        }} 
      />
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Report Civic Issue</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Capture and file reports instantly. AI resolves categorization, severity, and identifies departments.
        </p>
      </div>

      {success ? (
        <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 rounded-3xl p-8 text-center space-y-3">
          <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto text-2xl font-extrabold shadow-lg shadow-emerald-500/20">
            ✓
          </div>
          <h3 className="text-xl font-bold">Report Filed Successfully!</h3>
          <p className="text-sm">You have been awarded <strong>+10 points</strong> for your civic participation. Redirecting to home...</p>
        </div>
      ) : (
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Core Fields */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Description Section */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-800 dark:text-slate-100">1. Describe the Issue</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is the problem? Mention sizing, specific hazards, smell levels, or landmarks..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-blue-500 text-sm"
                />
              </div>

              {/* Presets Row */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Demo Presets:</span>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => selectPreset(preset)}
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI helper button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={triggerManualAIAssist}
                  disabled={aiLoading || !description}
                  className="w-full py-3 bg-gradient-to-r from-brand-blue-500 to-brand-green-500 hover:from-brand-blue-600 hover:to-brand-green-600 disabled:opacity-50 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-md ai-glow transition cursor-pointer text-sm"
                >
                  {aiLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>AI Model Inspecting Image & Text...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      <span>Trigger AI Suggestion Analysis</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 2. Verification details from AI or User Override */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">2. Verification Details</h3>

              {/* AI suggestion applied notification */}
              {aiSuggestion && (
                <div className="bg-brand-green-500/10 border border-brand-green-500/20 text-brand-green-600 dark:text-brand-green-400 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Sparkles className="w-4 h-4 text-brand-green-500 animate-pulse" />
                    <span>AI Analysis Complete!</span>
                  </div>
                  <div className="text-xs space-y-1">
                    <p><strong>Suggested Title:</strong> "{aiSuggestion.suggestedTitle}"</p>
                    <p><strong>Suggested Category:</strong> {aiSuggestion.category}</p>
                    <p><strong>Predicted Severity:</strong> <span className="font-semibold text-red-500">{aiSuggestion.severity}</span></p>
                    <p><strong>Assigned Dept:</strong> <span className="font-semibold text-slate-700 dark:text-slate-350">{aiSuggestion.suggestedDepartment}</span></p>
                    <p className="text-[11px] text-slate-400 leading-normal italic mt-1">"{aiSuggestion.rationale}"</p>
                  </div>
                  <button
                    type="button"
                    onClick={applyAISuggestions}
                    className="w-full py-2 bg-brand-green-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow hover:bg-brand-green-600 transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Apply AI Suggestions
                  </button>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="Concise title (e.g. Broken water pipe leak)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Category Selection</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-sm"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Report Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-sm"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>
              </div>

              {suggestedDept && (
                <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl text-xs">
                  <Building className="w-4 h-4 text-brand-blue-500" />
                  <span className="font-medium text-slate-500">Forwarding To: </span>
                  <span className="font-bold text-slate-700 dark:text-slate-350">{suggestedDept}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Visual Elements & Map */}
          <div className="space-y-6">
            
            {/* Image attachment / Capture */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <label className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-brand-blue-500" />
                <span>3. Photo Upload</span>
              </label>

              {/* Camera interface */}
              {cameraActive ? (
                <div className="space-y-2">
                  <div className="aspect-video bg-black rounded-2xl overflow-hidden relative border dark:border-slate-800">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="w-full py-2 bg-brand-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 hover:bg-brand-blue-600"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Capture Photo
                  </button>
                </div>
              ) : (
                <>
                  {imageUrl ? (
                    <div className="space-y-2">
                      <div className="aspect-video rounded-2xl overflow-hidden border dark:border-slate-800 relative group">
                        <img src={imageUrl} alt="Complaint preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow hover:bg-red-600 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-400 truncate block">Source: {imageUrl.substring(0, 35)}...</span>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center text-slate-400 flex flex-col items-center justify-center gap-2 min-h-[140px]">
                      {isUploading ? (
                        <div className="w-full space-y-3">
                          <Loader className="w-8 h-8 text-brand-blue-500 animate-spin mx-auto" />
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-blue-500" style={{ width: `${imageUploadProgress}%` }} />
                          </div>
                          <span className="text-xs">Processing {imageUploadProgress}%...</span>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="w-8 h-8 opacity-40" />
                          <p className="text-xs">Select preset, upload image, or use camera.</p>
                        </>
                      )}
                    </div>
                  )}

                  {/* Actions buttons */}
                  {!isUploading && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={startCamera}
                        className="py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5 text-brand-blue-500" />
                        Use Camera
                      </button>
                      <label className="py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-center">
                        <UploadCloud className="w-3.5 h-3.5 text-brand-green-500" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                  )}
                </>
              )}

              {cameraError && (
                <p className="text-[10px] text-red-500 text-center">{cameraError}</p>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Image URL Override:</label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    if (description) autoTriggerAI(description, e.target.value);
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs"
                />
              </div>
            </div>

            {/* GPS Map Picker */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand-green-500" />
                  <span>4. Location</span>
                </label>
                <button
                  type="button"
                  onClick={detectLocation}
                  className="text-[10px] font-bold text-brand-blue-500 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Auto GPS
                </button>
              </div>

              <div className="h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative z-10">
                <MapContainer center={[latitude, longitude]} zoom={13} scrollWheelZoom={false}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker />
                </MapContainer>
              </div>

              <div className="text-[10px] text-slate-400 flex justify-between font-mono">
                <span>Lat: {latitude.toFixed(5)}</span>
                <span>Lng: {longitude.toFixed(5)}</span>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3.5 border border-red-100 dark:border-red-900 rounded-2xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || isUploading}
              className="w-full py-4 bg-gradient-to-r from-brand-blue-500 to-brand-blue-600 hover:from-brand-blue-600 hover:to-brand-blue-700 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-blue-500/10 transition cursor-pointer text-sm disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Saving Issue to Database...</span>
                </>
              ) : (
                <>
                  <span>Submit Official Report</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ReportIssue;
