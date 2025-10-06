'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';

// Route segment config to prevent static generation
export const dynamic = 'force-dynamic';

interface CastingDirectorProfile {
  id: number;
  company?: string;
  position?: string;
  bio?: string;
  user: {
    name: string;
    email: string;
  };
}

function DirectorProfileContent() {
  const [profile, setProfile] = useState<CastingDirectorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    bio: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    fetchProfile();
    // Check if edit mode is requested via URL parameter
    if (searchParams.get('edit') === 'true') {
      setIsEditing(true);
    }
  }, [searchParams]);

  const fetchProfile = async () => {
    try {      // Check if we have a session before making the request
      const session = await fetch('/api/auth/session');
      const sessionData = await session.json();
      
      if (!sessionData?.user) {
        console.log('No active session, redirecting to login');
        router.push('/login');
        return;
      }

      const response = await fetch('/api/director/profile', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-cache',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        setFormData({
          company: data.profile.company || '',
          position: data.profile.position || '',
          bio: data.profile.bio || '',
        });
      } else if (response.status === 401) {
        console.log('Session expired or invalid, redirecting to login');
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

  const handleSave = async () => {
    if (!profile) return;

    setIsSaving(true);
    try {
      const response = await fetch('/api/director/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        setIsEditing(false);
        // Remove edit parameter from URL
        router.replace('/director/profile');
      } else {
        alert('Failed to save profile. Please try again.');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        company: profile.company || '',
        position: profile.position || '',
        bio: profile.bio || '',
      });
    }
    setIsEditing(false);
    // Remove edit parameter from URL
    router.replace('/director/profile');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
              <div className="absolute inset-0 rounded-full h-16 w-16 border-4 border-transparent border-t-blue-400 animate-spin mx-auto" style={{ animationDelay: '-0.4s' }}></div>
            </div>
            <p className="mt-6 text-lg text-slate-600 font-medium">Loading your profile...</p>
            <p className="mt-2 text-sm text-slate-500">Getting your information ready</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        
        <div className="flex items-center justify-center py-20">
          <div className="text-center bg-white rounded-3xl shadow-xl p-12 max-w-md mx-4">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Failed to load profile</h3>
            <p className="text-slate-600 mb-8">We couldn't retrieve your profile data. Please try again.</p>
            <button
              onClick={() => router.push('/login')}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 focus:ring-4 focus:ring-blue-200"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation */}
      

      {/* Main Content */}
      <main className="max-w-6xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-4">
          <div className="text-center mb-3">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent mb-2">
              Director Profile
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl mx-auto">
              Manage your professional information and casting director profile to attract the best talent.
            </p>
          </div>

          {/* Profile Header Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-white/30 p-4 mb-3">
            <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-4 lg:space-y-0 lg:space-x-6">
              {/* Profile Avatar */}
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
                  <span className="text-2xl font-bold text-white">
                    {profile.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex-1 text-center lg:text-left">
                <h2 className="text-xl font-bold text-slate-900 mb-1">{profile.user.name}</h2>
                <p className="text-sm text-slate-600 mb-2">
                  {profile.position || 'Casting Director'} 
                  {profile.company && (
                    <>
                      <span className="text-slate-400 mx-1">•</span>
                      <span className="text-blue-600 font-semibold">{profile.company}</span>
                    </>
                  )}
                </p>
                <div className="flex items-center justify-center lg:justify-start space-x-2 text-slate-500">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  <span className="text-sm">{profile.user.email}</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex-shrink-0">
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="group relative px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:ring-4 focus:ring-blue-200"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span className="text-sm">Edit Profile</span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Main Profile Card */}
          <div className="xl:col-span-2">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-white/30 p-4">
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center">
                <div className="w-1 h-5 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full mr-2"></div>
                Professional Information
              </h3>
              
              {isEditing ? (
                <div className="space-y-3">
                  <div className="group">
                    <label htmlFor="company" className="block text-sm font-semibold text-slate-700 mb-1">
                      Company / Agency
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="company"
                        id="company"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all duration-200 text-slate-900 placeholder-slate-400 text-sm"
                        placeholder="e.g., Williams Casting Agency"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h.01M13 12h.01" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  
                  <div className="group">
                    <label htmlFor="position" className="block text-sm font-semibold text-slate-700 mb-1">
                      Position / Title
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="position"
                        id="position"
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all duration-200 text-slate-900 placeholder-slate-400 text-sm"
                        placeholder="e.g., Senior Casting Director"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  
                  <div className="group">
                    <label htmlFor="bio" className="block text-sm font-semibold text-slate-700 mb-1">
                      Professional Bio
                    </label>
                    <textarea
                      name="bio"
                      id="bio"
                      rows={3}
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all duration-200 text-slate-900 placeholder-slate-400 resize-none text-sm"
                      placeholder="Tell talent about your background, experience, and what you're looking for..."
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      {formData.bio.length}/500 characters
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="px-4 py-2 border-2 border-slate-300 rounded-lg text-slate-700 font-semibold bg-white hover:bg-slate-50 transition-all duration-200 hover:shadow-md focus:ring-4 focus:ring-slate-200 text-sm"
                    >
                      Cancel Changes
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 focus:ring-4 focus:ring-green-200 disabled:opacity-50 text-sm"
                    >
                      {isSaving ? (
                        <div className="flex items-center space-x-2">
                          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Saving Profile...</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Save Changes</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="group">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h.01M13 12h.01" />
                        </svg>
                      </div>
                      <h4 className="font-semibold text-slate-700 text-sm">Company / Agency</h4>
                    </div>
                    <p className="text-sm text-gray-900 ml-11">
                      {profile.company || (
                        <span className="text-slate-500 italic">No company specified</span>
                      )}
                    </p>
                  </div>

                  <div className="group">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <h4 className="font-semibold text-slate-700 text-sm">Position / Title</h4>
                    </div>
                    <p className="text-sm text-gray-900 ml-11">
                      {profile.position || (
                        <span className="text-slate-500 italic">No position specified</span>
                      )}
                    </p>
                  </div>

                  <div className="group">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h4 className="font-semibold text-slate-700 text-sm">Professional Bio</h4>
                    </div>
                    <div className="ml-11">
                      {profile.bio ? (
                        <p className="text-sm text-gray-900 leading-relaxed whitespace-pre-wrap">
                          {profile.bio}
                        </p>
                      ) : (
                        <div className="text-center py-6 text-slate-500">
                          <svg className="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-lg italic">No bio provided yet</p>
                          <p className="text-sm mt-2">Click "Edit Profile" to add your professional bio</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-3">
            {/* Quick Stats */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-white/30 p-4">
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center">
                <svg className="w-4 h-4 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Profile Status
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Profile Complete</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500" 
                        style={{
                          width: `${Math.round(
                            ((profile.company ? 1 : 0) + 
                             (profile.position ? 1 : 0) + 
                             (profile.bio ? 1 : 0)) / 3 * 100
                          )}%`
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-slate-700">
                      {Math.round(
                        ((profile.company ? 1 : 0) + 
                         (profile.position ? 1 : 0) + 
                         (profile.bio ? 1 : 0)) / 3 * 100
                      )}%
                    </span>
                  </div>
                </div>
                <div className="text-sm text-slate-500">
                  Complete your profile to attract more talent
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-white/30 p-4">
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center">
                <svg className="w-4 h-4 text-indigo-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
                Quick Actions
              </h3>
              <div className="space-y-2">
                <button 
                  onClick={() => router.push('/director/casting-calls')}
                  className="w-full flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-slate-700">Manage Casting Calls</span>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                
                <button 
                  onClick={() => router.push('/director/dashboard')}
                  className="w-full flex items-center justify-between p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors duration-200 group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 000 2h2a1 1 0 100-2h-2z" />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-slate-700">View Dashboard</span>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
} 

// Loading component for Suspense fallback
function ProfileLoading() {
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
export default function DirectorProfile() {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <DirectorProfileContent />
    </Suspense>
  );
}