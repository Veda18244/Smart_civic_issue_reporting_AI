const BASE_URL = 'http://localhost:5000/api';

// Utility helper to construct headers with auth token
const getHeaders = (token?: string) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export interface APIReport {
  id: string;
  userId: string;
  user: {
    fullName: string;
    avatarUrl: string | null;
  };
  title: string;
  description: string;
  category: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'PENDING' | 'UNDER_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'INVALID';
  latitude: number;
  longitude: number;
  imageUrl: string;
  resolvedImageUrl: string | null;
  wardId: string;
  ward: {
    id: string;
    name: string;
    constituency: string;
    mlaName: string;
    councillorName: string;
    responsibleDepartment: string;
  };
  upvotesCount: number;
  invalidVotesCount: number;
  currentUserVote: 'upvote' | 'invalid' | null;
  createdAt: string;
  updatedAt: string;
  statusHistory?: Array<{
    id: string;
    status: string;
    notes: string | null;
    createdAt: string;
  }>;
  comments?: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: {
      fullName: string;
      avatarUrl: string | null;
    };
  }>;
}

export interface WardStat {
  id: string;
  name: string;
  constituency: string;
  mlaName: string;
  councillorName: string;
  responsibleDepartment: string;
  totalIssues: number;
  pendingIssues: number;
  resolvedIssues: number;
  criticalIssues: number;
  resolutionRate: number;
}

export interface AnalyticsSummary {
  summary: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    critical: number;
  };
  categoryDistribution: Array<{
    category: string;
    count: number;
  }>;
}

// Local mock database helpers
const getMockReports = (): APIReport[] => {
  const reports = localStorage.getItem('civic_ai_mock_reports_v11');
  if (reports) return JSON.parse(reports);

  // Default seed mock reports matching city hotspots
  const defaultReports: APIReport[] = [
    {
      id: 'mock-report-1',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Likhith Gowda', avatarUrl: null },
      title: 'Deep Pothole on 80 Feet Road',
      description: 'A very deep pothole has formed in the middle of 80 Feet Road, right opposite the corner bookstore. Multiple vehicles have swerved dangerously to avoid it.',
      category: 'Roads & Infrastructure',
      severity: 'CRITICAL',
      status: 'IN_PROGRESS',
      latitude: 12.9716,
      longitude: 77.6410,
      imageUrl: '/pothole.jpg',
      resolvedImageUrl: null,
      wardId: 'ward-1',
      ward: { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP Public Works Department' },
      upvotesCount: 24,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      comments: [],
      statusHistory: [
        { id: 'sh-1', status: 'PENDING', notes: 'Report submitted by citizen', createdAt: new Date(Date.now() - 3600000 * 24).toISOString() },
        { id: 'sh-2', status: 'IN_PROGRESS', notes: 'Assigned to BBMP road repair engineer group', createdAt: new Date(Date.now() - 3600000 * 2).toISOString() }
      ]
    },
    {
      id: 'mock-report-3',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Rohit Kumar', avatarUrl: null },
      title: 'Overflowing Sewage Drain',
      description: 'Black water leaking out on main road, emitting foul odor.',
      category: 'Water & Sewage',
      severity: 'HIGH',
      status: 'PENDING',
      latitude: 12.9720,
      longitude: 77.6415,
      imageUrl: '/drain.png', // User uploaded overflowing drain outlet photo
      resolvedImageUrl: null,
      wardId: 'ward-1',
      ward: { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BWSSB' },
      upvotesCount: 15,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-4',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Priya Sharma', avatarUrl: null },
      title: 'Uncollected Commercial Waste Pile',
      description: 'Garbage dump near metro station station corridor.',
      category: 'Garbage & Sanitation',
      severity: 'HIGH',
      status: 'PENDING',
      latitude: 12.9712,
      longitude: 77.6408,
      imageUrl: '/garbage.jpg', // User uploaded street side garbage heap photo
      resolvedImageUrl: null,
      wardId: 'ward-1',
      ward: { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP Solid Waste Management' },
      upvotesCount: 18,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-5',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Karan Singh', avatarUrl: null },
      title: 'Damaged Electric Junction Box',
      description: 'Wires exposed to rainwater.',
      category: 'Electricity & Lighting',
      severity: 'CRITICAL',
      status: 'UNDER_REVIEW',
      latitude: 12.9718,
      longitude: 77.6420,
      imageUrl: '/junction_box.png', // User uploaded broken junction box photo
      resolvedImageUrl: null,
      wardId: 'ward-1',
      ward: { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BESCOM' },
      upvotesCount: 30,
      invalidVotesCount: 1,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-6',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Ananya Rao', avatarUrl: null },
      title: 'Water Logged Underground Path',
      description: 'Water logs blocking pedestrian transit.',
      category: 'Roads & Infrastructure',
      severity: 'HIGH',
      status: 'PENDING',
      latitude: 12.9352,
      longitude: 77.6244,
      imageUrl: '/clogged.png', // User uploaded brick street water clogged drain puddle photo
      resolvedImageUrl: null,
      wardId: 'ward-2',
      ward: { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BBMP PWD' },
      upvotesCount: 12,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-7',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Vijay M.', avatarUrl: null },
      title: 'Damaged Manhole Cover',
      description: 'Risk for light vehicles.',
      category: 'Roads & Infrastructure',
      severity: 'HIGH',
      status: 'UNDER_REVIEW',
      latitude: 12.9360,
      longitude: 77.6250,
      imageUrl: '/manhole.png', // User uploaded broken brick sidewalk circular metal manhole photo
      resolvedImageUrl: null,
      wardId: 'ward-2',
      ward: { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BBMP PWD' },
      upvotesCount: 9,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 14).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-8',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Suresh Kumar', avatarUrl: null },
      title: 'Burst Water Mainline Pipe',
      description: 'Water flooding the local side walk.',
      category: 'Water & Sewage',
      severity: 'MEDIUM',
      status: 'IN_PROGRESS',
      latitude: 12.9348,
      longitude: 77.6238,
      imageUrl: '/pipe.jpg', // User uploaded underground leaking trench water pipe photo
      resolvedImageUrl: null,
      wardId: 'ward-2',
      ward: { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BWSSB' },
      upvotesCount: 14,
      invalidVotesCount: 0,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 16).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 16).toISOString(),
      comments: [],
      statusHistory: []
    },
    {
      id: 'mock-report-2',
      userId: 'mock-citizen-uid-67890',
      user: { fullName: 'Officer Vikram Singh', avatarUrl: null },
      title: 'Flickering Streetlight on 12th Main',
      description: 'The street light lamp at the corner of 12th Main Road has been flickering constantly for the last week and now went completely dark.',
      category: 'Electricity & Lighting',
      severity: 'MEDIUM',
      status: 'PENDING',
      latitude: 12.9902,
      longitude: 77.5946,
      imageUrl: '/streetlight.png', // User uploaded streetlight photo at night
      resolvedImageUrl: null,
      wardId: 'ward-2',
      ward: { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BESCOM' },
      upvotesCount: 8,
      invalidVotesCount: 1,
      currentUserVote: null,
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      comments: [],
      statusHistory: []
    }
  ];
  localStorage.setItem('civic_ai_mock_reports_v11', JSON.stringify(defaultReports));
  return defaultReports;
};

