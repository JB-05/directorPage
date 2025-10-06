'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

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
  }>;
}

export default function CastingCallsListing() {
  const [castingCalls, setCastingCalls] = useState<CastingCall[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'deadlineAsc' | 'deadlineDesc' | 'title'>('newest');
  const [compact, setCompact] = useState<boolean>(true);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchCastingCalls();
  }, []);

  // Keyboard shortcuts for power users
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.getAttribute('contenteditable') === 'true');
      // Focus search
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      // New casting call
      if (e.key.toLowerCase() === 'n' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        router.push('/director/casting-calls/create');
      }
      // Toggle view
      if (e.key.toLowerCase() === 'v' && !isTyping) {
        e.preventDefault();
        setViewMode((v) => (v === 'grid' ? 'list' : 'grid'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  // removed user profile fetch (unused in this view)

  const fetchCastingCalls = async () => {
    try {
      const response = await fetch('/api/director/casting-calls', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setCastingCalls(data.castingCalls || []);
      } else if (response.status === 401) {
        router.push('/login');
      } else {
        console.error('Failed to fetch casting calls');
      }
    } catch (error) {
      console.error('Failed to fetch casting calls:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-gradient-to-r from-emerald-100 to-emerald-200 text-emerald-800';
      case 'CLOSED':
        return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800';
      default:
        return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800';
    }
  };

  const isDeadlinePassed = (deadline: string) => {
    return new Date(deadline) < new Date();
  };

  const filteredCastingCalls = castingCalls.filter(call => {
    const matchesFilter = filter === 'all' || call.status.toLowerCase() === filter;
    const matchesSearch = call.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         call.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sortedCastingCalls = useMemo(() => {
    const arr = [...filteredCastingCalls];
    switch (sortBy) {
      case 'deadlineAsc':
        return arr.sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline));
      case 'deadlineDesc':
        return arr.sort((a, b) => +new Date(b.deadline) - +new Date(a.deadline));
      case 'title':
        return arr.sort((a, b) => a.title.localeCompare(b.title));
      case 'newest':
      default:
        return arr.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    }
  }, [filteredCastingCalls, sortBy]);

  const stats = {
    total: castingCalls.length,
    open: castingCalls.filter(call => call.status === 'OPEN').length,
    closed: castingCalls.filter(call => call.status === 'CLOSED').length,
    totalApplications: castingCalls.reduce((sum, call) => sum + call.applications.length, 0),
  };

  const filterOptions = [
    { key: 'all' as const, label: `All (${stats.total})` },
    { key: 'open' as const, label: `Open (${stats.open})` },
    { key: 'closed' as const, label: `Closed (${stats.closed})` },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        {/* Skeleton grid */}
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="h-8 w-48 bg-gray-100 rounded"></div>
            <div className="h-10 w-56 bg-gray-100 rounded"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="aspect-[2/3] bg-gray-100 animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-gray-100 rounded"></div>
                  <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                  <div className="h-8 bg-gray-100 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-50/10 to-teal-50/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-teal-50/10 to-blue-50/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-slate-50/20 to-gray-50/20 rounded-full blur-3xl"></div>
      </div>

  {/* Hero Section */}
      <div className="text-center py-6 px-4">
        {/* Live Status Indicator */}
        <div className="inline-flex items-center px-3 py-1 bg-green-50 border border-green-200 rounded-full mb-4">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
          <span className="text-green-700 text-sm font-medium">Live casting calls</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3 leading-tight">
          Manage Your{' '}
          <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Casting Calls
          </span>
        </h1>

        {/* Description */}
        <p className="text-base text-gray-600 max-w-2xl mx-auto mb-4 leading-relaxed">
          Create and manage your casting opportunities. Review applications and find the perfect talent 
          for your creative vision.
        </p>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 pb-6 sm:px-6 lg:px-8">

        {/* Sticky Toolbar */}
        <div className="sticky top-4 z-20 bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-3 mb-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Status filters">
              {filterOptions.map(({ key, label }) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    filter === key
                      ? 'bg-gray-900 text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Search + Sort + View */}
            <div className="flex flex-1 md:flex-none items-center gap-3">
              <div className="relative w-full md:w-80">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <input
                  ref={searchRef}
                  type="text"
                  aria-label="Search casting calls"
                  placeholder="Search (press / to focus)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm text-gray-800"
                />
              </div>
              <select
                aria-label="Sort by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm text-gray-800"
              >
                <option value="newest">Newest</option>
                <option value="deadlineAsc">Deadline (Soonest)</option>
                <option value="deadlineDesc">Deadline (Latest)</option>
                <option value="title">Title (A-Z)</option>
              </select>
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1" role="group" aria-label="View toggle">
                <button
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`px-3 py-2 rounded-lg text-sm ${viewMode === 'grid' ? 'bg-white shadow text-gray-900' : 'text-gray-800'}`}
                  title="Grid view (press V)"
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  className={`px-3 py-2 rounded-lg text-sm ${viewMode === 'list' ? 'bg-white shadow text-gray-900' : 'text-gray-800'}`}
                  title="List view (press V)"
                >
                  List
                </button>
              </div>
              {/* <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer select-none">
                <input type="checkbox" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
                Compact
              </label> */}
              <Link
                href="/director/casting-calls/create"
                className="hidden md:inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm hover:bg-gray-800"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" />
                </svg>
                New
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-sm">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-800">Total Casting Calls</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-800">Open</p>
                <p className="text-3xl font-bold text-gray-900">{stats.open}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-r from-slate-500 to-slate-600 rounded-xl flex items-center justify-center shadow-sm">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-800">Closed</p>
                <p className="text-3xl font-bold text-gray-900">{stats.closed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl flex items-center justify-center shadow-sm">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-800">Total Applications</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalApplications}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Casting Calls Content */}
        <div className="mb-4">
          {sortedCastingCalls.length > 0 ? (
            viewMode === 'grid' ? (
              <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 ${compact ? 'sm:grid-cols-3 xl:grid-cols-5' : ''}`}>
                {sortedCastingCalls.map((castingCall) => {
                const deadlinePassed = isDeadlinePassed(castingCall.deadline);
                const pendingApplications = castingCall.applications.filter(app => app.status === 'PENDING').length;
                  const totalDays = Math.max(1, Math.ceil((+new Date(castingCall.deadline) - +new Date(castingCall.createdAt)) / (1000 * 60 * 60 * 24)));
                  const daysLeft = Math.max(0, Math.ceil((+new Date(castingCall.deadline) - +new Date()) / (1000 * 60 * 60 * 24)));
                  const progressPercent = Math.min(100, Math.max(0, ((totalDays - daysLeft) / totalDays) * 100));
                return (
                  <div key={castingCall.id} className={`group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${compact ? 'text-sm' : ''}`}>
                    {/* Poster Image */}
                    <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-slate-100 to-gray-200">
                      {castingCall.posterImage ? (
                        <img
                          src={castingCall.posterImage}
                          alt={castingCall.title}
                          className="w-full h-full object-cover image-optimize poster-image group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
                          <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <h3 className="text-sm font-bold text-gray-600 mb-2">{castingCall.title}</h3>
                          <p className="text-xs text-gray-400">No poster</p>
                        </div>
                      )}
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold shadow-lg ${
                          castingCall.status === 'OPEN'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-500 text-white'
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                            castingCall.status === 'OPEN' ? 'bg-white animate-pulse' : 'bg-gray-300'
                          }`}></div>
                          {castingCall.status}
                        </span>
                      </div>

                      {/* Deadline Warning */}
                      {deadlinePassed && (
                        <div className="absolute top-3 left-3">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-500 text-white shadow-lg">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Expired
                          </span>
                        </div>
                      )}

                      {/* Applications Count */}
                      {castingCall.applications.length > 0 && (
                        <div className="absolute bottom-3 left-3">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-black/70 text-white backdrop-blur-sm">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            {castingCall.applications.length}
                          </span>
                        </div>
                      )}

                      {/* Pending Review Badge */}
                      {pendingApplications > 0 && (
                        <div className="absolute bottom-3 right-3">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-lg animate-pulse">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {pendingApplications}
                          </span>
                        </div>
                      )}

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                        <div className="flex space-x-2">
                          <Link
                            href={`/director/casting-calls/${castingCall.id}`}
                            className="inline-flex items-center px-3 py-2 bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-semibold rounded-lg hover:bg-white transition-colors duration-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </Link>
                          <Link
                            href={`/director/casting-calls/${castingCall.id}/edit`}
                            className="inline-flex items-center px-3 py-2 bg-blue-500/90 backdrop-blur-sm text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors duration-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className={`p-4 ${compact ? 'space-y-2' : ''}`}>
                      <h3 className={`font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200 ${compact ? 'text-base' : 'text-lg'}`}>
                        <Link href={`/director/casting-calls/${castingCall.id}`}>
                          {castingCall.title}
                        </Link>
                      </h3>
                      <p className={`text-gray-600 mb-3 line-clamp-2 ${compact ? 'text-xs' : 'text-sm'}`}>
                        {castingCall.description}
                      </p>

                      {/* Metadata */}
                      <div className="space-y-2 text-xs text-gray-500">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(castingCall.deadline).toLocaleDateString()}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(castingCall.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {/* Progress to deadline */}
                        <div className="mt-1">
                          <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                            <span>Time elapsed</span>
                            <span>{daysLeft}d left</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full ${deadlinePassed ? 'bg-red-400' : 'bg-blue-500'} transition-all`} style={{ width: `${progressPercent}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="flex space-x-2 mt-4">
                        <Link
                          href={`/director/applications?castingCall=${castingCall.id}`}
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors duration-200"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Applications
                        </Link>
                        <Link
                          href={`/director/casting-calls/${castingCall.id}`}
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
                })}
              </div>
            ) : (
              // List view
              <div className="space-y-4">
                {sortedCastingCalls.map((castingCall) => {
                  const deadlinePassed = isDeadlinePassed(castingCall.deadline);
                  const pendingApplications = castingCall.applications.filter(app => app.status === 'PENDING').length;
                  const totalDays = Math.max(1, Math.ceil((+new Date(castingCall.deadline) - +new Date(castingCall.createdAt)) / (1000 * 60 * 60 * 24)));
                  const daysLeft = Math.max(0, Math.ceil((+new Date(castingCall.deadline) - +new Date()) / (1000 * 60 * 60 * 24)));
                  const progressPercent = Math.min(100, Math.max(0, ((totalDays - daysLeft) / totalDays) * 100));
                  return (
                    <div key={castingCall.id} className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow">
                      <div className="flex gap-4">
                        <div className="relative w-24 h-36 overflow-hidden rounded-lg bg-gray-100 flex-shrink-0">
                          {castingCall.posterImage ? (
                            <img src={castingCall.posterImage} alt={castingCall.title} className="w-full h-full object-cover" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Poster</div>
                          )}
                          <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${castingCall.status === 'OPEN' ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>{castingCall.status}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2 justify-between">
                            <h3 className="font-semibold text-gray-900 truncate">
                              <Link href={`/director/casting-calls/${castingCall.id}`}>{castingCall.title}</Link>
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-gray-700">
                              <span className="hidden sm:inline">Created {new Date(castingCall.createdAt).toLocaleDateString()}</span>
                              <span>Due {new Date(castingCall.deadline).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <p className="mt-1 text-sm text-gray-600 line-clamp-2">{castingCall.description}</p>
                          <div className="mt-3">
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full ${deadlinePassed ? 'bg-red-400' : 'bg-blue-500'}`} style={{ width: `${progressPercent}%` }} />
                            </div>
                            <div className="mt-1 text-xs text-gray-700">{daysLeft} days left • {castingCall.applications.length} apps • {pendingApplications} pending</div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 w-40">
                          <Link href={`/director/applications?castingCall=${castingCall.id}`} className="px-3 py-2 text-sm rounded-lg bg-gray-100 hover:bg-gray-200 text-center text-gray-800">Applications</Link>
                          <Link href={`/director/casting-calls/${castingCall.id}`} className="px-3 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-center">Details</Link>
                          <Link href={`/director/casting-calls/${castingCall.id}/edit`} className="px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 text-center text-gray-800">Edit</Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {searchTerm || filter !== 'all' ? 'No casting calls found' : 'No casting calls yet'}
                </h3>
                <p className="text-gray-600 mb-8">
                  {searchTerm || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria to find what you\'re looking for.'
                    : 'Create your first casting call to start finding the perfect talent for your project.'
                  }
                </p>
                {(!searchTerm && filter === 'all') && (
                  <Link
                    href="/director/casting-calls/create"
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-teal-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-teal-600 transform hover:-translate-y-1 transition-all duration-300"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Create Your First Casting Call
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Floating Create Button */}
        <Link
          href="/director/casting-calls/create"
          className="fixed bottom-8 right-8 inline-flex items-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl shadow-lg hover:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          aria-label="Create new casting call"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v12m6-6H6" />
          </svg>
          New
        </Link>
      </main>
    </div>
  );
} 