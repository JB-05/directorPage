'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';

// Route segment config to prevent static generation
export const dynamic = 'force-dynamic';

interface Application {
  id: number;
  status: string;
  createdAt: string;
  castingCall: {
    id: number;
    title: string;
    status: string;
    deadline: string;
  };
  talent: {
    id: number;
    firstName?: string;
    lastName?: string;
    user: {
      name: string;
      email: string;
    };
  };
}

interface CastingCall {
  id: number;
  title: string;
  status: string;
}

interface Stats {
  PENDING: number;
  REVIEWED: number;
  SHORTLISTED: number;
  REJECTED: number;
  SELECTED: number;
}

function DirectorApplicationsContent() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [castingCalls, setCastingCalls] = useState<CastingCall[]>([]);
  const [stats, setStats] = useState<Stats>({
    PENDING: 0,
    REVIEWED: 0,
    SHORTLISTED: 0,
    REJECTED: 0,
    SELECTED: 0,
  });
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filters and search
  const [selectedCastingCall, setSelectedCastingCall] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalApplications, setTotalApplications] = useState(0);
  const [itemsPerPage] = useState(20);
  
  // Bulk actions
  const [selectedApplications, setSelectedApplications] = useState<number[]>([]);
  const [isProcessingBulk, setIsProcessingBulk] = useState(false);
  
  // Quick filters
  const [activeQuickFilter, setActiveQuickFilter] = useState('all');

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Initialize filters from URL params
    const urlCastingCall = searchParams.get('castingCall');
    const urlStatus = searchParams.get('status');
    const urlPage = searchParams.get('page');
    
    if (urlCastingCall) setSelectedCastingCall(urlCastingCall);
    if (urlStatus) setSelectedStatus(urlStatus);
    if (urlPage) setCurrentPage(parseInt(urlPage));

    fetchUserProfile();
    fetchApplications();
  }, [searchParams]);

  useEffect(() => {
    fetchApplications();
  }, [selectedCastingCall, selectedStatus, searchTerm, sortBy, currentPage]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/director/profile', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.profile);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      
      if (selectedCastingCall) params.append('castingCall', selectedCastingCall);
      if (selectedStatus) params.append('status', selectedStatus);
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());

      const response = await fetch(`/api/director/applications?${params.toString()}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications);
        setCastingCalls(data.castingCalls);
        setStats(data.stats);
        setTotalPages(data.pagination.totalPages);
        setTotalApplications(data.pagination.total);
        setError('');
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        setError('Failed to fetch applications');
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      setError('Failed to load applications. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId: number, newStatus: string) => {
    try {
      const response = await fetch(`/api/director/applications/${applicationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const data = await response.json();
        setSuccess(data.message);
        setTimeout(() => setSuccess(''), 3000);
        
        // Update the application in the list
        setApplications(prev => 
          prev.map(app => 
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        );
        
        // Refresh stats
        fetchApplications();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update application status');
      }
    } catch (error) {
      console.error('Status update error:', error);
      setError('Failed to update application status');
    }
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    if (selectedApplications.length === 0) return;
    
    setIsProcessingBulk(true);
    try {
      const promises = selectedApplications.map(appId =>
        fetch(`/api/director/applications/${appId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ status: newStatus }),
        })
      );

      await Promise.all(promises);
      setSuccess(`Updated ${selectedApplications.length} applications to ${newStatus.toLowerCase()}`);
      setTimeout(() => setSuccess(''), 3000);
      
      setSelectedApplications([]);
      fetchApplications();
    } catch (error) {
      console.error('Bulk update error:', error);
      setError('Failed to update applications');
    } finally {
      setIsProcessingBulk(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedApplications.length === applications.length) {
      setSelectedApplications([]);
    } else {
      setSelectedApplications(applications.map(app => app.id));
    }
  };

  const handleSelectApplication = (appId: number) => {
    setSelectedApplications(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'REVIEWED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'SHORTLISTED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'REJECTED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'SELECTED':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const clearFilters = () => {
    setSelectedCastingCall('');
    setSelectedStatus('');
    setSearchTerm('');
    setCurrentPage(1);
    setActiveQuickFilter('all');
  };

  const handleQuickFilter = (filter: string) => {
    setActiveQuickFilter(filter);
    setCurrentPage(1);
    
    switch (filter) {
      case 'pending':
        setSelectedStatus('PENDING');
        break;
      case 'reviewed':
        setSelectedStatus('REVIEWED');
        break;
      case 'shortlisted':
        setSelectedStatus('SHORTLISTED');
        break;
      case 'recent':
        setSelectedStatus('');
        setSortBy('newest');
        break;
      default:
        setSelectedStatus('');
    }
  };

  if (isLoading && applications.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-blue-400 mx-auto"></div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/10 to-purple-400/10 animate-pulse"></div>
            </div>
            <p className="mt-6 text-gray-600 font-medium">Loading applications...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-1 sm:px-6 lg:px-8">
        <div className="px-4 py-1 sm:px-0">
          {/* Enhanced Header */}
          <div className="mb-4">
            <div className="relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-3 sm:p-4">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-purple-50/20 rounded-2xl"></div>
              <div className="relative">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-10 h-10 rounded-xl shadow-lg flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                          Applications Management
                        </h1>
                        <p className="mt-0.5 text-sm text-gray-600">
                          Manage and review talent applications for your casting calls
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <button
                      onClick={() => router.push('/director/casting-calls')}
                      className="group inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-sm text-gray-700 rounded-xl shadow-lg hover:shadow-xl border border-gray-200 transform hover:-translate-y-0.5 transition-all duration-200 text-sm font-semibold"
                    >
                      <svg className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Casting Calls
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 sm:gap-4 mb-4">
            <div 
              className={`group relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-3 sm:p-4 transform hover:-translate-y-1 transition-all duration-200 cursor-pointer ${
                activeQuickFilter === 'all' ? 'ring-2 ring-blue-400 bg-blue-50/30' : ''
              }`}
              onClick={() => handleQuickFilter('all')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gray-50/30 to-blue-50/20 rounded-2xl"></div>
              <div className="relative text-center">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{totalApplications}</div>
                <div className="text-xs font-medium text-gray-600">Total</div>
              </div>
            </div>

            <div 
              className={`group relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-3 sm:p-4 transform hover:-translate-y-1 transition-all duration-200 cursor-pointer ${
                activeQuickFilter === 'pending' ? 'ring-2 ring-yellow-400 bg-yellow-50/30' : ''
              }`}
              onClick={() => handleQuickFilter('pending')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-50/30 to-orange-50/20 rounded-2xl"></div>
              <div className="relative text-center">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-lg sm:text-xl font-bold text-yellow-600 mb-1">{stats.PENDING}</div>
                <div className="text-xs font-medium text-yellow-700">Pending</div>
              </div>
            </div>

            <div 
              className={`group relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-3 sm:p-4 transform hover:-translate-y-1 transition-all duration-200 cursor-pointer ${
                activeQuickFilter === 'reviewed' ? 'ring-2 ring-blue-400 bg-blue-50/30' : ''
              }`}
              onClick={() => handleQuickFilter('reviewed')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-cyan-50/20 rounded-2xl"></div>
              <div className="relative text-center">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div className="text-lg sm:text-xl font-bold text-blue-600 mb-1">{stats.REVIEWED}</div>
                <div className="text-xs font-medium text-blue-700">Reviewed</div>
              </div>
            </div>

            <div 
              className={`group relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-3 sm:p-4 transform hover:-translate-y-1 transition-all duration-200 cursor-pointer ${
                activeQuickFilter === 'shortlisted' ? 'ring-2 ring-purple-400 bg-purple-50/30' : ''
              }`}
              onClick={() => handleQuickFilter('shortlisted')}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50/30 to-indigo-50/20 rounded-2xl"></div>
              <div className="relative text-center">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <div className="text-lg sm:text-xl font-bold text-purple-600 mb-1">{stats.SHORTLISTED}</div>
                <div className="text-xs font-medium text-purple-700">Shortlisted</div>
              </div>
            </div>

            <div className="group relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl border border-white/20 p-3 sm:p-4 transform hover:-translate-y-1 transition-all duration-200">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50/30 to-emerald-50/20 rounded-2xl"></div>
              <div className="relative text-center">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-lg sm:text-xl font-bold text-green-600 mb-1">{stats.SELECTED}</div>
                <div className="text-xs font-medium text-green-700">Selected</div>
              </div>
            </div>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 relative bg-green-50/70 backdrop-blur-sm border border-green-200 rounded-xl p-4 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-green-50/30 to-emerald-50/20 rounded-xl"></div>
              <div className="relative flex">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">{success}</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 relative bg-red-50/70 backdrop-blur-sm border border-red-200 rounded-xl p-4 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-red-50/30 to-rose-50/20 rounded-xl"></div>
              <div className="relative flex">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Filters and Search */}
          <div className="relative bg-white/70 backdrop-blur-sm shadow-xl rounded-2xl mb-4 border border-white/20">
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-gray-50/20 rounded-2xl"></div>
            <div className="relative">
              <div className="px-4 py-3 border-b border-gray-200/50">
                <h3 className="text-base font-semibold text-gray-900 flex items-center">
                  <div className="w-5 h-5 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mr-2">
                    <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  </div>
                  Filters & Search
                </h3>
              </div>
              <div className="px-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Search */}
                  <div>
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                      Search Talent
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        id="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg shadow-sm bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm text-gray-800 placeholder-gray-500"
                        placeholder="Search by name or email..."
                      />
                    </div>
                  </div>

                  {/* Casting Call Filter */}
                  <div>
                    <label htmlFor="castingCall" className="block text-sm font-medium text-gray-700 mb-1">
                      Casting Call
                    </label>
                    <select
                      id="castingCall"
                      value={selectedCastingCall}
                      onChange={(e) => setSelectedCastingCall(e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm text-gray-800"
                    >
                      <option value="">All Casting Calls</option>
                      {castingCalls.map((call) => (
                        <option key={call.id} value={call.id.toString()}>
                          {call.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      id="status"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm text-gray-800"
                    >
                      <option value="">All Statuses</option>
                      <option value="PENDING">Pending</option>
                      <option value="REVIEWED">Reviewed</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="REJECTED">Rejected</option>
                      <option value="SELECTED">Selected</option>
                    </select>
                  </div>

                  {/* Sort */}
                  <div>
                    <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
                      Sort By
                    </label>
                    <select
                      id="sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-200 rounded-lg shadow-sm bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm text-gray-800"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="name">Name A-Z</option>
                      <option value="status">Status</option>
                    </select>
                  </div>
                </div>

                {/* Filter Actions */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="px-3 py-1 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                      <span className="text-sm font-medium text-gray-700">
                        {totalApplications} application{totalApplications !== 1 ? 's' : ''} found
                      </span>
                    </div>
                    {(selectedCastingCall || selectedStatus || searchTerm) && (
                      <button
                        onClick={clearFilters}
                        className="text-sm font-medium text-blue-600 hover:text-blue-500 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Bulk Actions */}
          {selectedApplications.length > 0 && (
            <div className="relative bg-gradient-to-br from-blue-50/70 via-indigo-50/50 to-purple-50/30 backdrop-blur-sm border border-blue-200/50 rounded-2xl p-6 mb-6 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50/40 to-indigo-50/30 rounded-2xl"></div>
              <div className="relative">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-lg font-semibold text-blue-900 block">
                        {selectedApplications.length} application{selectedApplications.length !== 1 ? 's' : ''} selected
                      </span>
                      <span className="text-sm text-blue-700">
                        Choose an action to apply to selected applications
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => handleBulkStatusUpdate('REVIEWED')}
                      disabled={isProcessingBulk}
                      className="group inline-flex items-center px-4 py-2.5 bg-white/80 backdrop-blur-sm border border-blue-200 text-sm font-semibold rounded-xl text-blue-700 hover:bg-blue-50 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      Mark as Reviewed
                    </button>
                    <button
                      onClick={() => handleBulkStatusUpdate('SHORTLISTED')}
                      disabled={isProcessingBulk}
                      className="group inline-flex items-center px-4 py-2.5 bg-white/80 backdrop-blur-sm border border-purple-200 text-sm font-semibold rounded-xl text-purple-700 hover:bg-purple-50 hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      Shortlist
                    </button>
                    <button
                      onClick={() => handleBulkStatusUpdate('REJECTED')}
                      disabled={isProcessingBulk}
                      className="group inline-flex items-center px-4 py-2.5 bg-white/80 backdrop-blur-sm border border-red-200 text-sm font-semibold rounded-xl text-red-700 hover:bg-red-50 hover:border-red-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Reject
                    </button>
                    <button
                      onClick={() => setSelectedApplications([])}
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-white/50 transition-all duration-200"
                    >
                      Clear selection
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Applications Table */}
          <div className="relative bg-white/70 backdrop-blur-sm shadow-xl rounded-2xl overflow-hidden border border-white/20">
            <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-gray-50/30 rounded-2xl"></div>
            <div className="relative">
              {applications.length > 0 ? (
                <>
                  <div className="px-8 py-5 bg-gradient-to-r from-gray-50/80 to-blue-50/50 backdrop-blur-sm border-b border-gray-200/50">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedApplications.length === applications.length && applications.length > 0}
                        onChange={handleSelectAll}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-md shadow-sm"
                      />
                      <label className="ml-4 text-base font-semibold text-gray-900">
                        Select All Applications
                      </label>
                      <div className="ml-auto text-sm text-gray-600">
                        {applications.length} application{applications.length !== 1 ? 's' : ''} found
                      </div>
                    </div>
                  </div>
                  <div className="divide-y divide-gray-200/50">
                    {applications.map((application) => (
                      <div key={application.id} className="group px-8 py-6 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/20 transition-all duration-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-6">
                            <input
                              type="checkbox"
                              checked={selectedApplications.includes(application.id)}
                              onChange={() => handleSelectApplication(application.id)}
                              className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-md shadow-sm"
                            />
                            
                            {/* Talent Profile Section */}
                            <div className="flex items-center space-x-4">
                              <div className="flex-shrink-0">
                                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                  <span className="text-lg font-bold text-white">
                                    {application.talent.firstName 
                                      ? `${application.talent.firstName.charAt(0)}${application.talent.lastName?.charAt(0) || ''}`
                                      : application.talent.user.name.charAt(0)
                                    }
                                  </span>
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3 mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                                    {application.talent.firstName && application.talent.lastName 
                                      ? `${application.talent.firstName} ${application.talent.lastName}`
                                      : application.talent.user.name
                                    }
                                  </h3>
                                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${getStatusColor(application.status)}`}>
                                    {application.status.toLowerCase()}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-6 text-sm text-gray-600">
                                  <div className="flex items-center space-x-1">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span>{application.talent.user.email}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1V8a1 1 0 011-1h2z" />
                                    </svg>
                                    <span>Applied {formatDate(application.createdAt)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Casting Call Info & Actions */}
                          <div className="flex items-center space-x-6">
                            <div className="text-right min-w-0 flex-1">
                              <div className="flex items-center justify-end space-x-2 mb-1">
                                <div className="w-3 h-3 bg-blue-400 rounded-full flex-shrink-0"></div>
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {application.castingCall.title}
                                </p>
                              </div>
                              <p className="text-xs text-gray-500">
                                Deadline: {formatDate(application.castingCall.deadline)}
                              </p>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => router.push(`/director/applications/${application.id}`)}
                                className="group inline-flex items-center px-4 py-2.5 bg-white/80 backdrop-blur-sm border border-gray-200 text-sm font-medium rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                              >
                                <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                View Details
                              </button>
                              
                              {/* Status Dropdown */}
                              <div className="relative">
                                <select
                                  value={application.status}
                                  onChange={(e) => handleStatusUpdate(application.id, e.target.value)}
                                  className="appearance-none bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl px-4 py-2.5 pr-8 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-md hover:shadow-lg"
                                >
                                  <option value="PENDING">Pending</option>
                                  <option value="REVIEWED">Reviewed</option>
                                  <option value="SHORTLISTED">Shortlisted</option>
                                  <option value="SELECTED">Selected</option>
                                  <option value="REJECTED">Rejected</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-16">
                  <div className="relative">
                    <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-lg">
                      <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-gray-900">No applications found</h3>
                  <p className="mt-3 text-base text-gray-600 max-w-md mx-auto leading-relaxed">
                    {(selectedCastingCall || selectedStatus || searchTerm) 
                      ? 'No applications match your current filters. Try adjusting your search criteria or clearing filters to see more results.'
                      : 'Applications will appear here once talent starts applying to your casting calls. Make sure your casting calls are published and visible to attract talent.'
                    }
                  </p>
                  {(selectedCastingCall || selectedStatus || searchTerm) && (
                    <div className="mt-8">
                      <button
                        onClick={clearFilters}
                        className="group inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 border border-transparent text-base font-medium rounded-xl text-white hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                      >
                        <svg className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Clear All Filters
                      </button>
                    </div>
                  )}
                  {!(selectedCastingCall || selectedStatus || searchTerm) && (
                    <div className="mt-8">
                      <button
                        onClick={() => router.push('/director/casting-calls')}
                        className="group inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 border border-transparent text-base font-medium rounded-xl text-white hover:from-blue-600 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                      >
                        <svg className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        View Casting Calls
                      </button>
                    </div>
                  )}
                </div>
            )}
          </div>

          {/* Enhanced Pagination */}
          {totalPages > 1 && (
            <div className="bg-white/70 backdrop-blur-sm px-6 py-4 flex items-center justify-between shadow-xl rounded-2xl mt-6 border border-white/20">
              <div className="absolute inset-0 bg-gradient-to-r from-white/50 to-gray-50/30 rounded-2xl"></div>
              <div className="relative w-full">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-xl text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-xl text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700 font-medium">
                      Showing{' '}
                      <span className="font-bold text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, totalApplications)}</span>
                      {' '}to{' '}
                      <span className="font-bold text-gray-900">{Math.min(currentPage * itemsPerPage, totalApplications)}</span>
                      {' '}of{' '}
                      <span className="font-bold text-gray-900">{totalApplications}</span>
                      {' '}results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-xl shadow-lg -space-x-px bg-white/80 backdrop-blur-sm border border-gray-200" aria-label="Pagination">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-3 py-2 rounded-l-xl border-r border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                      >
                        <span className="sr-only">Previous</span>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      
                      {/* Enhanced Page Numbers */}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border-r border-gray-200 text-sm font-semibold transition-all duration-200 ${
                              currentPage === pageNum
                                ? 'z-10 bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="relative inline-flex items-center px-3 py-2 rounded-r-xl text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                      >
                        <span className="sr-only">Next</span>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      </main>
    </div>
  );
}

// Loading component for Suspense boundary
function ApplicationsLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading applications...</p>
        </div>
      </div>
    </div>
  );
}

// Main export component with Suspense boundary
export default function DirectorApplications() {
  return (
    <Suspense fallback={<ApplicationsLoading />}>
      <DirectorApplicationsContent />
    </Suspense>
  );
}