const saveMockReports = (reports: APIReport[]) => {
  localStorage.setItem('civic_ai_mock_reports_v11', JSON.stringify(reports));
};

// Timeout helper to avoid waiting indefinitely when backend is offline
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 1200) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

export const api = {
  // 1. Auth Profile Actions
  async getProfile(token: string) {
    const res = await fetchWithTimeout(`${BASE_URL}/auth/profile`, {
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch user profile');
    return res.json();
  },

  async updateProfile(token: string, data: { fullName: string; avatarUrl?: string }) {
    const res = await fetchWithTimeout(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update profile');
    return res.json();
  },

  // 2. AI Assist Helper
  async analyzeIssue(token: string, description: string, imageUrl?: string): Promise<{
    category: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    suggestedTitle: string;
    rationale: string;
    suggestedDepartment: string;
  }> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/reports/analyze`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ description, imageUrl }),
      });
      if (!res.ok) throw new Error('Failed to analyze complaint with AI');
      return res.json();
    } catch (e) {
      console.warn("AI analysis offline mode, resolving procedurally.");
      // Simple offline heuristic
      const desc = description.toLowerCase();
      let category = 'Roads & Infrastructure';
      let suggestedDepartment = 'BBMP Public Works';
      if (desc.includes('water') || desc.includes('drain') || desc.includes('sewage')) {
        category = 'Water & Sewage';
        suggestedDepartment = 'BWSSB';
      } else if (desc.includes('garbage') || desc.includes('trash') || desc.includes('waste') || desc.includes('dump')) {
        category = 'Garbage & Sanitation';
        suggestedDepartment = 'BBMP Solid Waste Management';
      } else if (desc.includes('light') || desc.includes('lamp') || desc.includes('electric') || desc.includes('wire')) {
        category = 'Electricity & Lighting';
        suggestedDepartment = 'BESCOM';
      }
      return {
        category,
        severity: desc.includes('expose') || desc.includes('dangerous') || desc.includes('accident') ? 'CRITICAL' : 'MEDIUM',
        suggestedTitle: description.split('.')[0].slice(0, 50) + '...',
        rationale: 'Generated procedurally based on keyword tags matching common civic reports.',
        suggestedDepartment
      };
    }
  },

  // 3. Report Submission and Retrieval
  async getReports(filters?: { category?: string; status?: string; search?: string }): Promise<APIReport[]> {
    try {
      const query = new URLSearchParams();
      if (filters?.category) query.append('category', filters.category);
      if (filters?.status) query.append('status', filters.status);
      if (filters?.search) query.append('search', filters.search);

      const res = await fetchWithTimeout(`${BASE_URL}/reports?${query.toString()}`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch reports');
      return res.json();
    } catch (e) {
      console.warn("getReports backend offline. Fetching from mock localStorage database.");
      let reports = getMockReports();

      // Apply category filter
      if (filters?.category) {
        reports = reports.filter(r => r.category === filters.category);
      }
      // Apply status filter
      if (filters?.status) {
        reports = reports.filter(r => r.status === filters.status);
      }
      // Apply text search
      if (filters?.search) {
        const query = filters.search.toLowerCase();
        reports = reports.filter(r => 
          r.title.toLowerCase().includes(query) || 
          r.description.toLowerCase().includes(query)
        );
      }
      return reports;
    }
  },

  async getReportById(id: string, token?: string): Promise<APIReport> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/reports/${id}`, {
        headers: getHeaders(token),
      });
      if (!res.ok) throw new Error('Failed to fetch report details');
      return res.json();
    } catch (e) {
      console.warn(`getReportById backend offline. Loading id ${id} from mock storage.`);
      const reports = getMockReports();
      const report = reports.find(r => r.id === id);
      if (!report) throw new Error('Mock report not found.');
      return report;
    }
  },

  async createReport(
    token: string,
    report: {
      title: string;
      description: string;
      category: string;
      severity: string;
      latitude: number;
      longitude: number;
      imageUrl: string;
    }
  ): Promise<APIReport> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/reports`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(report),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to submit report');
      }
      return res.json();
    } catch (e) {
      console.warn("createReport backend offline. Saving new issue to local storage.");
      const reports = getMockReports();
      const newReport: APIReport = {
        id: 'mock-report-' + Math.random().toString(36).slice(2, 9),
        userId: 'mock-citizen-uid-67890',
        user: { fullName: 'Likhith Gowda', avatarUrl: null },
        title: report.title,
        description: report.description,
        category: report.category,
        severity: report.severity as any || 'MEDIUM',
        status: 'PENDING',
        latitude: report.latitude,
        longitude: report.longitude,
        imageUrl: report.imageUrl,
        resolvedImageUrl: null,
        wardId: 'ward-1',
        ward: { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP PWD' },
        upvotesCount: 0,
        invalidVotesCount: 0,
        currentUserVote: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
        statusHistory: [
          { id: 'sh-' + Math.random().toString(36).slice(2, 7), status: 'PENDING', notes: 'Report submitted by citizen (Mock Cache Mode)', createdAt: new Date().toISOString() }
        ]
      };
      reports.unshift(newReport);
      saveMockReports(reports);
      return newReport;
    }
  },

  // 4. Community Voting and Comments
  async vote(token: string, reportId: string, type: 'upvote' | 'invalid'): Promise<{ status: string; voteType: string | null }> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/reports/${reportId}/vote`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error('Failed to cast vote');
      return res.json();
    } catch (e) {
      console.warn("vote backend offline. Updating local cache.");
      const reports = getMockReports();
      const report = reports.find(r => r.id === reportId);
      let status = 'removed';
      if (report) {
        if (type === 'upvote') {
          if (report.currentUserVote === 'upvote') {
            report.currentUserVote = null;
            report.upvotesCount = Math.max(0, report.upvotesCount - 1);
            status = 'removed';
          } else {
            report.currentUserVote = 'upvote';
            report.upvotesCount += 1;
            status = 'added';
          }
        }
        saveMockReports(reports);
      }
      return { status, voteType: report ? report.currentUserVote : null };
    }
  },

  async addComment(token: string, reportId: string, content: string, parentId?: string) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/reports/${reportId}/comments`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ content, parentId }),
      });
      if (!res.ok) throw new Error('Failed to add comment');
      return res.json();
    } catch (e) {
      console.warn("addComment backend offline. Adding to local cache.");
      const reports = getMockReports();
      const report = reports.find(r => r.id === reportId);
      if (report) {
        if (!report.comments) report.comments = [];
        report.comments.push({
          id: 'mock-comment-' + Math.random().toString(36).slice(2, 7),
          content,
          createdAt: new Date().toISOString(),
          user: { fullName: 'Likhith Gowda', avatarUrl: null }
        });
        saveMockReports(reports);
      }
      return { status: 'success' };
    }
  },

  // 5. Public Statistics & Ward Accountability
  async getAnalyticsSummary(): Promise<AnalyticsSummary> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/analytics/summary`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch analytics statistics');
      return res.json();
    } catch (e) {
      console.warn("getAnalyticsSummary offline. Aggregating local statistics.");
      const reports = getMockReports();
      
      const categoryDistribution = [
        { category: 'Roads & Infrastructure', count: reports.filter(r => r.category === 'Roads & Infrastructure').length },
        { category: 'Water & Sewage', count: reports.filter(r => r.category === 'Water & Sewage').length },
        { category: 'Electricity & Lighting', count: reports.filter(r => r.category === 'Electricity & Lighting').length },
        { category: 'Garbage & Sanitation', count: reports.filter(r => r.category === 'Garbage & Sanitation').length },
        { category: 'Traffic & Transport', count: reports.filter(r => r.category === 'Traffic & Transport').length },
        { category: 'Public Health', count: reports.filter(r => r.category === 'Public Health').length }
      ].filter(item => item.count > 0);

      return {
        summary: {
          total: reports.length,
          pending: reports.filter(r => r.status === 'PENDING').length,
          inProgress: reports.filter(r => r.status === 'IN_PROGRESS').length,
          resolved: reports.filter(r => r.status === 'RESOLVED').length,
          critical: reports.filter(r => r.severity === 'CRITICAL').length
        },
        categoryDistribution
      };
    }
  },

  async getWardAccountability(): Promise<WardStat[]> {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/analytics/wards`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error('Failed to fetch ward accountability metrics');
      return res.json();
    } catch (e) {
      console.warn("getWardAccountability offline. Calculating resolution rates.");
      const reports = getMockReports();
      
      // Group by Ward
      const wardsData = [
        { id: 'ward-1', name: 'Indiranagar', constituency: 'CV Raman Nagar', mlaName: 'S. Raghu', councillorName: 'Savitha Ramesh', responsibleDepartment: 'BBMP PWD' },
        { id: 'ward-2', name: 'Vasanth Nagar', constituency: 'Shivajinagar', mlaName: 'Rizwan Arshad', councillorName: 'Sampath Kumar', responsibleDepartment: 'BESCOM' }
      ];

      return wardsData.map(w => {
        const wardReports = reports.filter(r => r.wardId === w.id);
        const resolved = wardReports.filter(r => r.status === 'RESOLVED').length;
        const total = wardReports.length;
        return {
          ...w,
          totalIssues: total,
          pendingIssues: wardReports.filter(r => r.status === 'PENDING').length,
          resolvedIssues: resolved,
          criticalIssues: wardReports.filter(r => r.severity === 'CRITICAL').length,
          resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
        };
      });
    }
  },

  // 6. Admin Actions
  async updateStatus(
    token: string,
    reportId: string,
    data: { status: string; notes?: string; resolvedImageUrl?: string }
  ) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/admin/reports/${reportId}/status`, {
        method: 'PATCH',
        headers: getHeaders(token),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update status');
      return res.json();
    } catch (e) {
      console.warn("updateStatus offline. Saving status change to mock database.");
      const reports = getMockReports();
      const report = reports.find(r => r.id === reportId);
      if (report) {
        report.status = data.status as any;
        if (data.resolvedImageUrl) {
          report.resolvedImageUrl = data.resolvedImageUrl;
        }
        if (!report.statusHistory) report.statusHistory = [];
        report.statusHistory.unshift({
          id: 'sh-' + Math.random().toString(36).slice(2, 7),
          status: data.status,
          notes: data.notes || 'Status updated by admin',
          createdAt: new Date().toISOString()
        });
        saveMockReports(reports);
      }
      return { status: 'success' };
    }
  },

  async updatePriority(token: string, reportId: string, severity: string) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/admin/reports/${reportId}/priority`, {
        method: 'PATCH',
        headers: getHeaders(token),
        body: JSON.stringify({ severity }),
      });
      if (!res.ok) throw new Error('Failed to update severity/priority');
      return res.json();
    } catch (e) {
      console.warn("updatePriority offline. Saving severity to mock database.");
      const reports = getMockReports();
      const report = reports.find(r => r.id === reportId);
      if (report) {
        report.severity = severity as any;
        saveMockReports(reports);
      }
      return { status: 'success' };
    }
  },
};
