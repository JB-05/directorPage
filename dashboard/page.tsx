'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface CastingDirectorProfile {
  id: number;
  company?: string;
  position?: string;
  bio?: string;
  user: {
    name: string;
    email: string;
  };
  castingCalls: Array<{
    id: number;
    title: string;
    status: string;
    deadline: string;
    applications: Array<{
      id: number;
      status: string;
    }>;
  }>;
}

export default function DirectorDashboard() {
  const [profile, setProfile] = useState<CastingDirectorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    activeCastingCalls: 0,
    totalApplications: 0,
    pendingReviews: 0,
  });
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/director/profile', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        
        // Calculate stats
        const activeCalls = data.profile.castingCalls.filter((call: any) => call.status === 'OPEN').length;
        const totalApps = data.profile.castingCalls.reduce((sum: number, call: any) => sum + call.applications.length, 0);
        const pendingApps = data.profile.castingCalls.reduce((sum: number, call: any) => 
          sum + call.applications.filter((app: any) => app.status === 'PENDING').length, 0);
        
        setStats({
          activeCastingCalls: activeCalls,
          totalApplications: totalApps,
          pendingReviews: pendingApps,
        });
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        console.error('Failed to fetch profile');
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center bg-white rounded-lg shadow p-8 max-w-md">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load profile</h3>
            <p className="text-gray-600 mb-4">Please try again or contact support.</p>
            <button
              onClick={() => router.push('/login')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayName = profile.user.name;

  return (
    <>
      {/* Top Row - Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* Total Applications - Gradient Card */}
              <div className="bg-gradient-to-br from-pink-500 to-orange-400 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium opacity-90">Total Applications</h3>
                  <svg className="w-5 h-5 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="mb-4">
                  <div className="text-3xl font-bold">{stats.totalApplications}</div>
                  <div className="text-sm opacity-75 mt-1">
                    <span className="inline-block w-8 h-1 bg-white/30 rounded mr-2"></span>
                    Talent applications
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="opacity-75">Pending</div>
                    <div className="font-semibold">{stats.pendingReviews}</div>
                  </div>
                  <div>
                    <div className="opacity-75">Reviewed</div>
                    <div className="font-semibold">{stats.totalApplications - stats.pendingReviews}</div>
                  </div>
                  <div>
                    <div className="opacity-75">Active Calls</div>
                    <div className="font-semibold">{stats.activeCastingCalls}</div>
                  </div>
                </div>
              </div>

              {/* Pending Reviews - Donut Chart Card */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">Pending Reviews</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 rounded-full border-8 border-gray-100"></div>
                    <div className="absolute inset-0 rounded-full border-8 border-orange-400 border-r-transparent transform rotate-45"></div>
                    <div className="absolute inset-2 rounded-full bg-orange-50 flex items-center justify-center">
                      <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stats.pendingReviews}</div>
                  <div className="flex items-center justify-center mt-2 text-sm">
                    <div className="w-2 h-2 bg-orange-400 rounded-full mr-2"></div>
                    <span className="text-gray-600">
                      {stats.pendingReviews > 0 ? 'Needs Review' : 'All Clear'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Casting Calls */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">Active Calls</h3>
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-20 h-20">
                    <div className="absolute inset-0 rounded-full border-6 border-gray-100"></div>
                    <div className={`absolute inset-0 rounded-full border-6 border-blue-400 ${stats.activeCastingCalls > 0 ? 'border-r-transparent transform rotate-45' : ''}`}></div>
                    <div className="absolute inset-2 rounded-full bg-blue-50 flex items-center justify-center">
                      <span className="text-lg font-bold text-blue-600">{stats.activeCastingCalls}</span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stats.activeCastingCalls}</div>
                  <div className="flex items-center justify-center mt-2 text-sm">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
                    <span className="text-gray-600">Currently open for applications</span>
                  </div>
                </div>
              </div>

              {/* Total Casting Calls */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">Total Calls</h3>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-20 h-20">
                    <div className="absolute inset-0 rounded-full border-6 border-gray-100"></div>
                    <div className={`absolute inset-0 rounded-full border-6 border-green-400 ${profile.castingCalls.length > 0 ? 'border-l-transparent transform -rotate-45' : ''}`}></div>
                    <div className="absolute inset-2 rounded-full bg-green-50 flex items-center justify-center">
                      <span className="text-lg font-bold text-green-600">{profile.castingCalls.length}</span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{profile.castingCalls.length}</div>
                  <div className="flex items-center justify-center mt-2 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    <span className="text-gray-600">All casting calls created</span>
                  </div>
                </div>
              </div>
  </div>

  {/* Second Row */}
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Recent Casting Calls Activity */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Casting Calls</h3>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => router.push('/director/casting-calls')}
                      className="px-3 py-1 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-800"
                    >
                      View All
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {profile.castingCalls.length > 0 ? (
                    profile.castingCalls.slice(0, 4).map((call, index) => (
                      <div key={call.id} className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          call.status === 'OPEN' ? 'bg-gradient-to-br from-green-400 to-green-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                        }`}>
                          <span className="text-white font-bold text-sm">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 text-sm">
                            {call.title.length > 25 ? call.title.substring(0, 25) + '...' : call.title}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {call.applications.length} applications • Due {new Date(call.deadline).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            call.status === 'OPEN' 
                              ? 'bg-green-100 text-green-600' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {call.status}
                          </span>
                          <button
                            onClick={() => router.push(`/director/casting-calls/${call.id}`)}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <p className="text-sm text-gray-500">No casting calls yet</p>
                      <button
                        onClick={() => router.push('/director/casting-calls/create')}
                        className="mt-2 text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Create your first call
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Application Stats - Chart */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Application Trends</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                
                {/* Simple Bar Chart representing applications per day */}
                <div className="flex items-end justify-between h-32 mb-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                    const height = Math.floor(Math.random() * 80) + 20; // Random height for demo
                    return (
                      <div key={day} className="flex flex-col items-center">
                        <div 
                          className={`w-6 rounded-t ${
                            height > 70 ? 'bg-green-400' : height > 40 ? 'bg-blue-400' : 'bg-gray-300'
                          }`}
                          style={{ height: `${height}%` }}
                        ></div>
                        <span className="text-xs text-gray-500 mt-1">{day.slice(0,1)}</span>
                      </div>
                    );
                  })}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-blue-400 rounded-full mr-2"></div>
                    <span className="text-sm text-gray-600">Weekly Applications</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-gray-900">{stats.totalApplications}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions & Summary */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <div className="bg-white rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">Quick Actions</h4>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div className="space-y-3">
                    <button
                      onClick={() => router.push('/director/casting-calls/create')}
                      className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-sm"
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </div>
                      New Casting Call
                    </button>
                    <button
                      onClick={() => router.push('/director/talent/search')}
                      className="w-full flex items-center justify-center px-4 py-3 border-2 border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
                    >
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      Search Talent
                    </button>
                    <button
                      onClick={() => router.push('/director/applications')}
                      className="w-full flex items-center justify-center px-4 py-3 border-2 border-orange-200 text-orange-700 text-sm font-medium rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all duration-200"
                    >
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                        <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      Review Applications
                    </button>
                  </div>
                </div>

                {/* Performance Summary */}
                <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">This Week</h4>
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-purple-400 rounded-full mr-3"></div>
                        <span className="text-sm font-medium text-gray-700">New Applications</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900">
                        {Math.floor(stats.totalApplications * 0.3)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-pink-400 rounded-full mr-3"></div>
                        <span className="text-sm font-medium text-gray-700">Response Rate</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900">
                        {stats.totalApplications > 0 ? Math.floor(((stats.totalApplications - stats.pendingReviews) / stats.totalApplications) * 100) : 0}%
                      </span>
                    </div>
                    <div className="mt-4">
                      <div className="w-full bg-white/60 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-purple-400 to-pink-400 h-2 rounded-full transition-all duration-500 ease-out" 
                          style={{ 
                            width: `${stats.totalApplications > 0 ? ((stats.totalApplications - stats.pendingReviews) / stats.totalApplications) * 100 : 0}%` 
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-2 text-center">Performance indicator</p>
                    </div>
                  </div>
                </div>
              </div>
      </div>
    </>
  );
}
