'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';

// Route segment config to prevent static generation
export const dynamic = 'force-dynamic';

interface Talent {
  id: number;
  firstName?: string;
  lastName?: string;
  gender?: string;
  currentAddress?: string;
  phoneNumber?: string;
  languagesSpoken?: string;
  height?: number;
  actingExperience?: string;
  specialSkills?: string;
  actingTraining?: string;
  dateOfBirth?: string;
  age?: number;
  portfolioUrl?: string;
  headshots?: string;
  user: {
    name: string;
    email: string;
    createdAt: string;
    image?: string;
  };
  mediaUploads?: Array<{
    id: number;
    type: string;
    url: string;
    title?: string;
  }>;
  applications: Array<{
    id: number;
    status: string;
    castingCall: {
      id: number;
      title: string;
    };
  }>;
}

interface FilterOptions {
  genders: Array<{ value: string; count: number }>;
  locations: string[];
  skills: string[];
}

function DirectorTalentSearchContent() {
  const [talents, setTalents] = useState<Talent[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    genders: [],
    locations: [],
    skills: [],
  });
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedSkills, setSelectedSkills] = useState('');
  const [selectedExperience, setSelectedExperience] = useState('');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTalents, setTotalTalents] = useState(0);
  const [itemsPerPage] = useState(20);
  
  // View mode
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Initialize filters from URL params
    const urlSearch = searchParams.get('search');
    const urlGender = searchParams.get('gender');
    const urlLocation = searchParams.get('location');
    const urlSkills = searchParams.get('skills');
    const urlMinAge = searchParams.get('minAge');
    const urlMaxAge = searchParams.get('maxAge');
    const urlSort = searchParams.get('sortBy');
    const urlPage = searchParams.get('page');
    
    if (urlSearch) setSearchTerm(urlSearch);
    if (urlGender) setSelectedGender(urlGender);
    if (urlLocation) setSelectedLocation(urlLocation);
    if (urlSkills) setSelectedSkills(urlSkills);
    if (urlMinAge) setMinAge(urlMinAge);
    if (urlMaxAge) setMaxAge(urlMaxAge);
    if (urlSort) setSortBy(urlSort);
    if (urlPage) setCurrentPage(parseInt(urlPage));

    fetchUserProfile();
    fetchTalents();
  }, [searchParams]);

  useEffect(() => {
    fetchTalents();
  }, [searchTerm, selectedGender, selectedLocation, selectedSkills, selectedExperience, minAge, maxAge, sortBy, currentPage]);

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

  const fetchTalents = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      
      if (searchTerm) params.append('search', searchTerm);
      if (selectedGender) params.append('gender', selectedGender);
      if (selectedLocation) params.append('location', selectedLocation);
      if (selectedSkills) params.append('skills', selectedSkills);
      if (selectedExperience) params.append('experienceLevel', selectedExperience);
      if (minAge) params.append('minAge', minAge);
      if (maxAge) params.append('maxAge', maxAge);
      params.append('sortBy', sortBy);
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());      // Check if we have a session before making the request
      const session = await fetch('/api/auth/session');
      const sessionData = await session.json();
      
      if (!sessionData?.user) {
        console.log('No active session, redirecting to login');
        router.push('/login');
        return;
      }

      const response = await fetch(`/api/director/talent/search?${params.toString()}`, {
        credentials: 'include',
        cache: 'no-cache',
      });

      if (response.ok) {
        const data = await response.json();
        setTalents(data.talent);
        setFilterOptions(data.filters);
        setTotalPages(data.pagination.totalPages);
        setTotalTalents(data.pagination.total);
        setError('');
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        setError('Failed to fetch talent profiles');
      }
    } catch (error) {
      console.error('Failed to fetch talents:', error);
      setError('Failed to load talent profiles. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedGender('');
    setSelectedLocation('');
    setSelectedSkills('');
    setSelectedExperience('');
    setMinAge('');
    setMaxAge('');
    setCurrentPage(1);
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
      month: 'short',
      day: 'numeric',
    });
  };

  const getInitials = (talent: Talent) => {
    if (talent.firstName && talent.lastName) {
      return `${talent.firstName.charAt(0)}${talent.lastName.charAt(0)}`;
    }
    return talent.user.name.charAt(0);
  };

  const getFullName = (talent: Talent) => {
    if (talent.firstName && talent.lastName) {
      return `${talent.firstName} ${talent.lastName}`;
    }
    return talent.user.name;
  };

  const getTalentPhoto = (talent: Talent) => {
    // Only show FULL_FACE_PHOTO from media uploads, nothing else
    
    // Check for uploaded media - only face photos
    if (talent.mediaUploads && talent.mediaUploads.length > 0) {
      // Look specifically for face photos only
      const facePhoto = talent.mediaUploads.find(media => 
        media.type === 'FULL_FACE_PHOTO'
      );
      if (facePhoto && facePhoto.url) {
        return facePhoto.url;
      }
    }
    
    // Return null if no face photo is found - show initials instead
    return null;
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.target as HTMLImageElement;
    img.style.display = 'none';
    // Show the fallback initials container
    const fallback = img.nextElementSibling as HTMLElement;
    if (fallback) {
      fallback.style.display = 'flex';
    }
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.target as HTMLImageElement;
    img.style.opacity = '1';
  };

  if (isLoading && talents.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center max-w-lg mx-auto">
            {/* Enhanced Loading Animation */}
            <div className="relative mb-8">
              <div className="relative mx-auto w-32 h-32">
                {/* Outer ring */}
                <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-spin"></div>
                {/* Inner ring */}
                <div className="absolute inset-2 rounded-full border-4 border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
                {/* Center icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-6 h-6 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Enhanced Loading Card */}
            <div className="bg-gradient-to-br from-white via-white to-blue-50/30 rounded-2xl p-8 shadow-2xl border border-gray-200/50 backdrop-blur-sm">
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Searching for talent...</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">We're finding the perfect actors for your project. This won't take long!</p>
              
              {/* Progress dots */}
              <div className="flex justify-center space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      

      {/* Enhanced Hero Section */}
      <div className="relative bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30 shadow-lg border-b border-gray-100/50 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-100/40 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-gradient-to-tl from-indigo-100/40 to-transparent rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-2">
              <div className="inline-flex items-center px-2 py-1 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-200/50 mb-2">
                <div className="flex items-center space-x-1">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-gray-700">Live talent search</span>
                </div>
              </div>
            </div>
            
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl tracking-tight">
              Find Your Perfect
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600">
                Talent
              </span>
            </h1>
            
            <p className="mt-2 max-w-xl mx-auto text-sm text-gray-600">
              Discover and connect with exceptional actors for your creative vision.
            </p>
            
            {/* Quick stats */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-md border border-gray-200/50 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-center w-8 h-8 mx-auto mb-1 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="text-lg font-bold text-gray-900">{totalTalents}+</div>
                <div className="text-xs text-gray-600">Active Talent</div>
              </div>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-md border border-gray-200/50 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-center w-8 h-8 mx-auto mb-1 bg-purple-100 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div className="text-lg font-bold text-gray-900">24/7</div>
                <div className="text-xs text-gray-600">Search Available</div>
              </div>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-md border border-gray-200/50 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center justify-center w-8 h-8 mx-auto mb-1 bg-indigo-100 rounded-lg">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-lg font-bold text-gray-900">Verified</div>
                <div className="text-xs text-gray-600">Profiles</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Enhanced Stats and View Controls */}
          <div className="mb-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-6 sm:space-y-0">
              <div className="flex items-center space-x-6">
                <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-2xl px-8 py-6 shadow-lg border border-gray-200/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                      <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-gray-900 leading-none">{totalTalents}</p>
                      <p className="text-sm text-gray-600 font-medium">Talent{totalTalents !== 1 ? 's' : ''} Available</p>
                      <div className="mt-1 flex items-center">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                        <span className="text-xs text-green-600 font-medium">Live results</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {(searchTerm || selectedGender || selectedLocation || selectedSkills || selectedExperience || minAge || maxAge) && (
                  <button
                    onClick={clearFilters}
                    className="inline-flex items-center px-6 py-3 text-sm font-semibold text-blue-700 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg border border-blue-200/50 hover:shadow-xl"
                  >
                    <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4l16 16m0-16L4 20" />
                    </svg>
                    Clear All Filters
                    <div className="ml-2 px-2 py-1 bg-blue-200 text-blue-800 rounded-full text-xs font-bold">
                      {[searchTerm, selectedGender, selectedLocation, selectedSkills, selectedExperience, minAge, maxAge].filter(Boolean).length}
                    </div>
                  </button>
                )}
              </div>
              
              <div className="flex items-center space-x-6">
                {/* Enhanced View Mode Toggle */}
                <div className="flex items-center bg-gradient-to-r from-white to-gray-50/50 rounded-2xl shadow-lg border border-gray-200/50 p-2 backdrop-blur-sm">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-xl transition-all duration-300 font-medium text-sm ${
                      viewMode === 'grid'
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                    }`}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-3 rounded-xl transition-all duration-300 font-medium text-sm ${
                      viewMode === 'list'
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                    }`}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                </div>
                
                {/* Enhanced CTA Button */}
                <button
                  onClick={() => router.push('/director/casting-calls')}
                  className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-blue-500/20 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 group-hover:animate-pulse"></div>
                  <svg className="h-5 w-5 mr-3 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  My Casting Calls
                  <div className="ml-2 px-2 py-1 bg-white/20 rounded-full text-xs font-bold">
                    New
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Ultra-Enhanced Search and Filters */}
          <div className="relative bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/20 backdrop-blur-xl shadow-lg rounded-2xl border border-gray-200/50 mb-6 overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100/20 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-100/20 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
            
            {/* Header */}
            <div className="relative px-4 py-4 bg-gradient-to-r from-blue-50/50 via-white to-indigo-50/50 border-b border-gray-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md">
                    <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Advanced Search & Filters</h3>
                    <p className="text-xs text-gray-600">Find the perfect talent with precision filtering</p>
                  </div>
                </div>
                <div className="hidden sm:flex items-center space-x-2">
                  <div className="flex items-center space-x-1 text-xs text-gray-600">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-medium">Real-time search</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative px-4 py-4">
              {/* Premium Main Search */}
              <div className="mb-4">
                <label htmlFor="search" className="block text-sm font-semibold text-gray-800 mb-2">
                  Search Talent
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-12 pr-4 py-3 text-base border border-gray-200/50 rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white placeholder-gray-400"
                    placeholder="Search by name, email, bio, skills, experience, or any talent attribute..."
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    <div className="flex items-center space-x-1">
                      {searchTerm && (
                        <button
                          onClick={() => setSearchTerm('')}
                          className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                        >
                          <svg className="h-3 w-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                      <div className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-medium">
                        ⌘K
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Advanced Filters Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-4">
                {/* Gender Filter */}
                <div className="space-y-2 group">
                  <label htmlFor="gender" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Gender
                  </label>
                  <select
                    id="gender"
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                  >
                    <option value="">All Genders</option>
                    {filterOptions.genders.map((gender) => (
                      <option key={gender.value} value={gender.value}>
                        {gender.value} ({gender.count})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Location Filter */}
                <div className="space-y-2 group">
                  <label htmlFor="location" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Location
                  </label>
                  <select
                    id="location"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                  >
                    <option value="">All Locations</option>
                    {filterOptions.locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age Range */}
                <div className="space-y-2 group">
                  <label htmlFor="minAge" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Min Age
                  </label>
                  <input
                    type="number"
                    id="minAge"
                    value={minAge}
                    onChange={(e) => setMinAge(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                    placeholder="18"
                    min="0"
                    max="100"
                  />
                </div>

                <div className="space-y-2 group">
                  <label htmlFor="maxAge" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Max Age
                  </label>
                  <input
                    type="number"
                    id="maxAge"
                    value={maxAge}
                    onChange={(e) => setMaxAge(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                    placeholder="65"
                    min="0"
                    max="100"
                  />
                </div>

                {/* Experience Level */}
                <div className="space-y-2 group">
                  <label htmlFor="experience" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Experience
                  </label>
                  <select
                    id="experience"
                    value={selectedExperience}
                    onChange={(e) => setSelectedExperience(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                  >
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="professional">Professional</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                {/* Sort By */}
                <div className="space-y-2 group">
                  <label htmlFor="sort" className="block text-xs font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                    Sort By
                  </label>
                  <select
                    id="sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name">Name A-Z</option>
                    <option value="location">Location</option>
                    <option value="experience">Experience</option>
                  </select>
                </div>
              </div>

              {/* Premium Skills Filter */}
              <div className="space-y-2">
                <label htmlFor="skills" className="block text-xs font-semibold text-gray-800">
                  Skills & Specialties
                </label>
                <input
                  type="text"
                  id="skills"
                  value={selectedSkills}
                  onChange={(e) => setSelectedSkills(e.target.value)}
                  className="block w-full px-4 py-2 border border-gray-200/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-white/80 backdrop-blur-sm hover:bg-white text-gray-700 text-sm"
                  placeholder="e.g., singing, dancing, martial arts, stage combat, voice acting..."
                />
                
                {/* Popular Skills Tags */}
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-medium text-gray-600 mr-1">Popular:</span>
                  {filterOptions.skills.slice(0, 8).map((skill) => (
                    <button
                      key={skill}
                      onClick={() => setSelectedSkills(skill)}
                      className="group inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 hover:from-blue-100 hover:to-indigo-100 border border-blue-200/50 transition-all duration-300 hover:scale-105"
                    >
                      <svg className="w-2 h-2 mr-1 group-hover:rotate-12 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Error Message */}
          {error && (
            <div className="mb-8 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-6 shadow-lg">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-red-900 mb-1">Something went wrong</h3>
                  <p className="text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {talents.length > 0 ? (
            <>
              {/* Ultra-Premium Grid View */}
              {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-10">
                  {talents.map((talent, index) => (
                    <div 
                      key={talent.id} 
                      className="group relative bg-gradient-to-br from-white via-white to-blue-50/30 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-200/50 transform hover:scale-105 hover:-translate-y-2 cursor-pointer"
                      style={{ animationDelay: `${index * 100}ms` }}
                      onClick={() => router.push(`/director/talent/${talent.id}`)}
                    >
                      {/* Decorative background elements */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100/40 to-transparent rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-700"></div>
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-100/30 to-transparent rounded-full translate-y-12 -translate-x-12 group-hover:scale-125 transition-transform duration-700"></div>
                      
                      {/* Photo count indicator - only for face photos */}
                      {talent.mediaUploads && talent.mediaUploads.filter(media => media.type === 'FULL_FACE_PHOTO').length > 0 && (
                        <div className="absolute top-4 left-4 z-10">
                          <div className="inline-flex items-center px-2 py-1 bg-purple-500/90 backdrop-blur-sm rounded-full text-xs font-semibold text-white shadow-lg">
                            <svg className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {talent.mediaUploads.filter(media => media.type === 'FULL_FACE_PHOTO').length}
                          </div>
                        </div>
                      )}
                      
                      {/* Premium card content */}
                      <div className="relative p-8">
                        {/* Enhanced Avatar Section with Photo */}
                        <div className="flex items-center space-x-4 mb-8">
                          <div className="relative">
                            <div className="h-20 w-20 rounded-full overflow-hidden ring-4 ring-white shadow-2xl group-hover:ring-blue-100 transition-all duration-300 bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600">
                              {getTalentPhoto(talent) ? (
                                <>
                                  <img
                                    src={getTalentPhoto(talent)!}
                                    alt={`${getFullName(talent)} profile photo`}
                                    className="w-full h-full object-cover transition-opacity duration-300"
                                    style={{ opacity: 0 }}
                                    onLoad={handleImageLoad}
                                    onError={handleImageError}
                                  />
                                  <div 
                                    className="w-full h-full flex items-center justify-center"
                                    style={{ display: 'none' }}
                                  >
                                    <span className="text-2xl font-bold text-white">
                                      {getInitials(talent)}
                                    </span>
                                  </div>
                                </>
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <span className="text-2xl font-bold text-white">
                                    {getInitials(talent)}
                                  </span>
                                </div>
                              )}
                            </div>
                            {/* Enhanced Status indicator with photo overlay */}
                            <div className="absolute -bottom-1 -right-1 h-7 w-7 bg-gradient-to-r from-green-400 to-green-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            {/* Enhanced Verified badge */}
                            <div className="absolute -top-2 -right-2 h-6 w-6 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                            {/* Photo indicator badge */}
                            {getTalentPhoto(talent) && (
                              <div className="absolute -top-2 -left-2 h-6 w-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xl font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-300">
                              {getFullName(talent)}
                            </p>
                            <p className="text-sm text-gray-500 truncate font-medium">
                              {talent.user.email}
                            </p>
                            <div className="mt-1 flex items-center">
                              <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                              <span className="text-xs text-green-600 font-semibold">Active</span>
                            </div>
                          </div>
                        </div>

                        {/* Essential Info - Compact Display */}
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          {/* Age & Gender */}
                          <div className="flex items-center text-xs text-gray-600 bg-gray-50 rounded-lg px-2 py-1">
                            <svg className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="truncate">{talent.age ? `${talent.age}y` : 'Age N/A'}</span>
                          </div>
                          
                          <div className="flex items-center text-xs text-gray-600 bg-gray-50 rounded-lg px-2 py-1">
                            <svg className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="truncate">{talent.gender || 'N/A'}</span>
                          </div>

                          {/* Location & Height */}
                          <div className="flex items-center text-xs text-gray-600 bg-gray-50 rounded-lg px-2 py-1">
                            <svg className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <span className="truncate">{talent.currentAddress ? talent.currentAddress.split(',')[0] : 'Location N/A'}</span>
                          </div>
                          
                          <div className="flex items-center text-xs text-gray-600 bg-gray-50 rounded-lg px-2 py-1">
                            <svg className="h-3 w-3 text-gray-400 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                            </svg>
                            <span className="truncate">{talent.height ? `${talent.height}cm` : 'Height N/A'}</span>
                          </div>
                        </div>

                        {/* Experience - Compact */}
                        <div className="mb-4">
                          <div className="bg-gray-50 rounded-lg p-2">
                            <p className="text-xs text-gray-600 line-clamp-2">
                              {talent.actingExperience || 'No experience provided'}
                            </p>
                          </div>
                        </div>

                        {/* Skills - Compact */}
                        <div className="mb-4">
                          {talent.specialSkills ? (
                            <div className="flex flex-wrap gap-1">
                              {talent.specialSkills.split(',').slice(0, 2).map((skill, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-50 text-blue-700"
                                >
                                  {skill.trim()}
                                </span>
                              ))}
                              {talent.specialSkills.split(',').length > 2 && (
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
                                  +{talent.specialSkills.split(',').length - 2}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">No skills listed</span>
                          )}
                        </div>

                        {/* Footer - Compact */}
                        <div className="pt-3 border-t border-gray-200/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-600">
                                {talent.applications.length} Application{talent.applications.length !== 1 ? 's' : ''}
                              </span>
                              <span className="text-xs text-green-600">•</span>
                              <span className="text-xs text-gray-500">
                                {talent.applications.length > 0 ? 'Active' : 'Available'}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Add to favorites logic here
                                }}
                                className="p-1 rounded text-gray-400 hover:text-red-500"
                                title="Add to Favorites"
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                              </button>
                            </div>
                          </div>
                          
                          {/* Primary action button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/director/talent/${talent.id}`);
                            }}
                            className="w-full mt-2 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            View Profile
                            <svg className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Ultra-Premium List View */}
              {viewMode === 'list' && (
                <div className="space-y-6 mb-10">
                  {talents.map((talent, index) => (
                    <div 
                      key={talent.id} 
                      className="group relative bg-gradient-to-r from-white via-white to-blue-50/30 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-200/50 transform hover:scale-[1.02] hover:-translate-y-1"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      {/* Decorative background */}
                      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-blue-100/30 to-transparent rounded-full -translate-y-24 translate-x-24 group-hover:scale-150 transition-transform duration-700"></div>
                      
                      <div className="relative px-8 py-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-6 flex-1">
                            {/* Enhanced Avatar with Photo */}
                            <div className="relative">
                              <div className="h-16 w-16 rounded-full overflow-hidden ring-4 ring-white shadow-2xl group-hover:ring-blue-100 transition-all duration-300 bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600">
                                {getTalentPhoto(talent) ? (
                                  <>
                                    <img
                                      src={getTalentPhoto(talent)!}
                                      alt={`${getFullName(talent)} profile photo`}
                                      className="w-full h-full object-cover transition-opacity duration-300"
                                      style={{ opacity: 0 }}
                                      onLoad={handleImageLoad}
                                      onError={handleImageError}
                                    />
                                    <div 
                                      className="w-full h-full flex items-center justify-center"
                                      style={{ display: 'none' }}
                                    >
                                      <span className="text-xl font-bold text-white">
                                        {getInitials(talent)}
                                      </span>
                                    </div>
                                  </>
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-xl font-bold text-white">
                                      {getInitials(talent)}
                                    </span>
                                  </div>
                                )}
                              </div>
                              {/* Status indicator */}
                              <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-gradient-to-r from-green-400 to-green-500 rounded-full border-3 border-white shadow-lg flex items-center justify-center">
                                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              {/* Verified badge */}
                              <div className="absolute -top-1 -right-1 h-5 w-5 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                                <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                              {/* Photo indicator for list view */}
                              {getTalentPhoto(talent) && (
                                <div className="absolute -top-1 -left-1 h-5 w-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                                  <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              {/* Name and badges */}
                              <div className="flex items-center space-x-4 mb-3">
                                <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                                  {getFullName(talent)}
                                </h3>
                                <div className="flex items-center space-x-2">
                                  {talent.gender && (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border border-purple-200/50 shadow-sm">
                                      <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2"></div>
                                      {talent.gender}
                                    </span>
                                  )}
                                  {talent.age && (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200/50 shadow-sm">
                                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></div>
                                      {talent.age} years
                                    </span>
                                  )}
                                  <div className="flex items-center">
                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                                    <span className="text-xs text-green-600 font-semibold">Active</span>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Contact info */}
                              <div className="flex items-center space-x-6 text-sm text-gray-600 mb-4">
                                <div className="flex items-center space-x-2">
                                  <div className="p-1.5 bg-gray-100 rounded-md">
                                    <svg className="h-3 w-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                  <span className="font-medium">{talent.user.email}</span>
                                </div>
                                {talent.currentAddress && (
                                  <div className="flex items-center space-x-2">
                                    <div className="p-1.5 bg-green-100 rounded-md">
                                      <svg className="h-3 w-3 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                      </svg>
                                    </div>
                                    <span className="font-medium">{talent.currentAddress}</span>
                                  </div>
                                )}
                                <div className="flex items-center space-x-2">
                                  <div className="p-1.5 bg-blue-100 rounded-md">
                                    <svg className="h-3 w-3 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4m-7 4v5a2 2 0 002 2h8a2 2 0 002-2v-5m-9 0h10" />
                                    </svg>
                                  </div>
                                  <span className="font-medium">Joined {formatDate(talent.user.createdAt)}</span>
                                </div>
                              </div>
                              
                              {/* Experience */}
                              {talent.actingExperience && (
                                <div className="mb-4">
                                  <p className="text-sm text-gray-700 line-clamp-2 bg-gradient-to-r from-gray-50 to-blue-50/50 rounded-xl p-4 border border-gray-200/50 leading-relaxed">
                                    <span className="font-semibold text-gray-900">Experience: </span>
                                    {talent.actingExperience}
                                  </p>
                                </div>
                              )}
                              
                              {/* Skills */}
                              {talent.specialSkills && (
                                <div className="flex flex-wrap gap-2">
                                  {talent.specialSkills.split(',').slice(0, 6).map((skill, index) => (
                                    <span
                                      key={index}
                                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-gray-100 to-blue-100 text-gray-800 border border-gray-200/50 shadow-sm hover:shadow-md transition-shadow duration-200"
                                    >
                                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></div>
                                      {skill.trim()}
                                    </span>
                                  ))}
                                  {talent.specialSkills.split(',').length > 6 && (
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border border-indigo-200/50">
                                      +{talent.specialSkills.split(',').length - 6} more skills
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Right side actions */}
                          <div className="flex items-center space-x-6">
                            {/* Applications count */}
                            <div className="text-center bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl px-6 py-4 border border-orange-200/50 shadow-lg">
                              <div className="flex items-center justify-center w-8 h-8 mx-auto mb-2 bg-orange-100 rounded-xl">
                                <svg className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                              </div>
                              <p className="text-lg font-bold text-gray-900">{talent.applications.length}</p>
                              <p className="text-xs text-gray-600 font-medium">Application{talent.applications.length !== 1 ? 's' : ''}</p>
                              {talent.applications.length > 0 && (
                                <p className="text-xs text-orange-600 font-semibold mt-1 truncate max-w-24">
                                  {talent.applications[0]?.castingCall?.title}
                                </p>
                              )}
                            </div>
                            
                            {/* Action button */}
                            <button
                              onClick={() => router.push(`/director/talent/${talent.id}`)}
                              className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-blue-500/20 relative overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 group-hover:animate-pulse"></div>
                              <span className="relative">View Profile</span>
                              <svg className="h-5 w-5 ml-3 group-hover:translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            // Ultra-Premium Empty State
            <div className="relative bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/20 rounded-3xl shadow-2xl border border-gray-200/50 overflow-hidden">
              {/* Decorative background */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-100/30 to-transparent rounded-full -translate-y-32 translate-x-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-indigo-100/30 to-transparent rounded-full translate-y-24 -translate-x-24"></div>
              
              <div className="relative text-center py-20 px-8">
                {/* Enhanced icon with animation */}
                <div className="relative mx-auto mb-8">
                  <div className="relative w-32 h-32 mx-auto">
                    {/* Outer ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-pulse"></div>
                    {/* Inner content */}
                    <div className="absolute inset-4 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center shadow-lg">
                      <svg className="h-12 w-12 text-blue-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="max-w-2xl mx-auto">
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">No talent found</h3>
                  <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                    {(searchTerm || selectedGender || selectedLocation || selectedSkills || selectedExperience || minAge || maxAge)
                      ? "We couldn't find any talent matching your search criteria. Try adjusting your filters or search terms to discover more actors."
                      : 'No talent profiles are available at the moment. Check back soon as new talent joins our platform regularly!'
                    }
                  </p>
                  
                  {/* Enhanced action buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    {(searchTerm || selectedGender || selectedLocation || selectedSkills || selectedExperience || minAge || maxAge) && (
                      <button
                        onClick={clearFilters}
                        className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-blue-500/20 relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 group-hover:animate-pulse"></div>
                        <svg className="h-5 w-5 mr-3 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4l16 16m0-16L4 20" />
                        </svg>
                        <span className="relative">Clear All Filters</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => router.push('/director/casting-calls')}
                      className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-white to-blue-50 text-blue-700 font-semibold rounded-2xl shadow-lg hover:shadow-xl border-2 border-blue-200/50 transform hover:scale-105 transition-all duration-300 hover:border-blue-300"
                    >
                      <svg className="h-5 w-5 mr-3 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Create Casting Call
                    </button>
                  </div>
                  
                  {/* Tips section */}
                  <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
                      <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-xl">
                        <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Broaden Search</h4>
                      <p className="text-sm text-gray-600">Try using fewer filters or more general search terms</p>
                    </div>
                    
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
                      <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-xl">
                        <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Check Back Later</h4>
                      <p className="text-sm text-gray-600">New talent profiles are added regularly</p>
                    </div>
                    
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
                      <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-indigo-100 rounded-xl">
                        <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Post a Call</h4>
                      <p className="text-sm text-gray-600">Create a casting call to attract new talent</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Ultra-Premium Pagination */}
          {totalPages > 1 && (
            <div className="bg-gradient-to-r from-white via-white to-blue-50/30 rounded-2xl shadow-xl border border-gray-200/50 px-8 py-6 backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
                {/* Mobile pagination */}
                <div className="flex justify-between w-full sm:hidden">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="group relative inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200/50 text-sm font-semibold rounded-xl text-blue-700 hover:from-blue-100 hover:to-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    <svg className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="group relative inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200/50 text-sm font-semibold rounded-xl text-blue-700 hover:from-blue-100 hover:to-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    Next
                    <svg className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                
                {/* Desktop pagination */}
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl shadow-lg">
                      <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Showing <span className="font-bold text-blue-600">{Math.min((currentPage - 1) * itemsPerPage + 1, totalTalents)}</span> to{' '}
                        <span className="font-bold text-blue-600">{Math.min(currentPage * itemsPerPage, totalTalents)}</span> of{' '}
                        <span className="font-bold text-blue-600">{totalTalents}</span> results
                      </p>
                      <p className="text-xs text-gray-600 mt-1">Page {currentPage} of {totalPages}</p>
                    </div>
                  </div>
                  
                  <div>
                    <nav className="relative z-0 inline-flex items-center space-x-2" aria-label="Pagination">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="group relative inline-flex items-center px-4 py-3 bg-gradient-to-r from-white to-blue-50 border-2 border-gray-200/50 text-sm font-semibold rounded-xl text-gray-700 hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <svg className="h-4 w-4 group-hover:-translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span className="sr-only">Previous</span>
                      </button>
                      
                      {/* Page Numbers */}
                      <div className="flex items-center space-x-1">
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
                              className={`relative inline-flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                                currentPage === pageNum
                                  ? 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white border-2 border-blue-500/20 shadow-2xl scale-105'
                                  : 'bg-gradient-to-r from-white to-blue-50 text-gray-700 border-2 border-gray-200/50 hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>
                      
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="group relative inline-flex items-center px-4 py-3 bg-gradient-to-r from-white to-blue-50 border-2 border-gray-200/50 text-sm font-semibold rounded-xl text-gray-700 hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <svg className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="sr-only">Next</span>
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
} 

// Loading component for Suspense fallback
function SearchLoading() {
  return (
    <div className="min-h-screen bg-slate-50">
      <DirectorNavigation />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-48 mb-6"></div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <div className="h-6 bg-gray-300 rounded w-32 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main export component with Suspense boundary
export default function DirectorTalentSearch() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <DirectorTalentSearchContent />
    </Suspense>
  );
}