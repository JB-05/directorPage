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
  applications: Array<any>;
  castingDirector: {
    user: {
      name: string;
    };
  };
}

export default function EditCastingCall() {
  const [castingCall, setCastingCall] = useState<CastingCall | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form data
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('OPEN');
  
  // Poster image states
  const [posterImage, setPosterImage] = useState<string | null>(null);
  const [posterImagePublicId, setPosterImagePublicId] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDeletingImage, setIsDeletingImage] = useState(false);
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
        const call = data.castingCall;
        setCastingCall(call);
        
        // Populate form fields
        setTitle(call.title);
        setDescription(call.description);
        setRequirements(call.requirements);
        setDeadline(new Date(call.deadline).toISOString().slice(0, 16)); // Format for datetime-local input
        setStatus(call.status);
        setPosterImage(call.posterImage || null);
        setPosterImagePublicId(call.posterImagePublicId || null);
      } else if (response.status === 401) {
        router.push('/login');
      } else if (response.status === 404) {
        router.push('/director/casting-calls');
      } else {
        setError('Failed to fetch casting call details');
      }
    } catch (error) {
      console.error('Failed to fetch casting call:', error);
      setError('Failed to load casting call. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    setIsUploadingImage(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok) {
        // If there was a previous image, delete it
        if (posterImagePublicId) {
          await handleImageDelete(false); // Don't update state yet
        }
        
        setPosterImage(data.url);
        setPosterImagePublicId(data.public_id);
      } else {
        setError(data.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError('Failed to upload image. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleImageDelete = async (updateState = true) => {
    if (!posterImagePublicId) return;

    if (updateState) {
      setIsDeletingImage(true);
      setError('');
    }

    try {
      const response = await fetch('/api/delete-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ publicId: posterImagePublicId }),
        credentials: 'include',
      });

      if (response.ok) {
        if (updateState) {
          setPosterImage(null);
          setPosterImagePublicId(null);
        }
      } else {
        if (updateState) {
          const data = await response.json();
          setError(data.error || 'Failed to delete image');
        }
      }
    } catch (error) {
      console.error('Delete error:', error);
      if (updateState) {
        setError('Failed to delete image. Please try again.');
      }
    } finally {
      if (updateState) {
        setIsDeletingImage(false);
      }
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!title.trim() || !description.trim() || !requirements.trim() || !deadline) {
      setError('All fields are required');
      setIsSaving(false);
      return;
    }

    // Validate deadline is in the future (unless closing the casting call)
    if (status !== 'CLOSED' && new Date(deadline) <= new Date()) {
      setError('Deadline must be in the future');
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch(`/api/director/casting-calls/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          requirements: requirements.trim(),
          deadline: new Date(deadline).toISOString(),
          status: status,
          posterImage: posterImage,
          posterImagePublicId: posterImagePublicId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Casting call updated successfully!');
        // Optionally redirect after a delay
        setTimeout(() => {
          router.push(`/director/casting-calls/${id}`);
        }, 2000);
      } else {
        setError(data.error || 'Failed to update casting call');
      }
    } catch (error) {
      console.error('Update error:', error);
      setError('An error occurred while updating the casting call');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDateTimeForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  };

  const handleDelete = async () => {
    const confirmDelete = confirm(
      `Are you sure you want to delete "${castingCall?.title}"? This action cannot be undone and will permanently remove all associated applications.`
    );
    
    if (!confirmDelete) return;

    setIsDeleting(true);
    setError('');
    
    try {
      console.log('Attempting to delete casting call with ID:', id);
      
      const response = await fetch(`/api/director/casting-calls/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Delete response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Delete response data:', data);
        
        // Show success message briefly before redirecting
        setSuccess('Casting call deleted successfully!');
        setTimeout(() => {
          router.push('/director/casting-calls');
        }, 1500);
      } else {
        const data = await response.json().catch(() => ({}));
        console.error('Delete failed with data:', data);
        
        if (response.status === 401) {
          setError('You are not authorized to delete this casting call. Please log in again.');
        } else if (response.status === 403) {
          setError('You do not have permission to delete this casting call.');
        } else if (response.status === 404) {
          setError('Casting call not found or you do not have access to it.');
        } else {
          setError(data.error || `Failed to delete casting call. Server returned ${response.status}`);
        }
      }
    } catch (error) {
      console.error('Delete error:', error);
      setError('An error occurred while deleting the casting call. Please check your internet connection and try again.');
    } finally {
      setIsDeleting(false);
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
              The casting call you're trying to edit doesn't exist or may have been removed.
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

  const hasApplications = castingCall.applications.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      

      {/* Main Content */}
      <main className="max-w-4xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Enhanced Header */}
          <div className="mb-10">
            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl p-8 border border-white/20">
              <div className="flex items-center">
                <button
                  onClick={() => router.push(`/director/casting-calls/${id}`)}
                  className="mr-6 w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
                >
                  <svg className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                      Edit Casting Call
                    </h1>
                  </div>
                  <p className="text-lg text-gray-600 leading-relaxed ml-14">
                    Update your casting call details and settings to attract the right talent.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Warning if has applications */}
          {hasApplications && (
            <div className="mb-8 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 rounded-3xl p-6 border border-amber-200/30 shadow-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-bold text-amber-900 mb-2">
                    Applications Received
                  </h3>
                  <p className="text-amber-800 leading-relaxed">
                    This casting call has <span className="font-bold">{castingCall.applications.length} applications</span>. 
                    Be careful when making changes, especially to requirements or deadlines, as this may affect existing applicants.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Success Message */}
          {success && (
            <div className="mb-8 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-3xl p-6 border border-green-200/30 shadow-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-lg font-semibold text-green-800">{success}</p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Error Message */}
          {error && (
            <div className="mb-8 bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 rounded-3xl p-6 border border-red-200/30 shadow-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-lg font-semibold text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Edit Form */}
          <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-3xl overflow-hidden border border-white/20">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200/50">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Casting Call Information
                </h2>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="px-8 py-8 space-y-8">
              {/* Title */}
              <div>
                <label htmlFor="title" className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Casting Call Title *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="block w-full bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200/50 rounded-2xl shadow-lg px-4 py-4 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-none transition-all duration-300 text-gray-900 placeholder-gray-500 text-lg font-medium"
                    placeholder="Enter casting call title"
                    required
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                </div>
              </div>

              {/* Poster Image Upload */}
              <div>
                <label className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                  <svg className="w-4 h-4 mr-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Poster Image (Optional)
                </label>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Current Poster Display */}
                  <div>
                    {posterImage ? (
                      <div className="relative group">
                        <div className={`poster-container ${getPosterContainerClass()} rounded-2xl shadow-lg border-4 border-white overflow-hidden`}>
                          <img
                            src={posterImage}
                            alt="Casting call poster"
                            className={`w-full h-full image-optimize ${getPosterImageClass()}`}
                            onLoad={handleImageLoad}
                            onError={(e) => {
                              // Fallback for broken images
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl pointer-events-none"></div>
                        <div className="absolute top-4 left-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/70 text-white backdrop-blur-sm">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Current Poster
                          </span>
                        </div>
                        {/* Aspect ratio indicator */}
                        <div className="absolute top-4 right-4">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-blue-500/80 text-white">
                            {imageAspectRatio}
                          </span>
                        </div>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleImageDelete()}
                          disabled={isDeletingImage}
                          className="absolute bottom-4 right-4 p-2 bg-red-500/80 hover:bg-red-600/90 rounded-xl text-white transition-all duration-300 disabled:opacity-50"
                        >
                          {isDeletingImage ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-80 bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 rounded-2xl border-4 border-dashed border-gray-300 flex flex-col items-center justify-center text-center p-6">
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-500 mb-2">No Poster Uploaded</h3>
                        <p className="text-sm text-gray-400">Upload a poster to make your casting call more attractive</p>
                      </div>
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="file"
                        id="posterImage"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploadingImage}
                        className="hidden"
                      />
                      <label
                        htmlFor="posterImage"
                        className={`block w-full bg-gradient-to-br from-pink-50 to-purple-50 border-2 border-dashed border-pink-300 rounded-2xl shadow-lg px-6 py-8 text-center cursor-pointer hover:from-pink-100 hover:to-purple-100 hover:border-pink-400 transition-all duration-300 ${
                          isUploadingImage ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {isUploadingImage ? (
                          <div className="flex flex-col items-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-4 border-pink-200 border-t-pink-600 mb-4"></div>
                            <p className="text-pink-700 font-semibold">Uploading...</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <svg className="w-8 h-8 text-pink-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p className="text-pink-700 font-semibold mb-2">
                              {posterImage ? 'Replace Poster' : 'Upload Poster'}
                            </p>
                            <p className="text-sm text-pink-600">
                              Click to select an image file
                            </p>
                          </div>
                        )}
                      </label>
                    </div>
                    
                    <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-4 border border-pink-200/30">
                      <h4 className="text-sm font-semibold text-pink-800 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Poster Guidelines
                      </h4>
                      <ul className="text-xs text-pink-700 space-y-1">
                        <li>• <strong>Standard:</strong> 2:3 ratio (e.g., 800x1200px) - Traditional movie poster</li>
                        <li>• <strong>Wide:</strong> 16:9 ratio (e.g., 1920x1080px) - Landscape banners</li>
                        <li>• <strong>Square:</strong> 1:1 ratio (e.g., 1000x1000px) - Social media posts</li>
                        <li>• Maximum file size: 5MB</li>
                        <li>• Supported formats: JPG, PNG, WebP</li>
                        <li>• System auto-adapts to any aspect ratio</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                  <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Project Description *
                </label>
                <div className="relative">
                  <textarea
                    id="description"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="block w-full bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200/50 rounded-2xl shadow-lg px-4 py-4 focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 focus:outline-none transition-all duration-300 text-gray-900 placeholder-gray-500 resize-none"
                    placeholder="Describe the casting call, project details, etc."
                    required
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                </div>
              </div>

              {/* Requirements */}
              <div>
                <label htmlFor="requirements" className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                  <svg className="w-4 h-4 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Talent Requirements *
                </label>
                <div className="relative">
                  <textarea
                    id="requirements"
                    rows={4}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    className="block w-full bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-200/50 rounded-2xl shadow-lg px-4 py-4 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none transition-all duration-300 text-gray-900 placeholder-gray-500 resize-none"
                    placeholder="List the requirements for applicants (age range, experience, skills, etc.)"
                    required
                  />
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                </div>
              </div>

              {/* Enhanced Deadline and Status Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Deadline */}
                <div>
                  <label htmlFor="deadline" className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Application Deadline *
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      id="deadline"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="block w-full bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200/50 rounded-2xl shadow-lg px-4 py-4 focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none transition-all duration-300 text-gray-900 text-lg font-medium"
                      required
                    />
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label htmlFor="status" className="flex text-sm font-semibold text-gray-700 mb-3 items-center">
                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Casting Call Status
                  </label>
                  <div className="relative">
                    <select
                      id="status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="block w-full bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200/50 rounded-2xl shadow-lg px-4 py-4 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-300 text-gray-900 text-lg font-medium"
                    >
                      <option value="OPEN">Open - Accepting Applications</option>
                      <option value="CLOSED">Closed - No New Applications</option>
                    </select>
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                  </div>
                  <div className="mt-3 p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200/30">
                    <p className="text-sm text-indigo-700 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Closed casting calls will no longer accept new applications
                    </p>
                  </div>
                </div>
              </div>

              {/* Enhanced Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-4 pt-8 border-t border-gray-200/50">
                <button
                  type="button"
                  onClick={() => router.push(`/director/casting-calls/${id}`)}
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-gray-300/50 rounded-2xl shadow-lg text-lg font-semibold text-gray-700 hover:from-gray-200 hover:to-gray-300 hover:border-gray-400/50 focus:outline-none focus:ring-4 focus:ring-gray-500/20 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel Changes
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-br from-blue-600 to-purple-600 border-2 border-blue-500/30 rounded-2xl shadow-lg text-lg font-semibold text-white hover:from-blue-700 hover:to-purple-700 hover:border-blue-600/50 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:hover:transform-none disabled:hover:shadow-lg"
                >
                  {isSaving ? (
                    <>
                      <div className="relative">
                        <svg className="animate-spin w-5 h-5 mr-3 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 opacity-30 rounded-full animate-pulse"></div>
                      </div>
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Enhanced Additional Actions */}
          <div className="mt-10 flex flex-col sm:flex-row justify-between gap-6">
            <button
              onClick={() => router.push(`/director/casting-calls/${id}/applications`)}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-br from-indigo-100 to-purple-200 border-2 border-indigo-200/50 rounded-2xl shadow-lg text-indigo-700 font-semibold hover:from-indigo-200 hover:to-purple-300 hover:border-indigo-300/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
            >
              <svg className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View Applications
              <span className="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-indigo-200 text-indigo-800">
                {castingCall.applications.length}
              </span>
            </button>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-br from-red-100 to-pink-200 border-2 border-red-200/50 rounded-2xl shadow-lg text-red-700 font-semibold hover:from-red-200 hover:to-pink-300 hover:border-red-300/50 focus:outline-none focus:ring-4 focus:ring-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:hover:transform-none disabled:hover:shadow-lg"
            >
              {isDeleting ? (
                <>
                  <div className="relative">
                    <svg className="animate-spin w-5 h-5 mr-3 text-red-700" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-pink-500 opacity-30 rounded-full animate-pulse"></div>
                  </div>
                  Deleting Casting Call...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Casting Call
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
} 