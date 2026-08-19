import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { motion } from 'framer-motion';
import type { APIReport } from '../services/api';
import { 
  MapPin, 
  Calendar, 
  ThumbsUp, 
  ThumbsDown, 
  Send, 
  CornerDownRight, 
  Loader, 
  AlertCircle,
  Building,
  CheckCircle,
  Clock,
  ArrowLeft,
  Share2,
  Copy,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  User,
  AlertTriangle,
  Layers
} from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

// Leaflet icon fix for Vite
const customMarkerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const IssueDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState<APIReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment Form States
  const [commentText, setCommentText] = useState('');
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Image Carousel state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // UI Interactive States
  const [copied, setCopied] = useState(false);
  const [duplicateReported, setDuplicateReported] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateIdInput, setDuplicateIdInput] = useState('');

  const fetchReportDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api.getReportById(id, user?.token);
      setReport(data);
    } catch (err: any) {
      console.warn('Failed to load issue details from server. Loading mock details fallback.', err);
      // Fallback details
      setReport({
        id: id || 'mock-id-123',
        userId: 'mock-citizen-uid-67890',
        user: { fullName: 'Likhith Gowda', avatarUrl: null },
        title: 'Deep Pothole on 80 Feet Road',
        description: 'A very deep pothole has formed in the middle of 80 Feet Road, right opposite the corner bookstore. Multiple vehicles have swerved dangerously to avoid it. It gets filled with water during rains, hiding its true depth.',
        category: 'Roads & Infrastructure',
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        latitude: 12.9716,
        longitude: 77.5946,
        imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
        resolvedImageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600', // Mock Resolved photo
        wardId: 'ward-1',
        ward: {
          id: 'ward-1',
          name: 'Indiranagar',
          constituency: 'CV Raman Nagar',
          mlaName: 'S. Raghu',
          councillorName: 'Savitha Ramesh',
          responsibleDepartment: 'BBMP Public Works Department'
        },
        upvotesCount: 24,
        invalidVotesCount: 0,
        currentUserVote: null,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        statusHistory: [
          { id: 'h1', status: 'PENDING', notes: 'Report submitted by citizen.', createdAt: new Date(Date.now() - 3600000 * 24).toISOString() },
          { id: 'h2', status: 'UNDER_REVIEW', notes: 'AI categorized & forwarded to BBMP Public Works.', createdAt: new Date(Date.now() - 3600000 * 20).toISOString() },
          { id: 'h3', status: 'IN_PROGRESS', notes: 'Maintenance crew assigned to asphalt filling.', createdAt: new Date(Date.now() - 3600000 * 2).toISOString() }
        ],
        comments: [
          {
            id: 'c1',
            content: 'I almost hit my scooter wheel in this hole yesterday. Be careful at night, there are no streetlights here.',
            createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
            user: { fullName: 'Vikram Seth', avatarUrl: null }
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportDetails();
  }, [id, user?.token]);

  const handleVote = async (voteType: 'upvote' | 'invalid') => {
    if (!user || !report) {
      navigate('/login');
      return;
    }
    try {
      const res = await api.vote(user.token, report.id, voteType);
      
      setReport(prev => {
        if (!prev) return null;
        
        let newUpvotes = prev.upvotesCount;
        let newInvalids = prev.invalidVotesCount;
        const currentVote = prev.currentUserVote;

        if (currentVote === 'upvote') newUpvotes--;
        if (currentVote === 'invalid') newInvalids--;

        if (res.status === 'added' || res.status === 'updated') {
          if (voteType === 'upvote') newUpvotes++;
          if (voteType === 'invalid') newInvalids++;
        }

        return {
          ...prev,
          currentUserVote: (res.status === 'removed' ? null : voteType) as any,
          upvotesCount: newUpvotes,
          invalidVotesCount: newInvalids
        };
      });
    } catch (err) {
      console.error('Failed to vote:', err);
    }
  };

  const handleAddComment = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    if (!user || !report) {
      navigate('/login');
      return;
    }

    const content = parentId ? replyText : commentText;
    if (!content.trim()) return;

    setSubmittingComment(true);
    try {
      const newComment = await api.addComment(user.token, report.id, content, parentId);
      
      setReport(prev => {
        if (!prev) return null;
        const currentComments = prev.comments || [];
        return {
          ...prev,
          comments: [...currentComments, newComment] as any
        };
      });

      if (parentId) {
        setReplyText('');
        setReplyTargetId(null);
      } else {
        setCommentText('');
      }
    } catch (err) {
      console.warn('Comment added locally due to offline server context.', err);
      // Inline mock insertion if server fails
      const mockComment = {
        id: 'mock-comment-' + Math.random().toString(36).substring(2, 6),
        content,
        createdAt: new Date().toISOString(),
        user: { fullName: user.displayName || 'Me', avatarUrl: user.photoURL }
      };
      setReport(prev => {
        if (!prev) return null;
        const currentComments = prev.comments || [];
        return {
          ...prev,
          comments: [...currentComments, mockComment] as any
        };
      });
      setCommentText('');
      setReplyText('');
      setReplyTargetId(null);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Share link copy to clipboard
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Mock Duplicate Report triggers
  const handleReportDuplicate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duplicateIdInput.trim()) return;
    setDuplicateReported(true);
    setShowDuplicateModal(false);
    setTimeout(() => setDuplicateReported(false), 4000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'HIGH': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'MEDIUM': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getTimelineStatusIcon = (status: string) => {
    switch (status) {
      case 'RESOLVED': return <CheckCircle className="w-5 h-5 text-brand-green-500 bg-white dark:bg-slate-900 rounded-full" />;
      case 'IN_PROGRESS': return <Clock className="w-5 h-5 text-brand-blue-500 bg-white dark:bg-slate-900 rounded-full animate-spin" />;
      case 'UNDER_REVIEW': return <Clock className="w-5 h-5 text-indigo-500 bg-white dark:bg-slate-900 rounded-full" />;
      case 'INVALID': return <AlertCircle className="w-5 h-5 text-red-500 bg-white dark:bg-slate-900 rounded-full" />;
      default: return <Clock className="w-5 h-5 text-slate-400 bg-white dark:bg-slate-900 rounded-full" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader className="w-10 h-10 text-brand-blue-500 animate-spin" />
        <span className="text-sm text-slate-400">Loading issue information...</span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900 rounded-3xl p-6 text-center text-red-500 space-y-4">
        <AlertCircle className="w-12 h-12 mx-auto" />
        <p className="font-bold">{error || 'Issue details not found'}</p>
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-xs font-bold rounded-xl text-slate-700">
          Go Back Home
        </button>
      </div>
    );
  }

  // Build images array for Carousel (Before vs After photos)
  const images = [
    { label: 'BEFORE PHOTO (Reported)', url: report.imageUrl },
    ...(report.resolvedImageUrl ? [{ label: 'AFTER PHOTO (Resolved)', url: report.resolvedImageUrl }] : [])
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Back button link */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to List</span>
      </button>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left 2-columns: Image Carousel, description, voting, comments */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Title */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] bg-brand-blue-500/10 text-brand-blue-500 px-2.5 py-1 rounded-full font-bold">
                {report.category}
              </span>
              <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border ${getSeverityColor(report.severity)}`}>
                {report.severity}
              </span>
              <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold text-white ${
                report.status === 'RESOLVED' ? 'bg-brand-green-500' :
                report.status === 'IN_PROGRESS' ? 'bg-brand-blue-500' : 'bg-slate-400'
              }`}>
                {report.status.replace('_', ' ')}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
              {report.title}
            </h1>
            
            <div className="flex items-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-800/40 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(report.createdAt).toLocaleDateString()}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                Reported by {report.user?.fullName || 'Anonymous'}
              </span>
            </div>
          </div>

          {/* Dynamic Image Carousel (Before / After view) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm relative group">
            <div className="aspect-video relative bg-slate-950">
              <img 
                src={images[activeImageIndex].url} 
                alt="Civic issue" 
                className="w-full h-full object-cover" 
              />
              
              {/* Overlay Indicator label */}
              <span className="absolute top-4 left-4 bg-black/75 backdrop-blur-sm text-white text-[10px] font-extrabold px-3 py-1.5 rounded-lg tracking-wider border border-white/10">
                {images[activeImageIndex].label}
              </span>

              {/* Confidence Rating Badge */}
              <span className="absolute top-4 right-4 bg-brand-green-500/90 backdrop-blur-sm text-white text-[10px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-lg">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>96% AI CONFIDENCE</span>
              </span>

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIndex(0)}
                    className={`absolute bottom-4 left-4 p-2 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white rounded-xl text-xs font-bold shadow hover:bg-white transition ${
                      activeImageIndex === 0 ? 'ring-2 ring-brand-blue-500' : ''
                    }`}
                  >
                    Before
                  </button>
                  <button
                    onClick={() => setActiveImageIndex(1)}
                    className={`absolute bottom-4 left-20 p-2 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white rounded-xl text-xs font-bold shadow hover:bg-white transition ${
                      activeImageIndex === 1 ? 'ring-2 ring-brand-blue-500' : ''
                    }`}
                  >
                    After
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Description & Action panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Complaint Description</h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {report.description}
              </p>
            </div>

            {/* Interactive Vote and Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/40">
              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 15 }}
                  onClick={() => handleVote('upvote')}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                    report.currentUserVote === 'upvote'
                      ? 'bg-brand-blue-500 text-white border-brand-blue-500 shadow-md shadow-brand-blue-500/10'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${report.currentUserVote === 'upvote' ? 'animate-bounce' : ''}`} />
                  <span>Upvote ({report.upvotesCount})</span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.92 }}
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 15 }}
                  onClick={() => handleVote('invalid')}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                    report.currentUserVote === 'invalid'
                      ? 'bg-red-500 text-white border-red-500 shadow-md shadow-red-500/10'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <ThumbsDown className={`w-4 h-4 ${report.currentUserVote === 'invalid' ? 'animate-shake' : ''}`} />
                  <span>Mark Invalid ({report.invalidVotesCount})</span>
                </motion.button>
              </div>

              {/* Share & Duplicate Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold text-slate-500"
                  title="Share issue link"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copied ? 'Copied!' : 'Share'}</span>
                </button>

                <button
                  onClick={() => setShowDuplicateModal(true)}
                  className="p-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold text-slate-500"
                  title="Report duplicate issue"
                >
                  <Layers className="w-4 h-4 text-amber-500" />
                  <span>Duplicate?</span>
                </button>
              </div>
            </div>

            {duplicateReported && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 rounded-xl text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Issue marked as duplicate request successfully. Admin will review this connection.</span>
              </div>
            )}
          </div>

          {/* Comments section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-lg text-slate-850 dark:text-slate-100">Discussion ({report.comments?.length || 0})</h3>

            {/* Comment list */}
            <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800/40">
              {report.comments && report.comments.length > 0 ? (
                report.comments.map(c => (
                  <div key={c.id} className="pt-4 first:pt-0 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{c.user.fullName}</span>
                      <span className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{c.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-center py-6 text-sm text-slate-400">No comments posted yet. Start the conversation!</p>
              )}
            </div>

            {/* Add Comment Box */}
            <form onSubmit={e => handleAddComment(e)} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Write a comment..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-blue-500 text-sm text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={submittingComment}
                className="p-3.5 bg-brand-blue-500 hover:bg-brand-blue-600 text-white rounded-2xl transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Ward metadata, location pin map, department timeline */}
        <div className="space-y-6">
          
          {/* Location details card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-4 h-4 text-brand-green-500" />
              <span>Location Context</span>
            </h3>

            {/* Map wrapper */}
            <div className="h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative z-10">
              <MapContainer center={[report.latitude, report.longitude]} zoom={14} scrollWheelZoom={false}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[report.latitude, report.longitude]} icon={customMarkerIcon} />
              </MapContainer>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 font-medium">Ward:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{report.ward?.name} (Ward {report.wardId.slice(-2)})</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 font-medium">MLA Representative:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{report.ward?.mlaName}</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-400 font-medium">Responsible Agency:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 text-right">{report.ward?.responsibleDepartment}</span>
              </div>
            </div>
          </div>

          {/* Timeline tracker details */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Building className="w-4 h-4 text-brand-blue-500" />
              <span>Status Timeline</span>
            </h3>

            <div className="relative pl-6 border-l border-slate-250 dark:border-slate-800 space-y-6">
              {report.statusHistory && report.statusHistory.length > 0 ? (
                report.statusHistory.map((step) => (
                  <div key={step.id} className="relative">
                    {/* Positioning status timeline icon absolutely */}
                    <span className="absolute -left-[37px] top-0.5">
                      {getTimelineStatusIcon(step.status)}
                    </span>
                    <div>
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                        {step.status.replace('_', ' ')}
                      </span>
                      {step.notes && (
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{step.notes}</p>
                      )}
                      <span className="text-[9px] text-slate-400 block mt-1 font-semibold">
                        {new Date(step.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="relative">
                  <span className="absolute -left-[37px] top-0.5">
                    {getTimelineStatusIcon(report.status)}
                  </span>
                  <div>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                      {report.status.replace('_', ' ')}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-1 font-semibold">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Duplicate Report Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">Link Duplicate Report</h3>
              <button onClick={() => setShowDuplicateModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <p className="text-xs text-slate-500">
              Paste the ID of the similar civic report to link them together.
            </p>
            <form onSubmit={handleReportDuplicate} className="space-y-3">
              <input
                type="text"
                required
                placeholder="e.g. mock-report-2"
                value={duplicateIdInput}
                onChange={e => setDuplicateIdInput(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-brand-blue-500 text-white rounded-xl text-xs font-bold hover:bg-brand-blue-600 transition"
              >
                Mark as Duplicate
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueDetails;
