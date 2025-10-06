'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface CastingCall {
  id: number;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  status: string;
  posterImage?: string;
  posterImagePublicId?: string;
  createdAt: string;
  applications: Array<{
    id: number;
    status: string;
    createdAt: string;
    talent: {
      id: number;
      firstName?: string;
      lastName?: string;
      user: {
        name: string;
        email: string;
      };
    };
  }>;
  castingDirector: {
    user: {
      name: string;
    };
  };
}

export default function CastingCallDetail() {
  const [castingCall, setCastingCall] = useState<CastingCall | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [imageAspectRatio, setImageAspectRatio] = useState<'standard' | 'wide' | 'square' | 'tall'>('standard');
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  useEffect(() => {
    if (id) {
      fetchCastingCall();
    }
    fetchUserProfile();
  }, [id]);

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

  const fetchCastingCall = async () => {
    try {
      const response = await fetch(`/api/director/casting-calls/${id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setCastingCall(data.castingCall);
      } else if (response.status === 401) {
        router.push('/login');
      } else if (response.status === 404) {
        router.push('/director/casting-calls');
      } else {
        console.error('Failed to fetch casting call');
      }
    } catch (error) {
      console.error('Failed to fetch casting call:', error);
      router.push('/director/casting-calls');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-green-100 text-green-800';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getApplicationStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-gradient-to-br from-yellow-100 to-amber-200 text-yellow-800 border-yellow-200/50';
      case 'REVIEWED':
        return 'bg-gradient-to-br from-blue-100 to-indigo-200 text-blue-800 border-blue-200/50';
      case 'SHORTLISTED':
        return 'bg-gradient-to-br from-purple-100 to-pink-200 text-purple-800 border-purple-200/50';
      case 'REJECTED':
        return 'bg-gradient-to-br from-red-100 to-pink-200 text-red-800 border-red-200/50';
      case 'SELECTED':
        return 'bg-gradient-to-br from-green-100 to-emerald-200 text-green-800 border-green-200/50';
      default:
        return 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800 border-gray-200/50';
    }
  };

  const isDeadlinePassed = (deadline: string) => {
    return new Date(deadline) < new Date();
  };

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    const aspectRatio = img.naturalWidth / img.naturalHeight;
    
    if (aspectRatio > 1.7) {
      setImageAspectRatio('wide'); // Landscape/wide images (16:9, etc.)
    } else if (aspectRatio > 0.9 && aspectRatio < 1.1) {
      setImageAspectRatio('square'); // Square images
    } else if (aspectRatio < 0.6) {
      setImageAspectRatio('tall'); // Very tall images
    } else {
      setImageAspectRatio('standard'); // Standard poster ratio (2:3)
    }
  };

  const getPosterContainerClass = () => {
    switch (imageAspectRatio) {
      case 'wide':
        return 'poster-container-wide';
      case 'square':
        return 'poster-container-square';
      case 'tall':
        return 'poster-container-standard'; // Use standard for very tall images
      default:
        return 'poster-container-standard';
    }
  };

  const getPosterImageClass = () => {
    switch (imageAspectRatio) {
      case 'wide':
        return 'poster-letterbox';
      case 'square':
        return 'poster-adaptive';
      case 'tall':
        return 'poster-image'; // Use cover for tall images
      default:
        return 'poster-image';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        
        <div className="flex items-center justify-center py-12">
          <div className="text-center bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="relative">
              <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 opacity-20 animate-pulse"></div>
            </div>
            <p className="mt-6 text-gray-700 font-medium text-lg">Loading casting call details...</p>
            <p className="mt-2 text-sm text-gray-500">Please wait while we fetch the information</p>
          </div>
        </div>
      </div>
    );
  }

  if (!castingCall) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        
        <div className="flex items-center justify-center py-12">
          <div className="text-center max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-red-100 via-red-50 to-pink-100 flex items-center justify-center shadow-2xl mb-6 border border-red-200/30">
              <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-4">
              Casting Call Not Found
            </h3>
            <p className="text-gray-600 mb-8 leading-relaxed">
              The casting call you're looking for doesn't exist or may have been removed.
            </p>
            <button
              onClick={() => router.push('/director/casting-calls')}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl hover:from-blue-700 hover:to-purple-700 transform hover:-translate-y-1 transition-all duration-300 border border-white/20"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Casting Calls
            </button>
          </div>
        </div>
      </div>
    );
  }

  const deadlinePassed = isDeadlinePassed(castingCall.deadline);
  const pendingApplications = castingCall.applications.filter(app => app.status === 'PENDING').length;
  const totalApplications = castingCall.applications.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      

      {/* Header Section with Portrait Poster */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-start gap-6">
            {/* Back Button */}
            <button
              onClick={() => router.push('/director/casting-calls')}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-300 group mt-1"
            >
              <svg className="h-4 w-4 text-gray-600 group-hover:text-gray-800 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Portrait Poster */}
            <div className="flex-shrink-0">
              {castingCall.posterImage ? (
                <div className="relative group">
                  <div className={`poster-container ${getPosterContainerClass()} rounded-2xl shadow-2xl border-4 border-white overflow-hidden`}>
                    <img
                      src={castingCall.posterImage}
                      alt={castingCall.title}
                      className={`w-full h-full image-optimize ${getPosterImageClass()}`}
                      loading="lazy"
                      decoding="async"
                      onLoad={handleImageLoad}
                      onError={(e) => {
                        // Fallback for broken images
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl pointer-events-none"></div>
                  {/* Poster overlay badge */}
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/70 text-white backdrop-blur-sm">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Official Poster
                    </span>
                  </div>
                  {/* Aspect ratio indicator for debugging */}
                  {process.env.NODE_ENV === 'development' && (
                    <div className="absolute bottom-4 right-4">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-blue-500/80 text-white">
                        {imageAspectRatio}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-48 h-72 bg-gradient-to-br from-slate-100 via-gray-200 to-slate-300 rounded-xl shadow-lg border-2 border-white flex flex-col items-center justify-center text-center p-4">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-bold text-gray-700 mb-1">{castingCall.title}</h3>
                  <p className="text-xs text-gray-500 mb-3">No poster uploaded</p>
                  <div className="w-full h-1.5 bg-gray-200 rounded-full">
                    <div className="w-3/4 h-1.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Casting Call Active</p>
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="flex-1 min-w-0">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Casting Call
                  </span>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                      castingCall.status === 'OPEN' 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        castingCall.status === 'OPEN' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                      }`}></div>
                      {castingCall.status}
                    </span>
                    {deadlinePassed && (
                      <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold bg-red-100 text-red-800 border border-red-200">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Deadline Passed
                      </span>
                    )}
                  </div>
                </div>
                
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 leading-tight">
                  {castingCall.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-4">
                  <span className="flex items-center bg-gray-50 rounded-lg px-3 py-1.5 text-sm">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4M3 11h18a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V13a2 2 0 012-2z" />
                    </svg>
                    Created {new Date(castingCall.createdAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                  <span className="flex items-center bg-gray-50 rounded-lg px-3 py-1.5 text-sm">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {totalApplications} Applications
                  </span>
                  <span className="flex items-center bg-gray-50 rounded-lg px-3 py-1.5 text-sm">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {castingCall.castingDirector.user.name}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => router.push(`/director/casting-calls/${id}/edit`)}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md group text-sm"
                  >
                    <svg className="h-4 w-4 mr-1.5 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => router.push(`/director/applications?castingCall=${castingCall.id}`)}
                    className="inline-flex items-center px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-all duration-300 shadow-md text-sm"
                  >
                    <svg className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Applications
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                    }}
                    className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-all duration-300 text-sm"
                  >
                    <svg className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 bg-gray-50">
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Total Applications</p>
                <p className="text-xl font-bold text-gray-900">{totalApplications}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Pending Review</p>
                <p className="text-xl font-bold text-gray-900">{pendingApplications}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Shortlisted</p>
                <p className="text-xl font-bold text-gray-900">
                  {castingCall.applications.filter(app => app.status === 'SHORTLISTED').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Selected</p>
                <p className="text-xl font-bold text-gray-900">
                  {castingCall.applications.filter(app => app.status === 'SELECTED').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Applications Section - First */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Applications ({totalApplications})
                </h2>
                <button
                  onClick={() => router.push(`/director/applications?castingCall=${castingCall.id}`)}
                  className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm"
                >
                  View All
                  <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-4">
              {castingCall.applications.length > 0 ? (
                <div className="space-y-4">
                  {castingCall.applications.slice(0, 5).map((application) => (
                    <div key={application.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                              <span className="text-sm font-bold text-white">
                                {application.talent.firstName 
                                  ? `${application.talent.firstName.charAt(0)}${application.talent.lastName?.charAt(0) || ''}`
                                  : application.talent.user.name.charAt(0)
                                }
                              </span>
                            </div>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-semibold text-gray-900">
                              {application.talent.firstName && application.talent.lastName 
                                ? `${application.talent.firstName} ${application.talent.lastName}`
                                : application.talent.user.name
                              }
                            </p>
                            <p className="text-xs text-gray-500">
                              Applied {new Date(application.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium ${getApplicationStatusColor(application.status)}`}>
                            {application.status}
                          </span>
                          <button
                            onClick={() => router.push(`/director/applications/${application.id}`)}
                            className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {castingCall.applications.length > 5 && (
                    <div className="text-center pt-4">
                      <button
                        onClick={() => router.push(`/director/applications?castingCall=${castingCall.id}`)}
                        className="inline-flex items-center px-4 py-2 text-blue-600 font-medium hover:text-blue-700 transition-colors duration-200"
                      >
                        View {castingCall.applications.length - 5} more applications
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-base font-medium text-gray-900 mb-1">No applications yet</h3>
                  <p className="text-sm text-gray-500">Applications will appear here once talent starts applying.</p>
                </div>
              )}
            </div>
          </div>

          {/* Casting Call Details - Second */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 flex items-center">
                <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Casting Call Details
              </h2>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></div>
                    Project Description
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed text-sm">{castingCall.description}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></div>
                    Talent Requirements
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed text-sm">{castingCall.requirements}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></div>
                    Application Deadline
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-gray-900 font-semibold text-sm">
                      {new Date(castingCall.deadline).toLocaleString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short', 
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                      {deadlinePassed && (
                        <span className="text-red-600 ml-2 inline-flex items-center text-xs">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          (Expired)
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 