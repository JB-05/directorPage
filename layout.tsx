'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function DirectorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [displayName, setDisplayName] = useState<string>('Director');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await fetch('/api/director/profile', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data?.profile?.user?.name) {
            setDisplayName(data.profile.user.name);
          }
        }
      } catch {
        // ignore; keep default name
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const navItems = [
    { name: 'Dashboard', href: '/director/dashboard', icon: (
      <svg className="text-gray-300 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0H6" />
      </svg>
    ) },
    { name: 'Casting Calls', href: '/director/casting-calls', icon: (
      <svg className="text-gray-400 group-hover:text-gray-300 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ) },
    { name: 'Applications', href: '/director/applications', icon: (
      <svg className="text-gray-400 group-hover:text-gray-300 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ) },
    { name: 'Profile', href: '/director/profile', icon: (
      <svg className="text-gray-400 group-hover:text-gray-300 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ) },
    { name: 'Settings', href: '/director/settings', icon: (
      <svg className="text-gray-400 group-hover:text-gray-300 mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l.867 2.672a1 1 0 00.95.69h2.812c.969 0 1.371 1.24.588 1.81l-2.276 1.652a1 1 0 00-.364 1.118l.868 2.673c.3.922-.755 1.688-1.538 1.118l-2.276-1.652a1 1 0 00-1.176 0L7.516 14.29c-.783.57-1.838-.197-1.538-1.118l.868-2.673a1 1 0 00-.364-1.118L4.206 8.1c-.784-.57-.38-1.81.588-1.81h2.812a1 1 0 00.951-.69l.867-2.672z" />
      </svg>
    ) },
  ];

  const isActive = (href: string) => (href === '/director/dashboard' ? pathname === href : pathname.startsWith(href));

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Dark Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex flex-col w-64 bg-gray-900 h-full">
          {/* Sidebar header */}
          <div className="flex items-center h-14 flex-shrink-0 px-3 bg-gray-900">
            <div className="flex items-center">
              <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="ml-2 text-lg font-bold text-white">Caster</h2>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`${isActive(item.href) ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'} group flex items-center px-2 py-2 text-sm font-medium rounded-md w-full text-left`}
              >
                {item.icon}
                {item.name}
              </button>
            ))}
          </nav>

          {/* User Profile at bottom */}
          <div className="flex-shrink-0 flex border-t border-gray-700 p-3">
            <div className="flex items-center">
              <div className="w-7 h-7 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-white">
                  {displayName.charAt(0)}
                </span>
              </div>
              <div className="ml-2">
                <p className="text-xs font-medium text-white">{displayName.split(' ')[0]}</p>
                <p className="text-xs text-gray-400">Director</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 sm:px-6 lg:px-8 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Caster</h1>
              <div className="ml-3 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="ml-2 text-sm text-gray-500">Live data</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-56 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                <svg className="absolute right-2 top-2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <button
                onClick={() => router.push('/director/casting-calls/create')}
                className="bg-gray-900 text-white px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm"
              >
                New Casting Call
              </button>
              <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-medium">{displayName.charAt(0)}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-gray-50 p-4">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
