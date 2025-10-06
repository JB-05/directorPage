'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface MediaItem {
  id: number;
  type: string;
  url: string;
  title?: string;
  createdAt: string;
}

interface TalentProfile {
  id: number;
  firstName?: string;
  lastName?: string;
  gender?: string;
  currentAddress?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  nationality?: string;
  languagesSpoken?: string;
  height?: number;
  bodyType?: string;
  skinTone?: string;
  eyeColor?: string;
  hairColor?: string;
  hairLength?: string;
  hairType?: string;
  actingTraining?: string;
  fluencyLanguages?: string;
  specialSkills?: string;
  actingExperience?: string;
  willingToRelocate?: boolean;
  availability?: string;
  rolePreference?: string;
  restrictions?: string;
  instagramHandle?: string;
  facebookHandle?: string;
  imdbProfile?: string;
  youtubeChannel?: string;
  user: {
    name: string;
    email: string;
    createdAt: string;
  };
  applications: Array<{
    id: number;
    status: string;
    createdAt: string;
    castingCall: {
      id: number;
      title: string;
      status: string;
    };
  }>;
  mediaUploads?: MediaItem[];
}

// Media Viewer Modal Component
function MediaViewer({ 
  media, 
  currentIndex, 
  isOpen, 
  onClose, 
  onNext, 
  onPrevious 
}: {
  media: MediaItem[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}) {
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          onPrevious();
          break;
        case 'ArrowRight':
          onNext();
          break;
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [isOpen, onClose, onNext, onPrevious]);

  if (!isOpen || !media[currentIndex]) return null;

  const currentMedia = media[currentIndex];
  const isImage = currentMedia.type?.toLowerCase().includes('photo') || 
                  currentMedia.type?.toLowerCase().includes('image') ||
                  currentMedia.url?.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i);
  const isVideo = currentMedia.type?.toLowerCase().includes('video') ||
                  currentMedia.url?.match(/\.(mp4|webm|ogg|avi|mov)$/i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-white/95 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative z-10 max-w-7xl max-h-full mx-4 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 text-slate-800">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold">
              {currentMedia.title || `Media ${currentIndex + 1}`}
            </h3>
            <span className="text-sm text-slate-500">
              {currentIndex + 1} of {media.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-all duration-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Media Content */}
        <div className="flex-1 flex items-center justify-center relative">
          {/* Previous Button */}
          {media.length > 1 && (
            <button
              onClick={onPrevious}
              className="absolute left-4 z-10 p-3 bg-white/80 hover:bg-white text-slate-700 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Media Display */}
          <div className="max-w-full max-h-full">
            {isImage ? (
              <img
                src={currentMedia.url}
                alt={currentMedia.title || 'Media content'}
                className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
                onError={(e) => {
                  console.error('Image failed to load in viewer:', currentMedia.url);
                }}
              />
            ) : isVideo ? (
              <video
                src={currentMedia.url}
                controls
                className="max-w-full max-h-[80vh] rounded-lg shadow-2xl"
                autoPlay={false}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="flex items-center justify-center bg-gray-100 border-2 border-gray-200 rounded-lg p-12 min-w-96 min-h-96">
                <div className="text-center text-gray-700">
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg mb-2">{currentMedia.type}</p>
                  <a 
                    href={currentMedia.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    Download File
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Next Button */}
          {media.length > 1 && (
            <button
              onClick={onNext}
              className="absolute right-4 z-10 p-3 bg-white/80 hover:bg-white text-slate-700 rounded-full transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-slate-700">
          <p className="text-sm text-slate-500">
            Uploaded {new Date(currentMedia.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
          {media.length > 1 && (
            <p className="text-xs text-slate-400 mt-2">
              Use arrow keys or buttons to navigate • Press ESC to close
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DirectorTalentDetail({ params }: { params: Promise<{ id: string }> }) {
  const [talent, setTalent] = useState<TalentProfile | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
  
  // Media viewer state
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  
  const router = useRouter();

  // Media viewer functions
  const openMediaViewer = (index: number) => {
    setCurrentMediaIndex(index);
    setIsViewerOpen(true);
  };

  const closeMediaViewer = () => {
    setIsViewerOpen(false);
  };

  const nextMedia = () => {
    if (talent?.mediaUploads) {
      setCurrentMediaIndex((prev) => 
        prev >= talent.mediaUploads!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const previousMedia = () => {
    if (talent?.mediaUploads) {
      setCurrentMediaIndex((prev) => 
        prev <= 0 ? talent.mediaUploads!.length - 1 : prev - 1
      );
    }
  };

  useEffect(() => {
    const resolveParams = async () => {
      try {
        const resolved = await params;
        setResolvedParams(resolved);
      } catch (error) {
        console.error('Error resolving params:', error);
        setError('Failed to load page parameters');
      }
    };
    
    resolveParams();
  }, [params]);

  useEffect(() => {
    if (resolvedParams) {
      fetchUserProfile();
      fetchTalentProfile();
    }
  }, [resolvedParams]);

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

  const fetchTalentProfile = async () => {
    if (!resolvedParams) return;
    
    try {
      setIsLoading(true);
      const response = await fetch(`/api/director/talent/${resolvedParams.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        console.log('📷 Received talent data:', data.talent);
        console.log('📷 Media uploads:', data.talent.mediaUploads);
        setTalent(data.talent);
        setError('');
      } else if (response.status === 401) {
        router.push('/login');
      } else if (response.status === 404) {
        setError('Talent profile not found');
      } else {
        setError('Failed to fetch talent profile');
      }
    } catch (error) {
      console.error('Failed to fetch talent:', error);
      setError('Failed to load talent profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getInitials = (talent: TalentProfile) => {
    if (talent.firstName && talent.lastName) {
      return `${talent.firstName.charAt(0)}${talent.lastName.charAt(0)}`;
    }
    return talent.user.name.charAt(0);
  };

  const getFullName = (talent: TalentProfile) => {
    if (talent.firstName && talent.lastName) {
      return `${talent.firstName} ${talent.lastName}`;
    }
    return talent.user.name;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'REVIEWED':
        return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'SHORTLISTED':
        return 'bg-violet-100 text-violet-700 border-violet-200';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'SELECTED':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-500 mx-auto"></div>
            <p className="mt-4 text-slate-600 font-medium">Loading talent profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50">
        
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={() => router.push('/director/talent/search')}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl text-teal-700 bg-teal-100 hover:bg-teal-200 transition-colors duration-200"
              >
                ← Back to Talent Search
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!talent) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50">
      {/* Subtle Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-30">
          <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-100/40 rounded-full mix-blend-normal filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 -right-4 w-96 h-96 bg-teal-100/30 rounded-full mix-blend-normal filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-slate-100/20 rounded-full mix-blend-normal filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto py-16 px-8 sm:px-10 lg:px-12">
        {/* Breadcrumb */}
        <div className="mb-16">
          <nav className="flex items-center space-x-4 text-sm">
            <button
              onClick={() => router.push('/director/talent/search')}
              className="flex items-center text-slate-500 hover:text-slate-700 transition-colors duration-200 bg-white/80 backdrop-blur-sm rounded-xl px-5 py-3 border border-slate-200/50 shadow-sm hover:shadow-md hover:bg-white/90 font-medium"
            >
              <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Search
            </button>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600 font-medium">Talent Profile</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="mb-16">
          <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-8 lg:p-12 shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-6 sm:space-y-0 sm:space-x-8 lg:space-x-10">
                <div className="relative">
                  <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-2xl bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center shadow-md">
                    <span className="text-2xl sm:text-4xl font-bold text-white">
                      {getInitials(talent)}
                    </span>
                  </div>
                  <div className="absolute -bottom-2 -right-2 sm:-bottom-3 sm:-right-3 w-8 h-8 sm:w-10 sm:h-10 bg-emerald-400 rounded-full border-4 border-white flex items-center justify-center shadow-md">
                    <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
                    {getFullName(talent)}
                  </h1>
                  <p className="text-slate-500 text-base sm:text-lg mb-1">{talent.user.email}</p>
                  {talent.phoneNumber && (
                    <p className="text-slate-400 text-sm sm:text-base">{talent.phoneNumber}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
                <button
                  onClick={() => router.push('/director/applications')}
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-teal-500 text-white font-medium rounded-xl shadow-md hover:bg-teal-600 hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View Applications
                </button>
                <button
                  onClick={() => router.push('/director/casting-calls')}
                  className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white text-slate-600 font-medium rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:shadow-sm transition-all duration-200"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5 mr-2 sm:mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  My Casting Calls
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats and Recent Applications Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-16">
          {/* Quick Stats */}
          <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 lg:p-8 shadow-sm">
            <div className="flex items-center mb-6 lg:mb-8">
              <div className="w-10 h-10 bg-slate-600 rounded-xl flex items-center justify-center mr-4">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl lg:text-2xl font-bold text-slate-800">Quick Stats</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              <div className="bg-slate-50/80 rounded-xl p-3 lg:p-4 border border-slate-100">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <span className="text-2xl lg:text-3xl font-bold text-slate-800 mr-2">{talent.applications.length}</span>
                    <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                  </div>
                  <span className="text-slate-500 text-xs lg:text-sm font-semibold">Total Applications</span>
                </div>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3 lg:p-4 border border-slate-100">
                <div className="text-center">
                  <span className="text-base lg:text-lg font-semibold text-slate-800 block mb-1">
                    {formatDate(talent.user.createdAt)}
                  </span>
                  <span className="text-slate-500 text-xs lg:text-sm font-semibold">Member Since</span>
                </div>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3 lg:p-4 border border-slate-100">
                <div className="text-center">
                  <span className="text-2xl lg:text-3xl font-bold text-slate-800 block mb-1">
                    {talent.mediaUploads?.length || 0}
                  </span>
                  <span className="text-slate-500 text-xs lg:text-sm font-semibold">Media Uploads</span>
                </div>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3 lg:p-4 border border-slate-100">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-400 mr-2"></div>
                    <span className="text-base lg:text-lg font-semibold text-emerald-600">Active</span>
                  </div>
                  <span className="text-slate-500 text-xs lg:text-sm font-semibold">Profile Status</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Applications */}
          {talent.applications.length > 0 ? (
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 lg:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl lg:text-2xl font-bold text-slate-800">Recent Applications</h3>
                <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              
              {/* Fixed height container for consistent layout */}
              <div className="space-y-3">
                {/* Always show exactly 3 applications (or fill with placeholders) */}
                {Array.from({ length: 3 }, (_, index) => {
                  const application = talent.applications[index];
                  
                  if (application) {
                    return (
                      <div key={application.id} className="bg-slate-50/80 rounded-xl p-3 lg:p-4 border border-slate-100 hover:bg-slate-100/50 hover:shadow-sm hover:border-slate-200 transition-all duration-200">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm lg:text-base font-semibold text-slate-800 truncate mb-1">
                              {application.castingCall.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              Applied {formatDate(application.createdAt)}
                            </p>
                          </div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border flex-shrink-0 ${getStatusColor(application.status)}`}>
                            {application.status.toLowerCase()}
                          </span>
                        </div>
                      </div>
                    );
                  } else {
                    // Placeholder for empty slots to maintain consistent height
                    return (
                      <div key={`placeholder-${index}`} className="bg-slate-50/40 rounded-xl p-3 lg:p-4 border border-slate-100/50 opacity-50">
                        <div className="flex items-center justify-center h-12 lg:h-14">
                          <p className="text-xs text-slate-400">No more applications</p>
                        </div>
                      </div>
                    );
                  }
                })}
                
                {/* View More/All button with consistent positioning */}
                <div className="text-center pt-2">
                  {talent.applications.length > 3 ? (
                    <button
                      onClick={() => router.push(`/director/applications?search=${talent.user.email}`)}
                      className="text-teal-600 hover:text-teal-700 font-medium transition-colors duration-200 hover:underline underline-offset-2 text-sm"
                    >
                      View all {talent.applications.length} applications →
                    </button>
                  ) : (
                    <button
                      onClick={() => router.push(`/director/applications?search=${talent.user.email}`)}
                      className="text-teal-600 hover:text-teal-700 font-medium transition-colors duration-200 hover:underline underline-offset-2 text-sm"
                    >
                      View applications →
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 lg:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl lg:text-2xl font-bold text-slate-800">Recent Applications</h3>
                <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              
              {/* Fixed height container matching the applications view */}
              <div className="space-y-3">
                {/* Empty state with same height as 3 application slots */}
                <div className="flex items-center justify-center h-48 lg:h-56">
                  <div className="text-center">
                    <svg className="w-10 h-10 lg:w-12 lg:h-12 text-slate-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-base lg:text-lg text-slate-500 mb-2">No applications yet</p>
                    <p className="text-slate-400 text-sm lg:text-base">This talent hasn't applied to any casting calls.</p>
                  </div>
                </div>
                
                {/* Consistent button positioning */}
                <div className="text-center pt-2">
                  <button
                    onClick={() => router.push('/director/casting-calls')}
                    className="text-teal-600 hover:text-teal-700 font-medium transition-colors duration-200 hover:underline underline-offset-2 text-sm"
                  >
                    Create casting call →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Left Column - Main Content */}
          <div className="xl:col-span-9 space-y-8 lg:space-y-12">
            {/* Personal Information */}
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 lg:p-10 shadow-sm">
              <div className="flex items-center mb-6 lg:mb-10">
                <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h2 className="text-xl lg:text-2xl font-bold text-slate-800">Personal Information</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-8">
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">First Name</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.firstName || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Last Name</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.lastName || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Age</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">
                    {talent.dateOfBirth ? `${calculateAge(talent.dateOfBirth)} years old` : 'Not provided'}
                  </dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Gender</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.gender || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Nationality</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.nationality || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Languages Spoken</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.languagesSpoken || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100 sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Current Address</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.currentAddress || 'Not provided'}</dd>
                </div>
              </div>
            </div>

            {/* Physical Attributes */}
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 lg:p-10 shadow-sm">
              <div className="flex items-center mb-6 lg:mb-10">
                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h2 className="text-xl lg:text-2xl font-bold text-slate-800">Physical Attributes</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Height</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.height ? `${talent.height} cm` : 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Body Type</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.bodyType || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Skin Tone</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.skinTone || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Eye Color</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.eyeColor || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Hair Color</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.hairColor || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Hair Length</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.hairLength || 'Not provided'}</dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-4 lg:p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Hair Type</dt>
                  <dd className="text-lg lg:text-xl font-medium text-slate-800">{talent.hairType || 'Not provided'}</dd>
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-10 shadow-sm">
              <div className="flex items-center mb-10">
                <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Professional Information</h2>
              </div>
              <div className="space-y-8">
                <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Acting Experience</dt>
                  <dd className="text-slate-800 text-lg font-medium leading-relaxed whitespace-pre-wrap">
                    {talent.actingExperience || 'Not provided'}
                  </dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Acting Training</dt>
                  <dd className="text-slate-800 text-lg font-medium leading-relaxed whitespace-pre-wrap">
                    {talent.actingTraining || 'Not provided'}
                  </dd>
                </div>
                <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                  <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Special Skills</dt>
                  <dd className="text-slate-800">
                    {talent.specialSkills ? (
                      <div className="flex flex-wrap gap-2">
                        {talent.specialSkills.split(',').map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-teal-50 text-teal-700 border border-teal-200"
                          >
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-lg font-medium">Not provided</span>
                    )}
                  </dd>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Role Preferences</dt>
                    <dd className="text-xl font-medium text-slate-800">{talent.rolePreference || 'Not provided'}</dd>
                  </div>
                  <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Availability</dt>
                    <dd className="text-xl font-medium text-slate-800">{talent.availability || 'Not provided'}</dd>
                  </div>
                  <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Willing to Relocate</dt>
                    <dd className="flex items-center">
                      {talent.willingToRelocate !== undefined ? (
                        <>
                          <div className={`w-4 h-4 rounded-full mr-3 ${talent.willingToRelocate ? 'bg-emerald-400' : 'bg-rose-400'}`}></div>
                          <span className={`text-xl font-medium ${talent.willingToRelocate ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {talent.willingToRelocate ? 'Yes' : 'No'}
                          </span>
                        </>
                      ) : (
                        <span className="text-xl font-medium text-slate-800">Not provided</span>
                      )}
                    </dd>
                  </div>
                  <div className="bg-slate-50/80 rounded-xl p-6 border border-slate-100">
                    <dt className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Restrictions</dt>
                    <dd className="text-xl font-medium text-slate-800">{talent.restrictions || 'Not provided'}</dd>
                  </div>
                </div>
              </div>
            </div>

            {/* Media Gallery */}
            {talent.mediaUploads && talent.mediaUploads.length > 0 ? (
              <div className="bg-white/90 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-10 shadow-sm">
                <div className="flex items-center mb-10">
                  <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center mr-4">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800">Media Gallery</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {talent.mediaUploads.map((media, index) => (
                    <div key={media.id} className="group relative">
                      <div 
                        className="w-full aspect-square rounded-2xl bg-slate-50 cursor-pointer border border-slate-200 overflow-hidden transform transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-lg group-hover:ring-2 group-hover:ring-slate-200/50"
                        onClick={() => openMediaViewer(index)}
                      >
                        <img
                          src={media.url}
                          alt={media.title || 'Portfolio image'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const fallbackDiv = e.currentTarget.nextElementSibling as HTMLElement;
                            if (fallbackDiv) {
                              fallbackDiv.style.display = 'flex';
                            }
                          }}
                        />
                        <div className="hidden w-full h-full bg-gradient-to-br from-white/90 to-slate-50/95 backdrop-blur-sm items-center justify-center rounded-2xl border border-slate-100/50">
                          <div className="text-center text-slate-400">
                            <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm font-medium opacity-60">Image unavailable</p>
                          </div>
                        </div>
                        
                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center rounded-2xl">
                          <svg className="w-12 h-12 text-white opacity-90" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                          </svg>
                        </div>
                      </div>
                      
                      {media.title && (
                        <div className="mt-4">
                          <p className="text-sm font-medium text-slate-800 truncate">{media.title}</p>
                          <p className="text-xs text-slate-400 mt-1">
                            Uploaded {formatDate(media.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white/75 backdrop-blur-lg border border-slate-200 rounded-3xl p-8 shadow-lg ring-1 ring-slate-100/50">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-heading font-extrabold text-slate-800">Media Gallery</h2>
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-600 to-orange-700 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-slate-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-xl text-slate-500">No media uploaded yet</p>
                  <p className="text-slate-400 mt-2">This talent hasn't shared any portfolio images or videos.</p>
                </div>
              </div>
            )}

            {/* Social Media & Links */}
            <div className="bg-white/75 backdrop-blur-lg border border-slate-200 rounded-3xl p-8 shadow-lg ring-1 ring-slate-100/50">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-heading font-extrabold text-slate-800">Social Media & Links</h2>
                <div className="w-12 h-12 bg-gradient-to-br from-pink-600 via-rose-500 to-pink-700 rounded-xl flex items-center justify-center shadow-lg ring-2 ring-pink-200/30">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="data-card-enhanced rounded-2xl p-6">
                  <dt className="text-sm font-heading font-semibold text-slate-500 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-3 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                    Instagram
                  </dt>
                  <dd>
                    {talent.instagramHandle ? (
                      <a
                        href={`https://instagram.com/${talent.instagramHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-body font-semibold text-pink-600 hover:text-pink-700 transition-colors duration-200"
                      >
                        @{talent.instagramHandle}
                      </a>
                    ) : (
                      <span className="text-lg font-body font-medium text-slate-500">Not provided</span>
                    )}
                  </dd>
                </div>
                <div className="data-card-enhanced rounded-2xl p-6">
                  <dt className="text-sm font-heading font-semibold text-slate-500 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-3 text-blue-600" fill="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Facebook
                  </dt>
                  <dd>
                    {talent.facebookHandle ? (
                      <a
                        href={`https://facebook.com/${talent.facebookHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-body font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-200"
                      >
                        {talent.facebookHandle}
                      </a>
                    ) : (
                      <span className="text-lg font-body font-medium text-slate-500">Not provided</span>
                    )}
                  </dd>
                </div>
                <div className="data-card-enhanced rounded-2xl p-6">
                  <dt className="text-sm font-heading font-semibold text-slate-500 mb-3 flex items-center">
                    <div className="w-8 h-5 mr-3 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-sm flex items-center justify-center shadow-sm border border-yellow-500/20">
                      <span className="text-black font-bold text-xs tracking-tight">IMDb</span>
                    </div>
                    IMDb
                  </dt>
                  <dd>
                    {talent.imdbProfile ? (
                      <a
                        href={talent.imdbProfile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-body font-semibold text-amber-600 hover:text-amber-700 transition-colors duration-200"
                      >
                        View Profile
                      </a>
                    ) : (
                      <span className="text-lg font-body font-medium text-slate-500">Not provided</span>
                    )}
                  </dd>
                </div>
                <div className="data-card-enhanced rounded-2xl p-6">
                  <dt className="text-sm font-heading font-semibold text-slate-500 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-3 text-red-600" fill="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    YouTube
                  </dt>
                  <dd>
                    {talent.youtubeChannel ? (
                      <a
                        href={talent.youtubeChannel}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-body font-semibold text-red-600 hover:text-red-700 transition-colors duration-200"
                      >
                        View Channel
                      </a>
                    ) : (
                      <span className="text-lg font-body font-medium text-slate-500">Not provided</span>
                    )}
                  </dd>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Quick Actions */}
          <div className="xl:col-span-3">
            <div className="sticky top-8 space-y-6">
              {/* Advanced Quick Actions Sidebar */}
              <div className="bg-gradient-to-br from-white/95 to-slate-50/95 backdrop-blur-sm border border-slate-200/50 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md mr-4">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Quick Actions</h3>
                    <p className="text-sm text-slate-500">Manage talent efficiently</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {/* Primary Action */}
                  <button
                    onClick={() => router.push(`/director/applications?search=${talent.user.email}`)}
                    className="w-full group relative overflow-hidden bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <div className="relative flex items-center justify-center">
                      <svg className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      View All Applications
                    </div>
                  </button>

                  {/* Secondary Actions */}
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      onClick={() => router.push('/director/casting-calls')}
                      className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border border-blue-200 text-blue-700 font-medium py-3 px-4 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center group"
                    >
                      <svg className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      My Casting Calls
                    </button>
                    
                    <button
                      onClick={() => router.push('/director/talent/search')}
                      className="w-full bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200 text-emerald-700 font-medium py-3 px-4 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center group"
                    >
                      <svg className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                      Find More Talent
                    </button>
                  </div>

                  {/* Contact Actions */}
                  <div className="border-t border-slate-200/50 pt-4 mt-6">
                    <p className="text-sm font-semibold text-slate-600 mb-3">Contact Options</p>
                    <div className="space-y-2">
                      <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium py-2 px-3 rounded-lg hover:shadow-sm transition-all duration-200 flex items-center justify-center text-sm group">
                        <svg className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Send Message
                      </button>
                      {talent.phoneNumber && (
                        <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium py-2 px-3 rounded-lg hover:shadow-sm transition-all duration-200 flex items-center justify-center text-sm group">
                          <svg className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          Call Talent
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick Stats Summary */}
                  <div className="border-t border-slate-200/50 pt-4 mt-6">
                    <p className="text-sm font-semibold text-slate-600 mb-3">Quick Overview</p>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-teal-600">{talent.applications.length}</div>
                        <div className="text-xs text-slate-500">Applications</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-purple-600">{talent.mediaUploads?.length || 0}</div>
                        <div className="text-xs text-slate-500">Media Files</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Media Viewer Modal */}
      {isViewerOpen && (
        <MediaViewer
          media={talent?.mediaUploads || []}
          currentIndex={currentMediaIndex}
          isOpen={isViewerOpen}
          onClose={closeMediaViewer}
          onNext={nextMedia}
          onPrevious={previousMedia}
        />
      )}
    </div>
  );
}