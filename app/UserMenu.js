"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';

export default function UserMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false); // avoid hydration mismatch

  useEffect(() => {
    setHydrated(true);
    const load = () => {
      try {
        const stored = localStorage.getItem('user');
        setUser(stored ? JSON.parse(stored) : null);
      } catch { setUser(null); }
    };
    load();
    const handler = (e) => {
      if (e.type === 'storage' || e.type.startsWith('auth:')) load();
    };
    window.addEventListener('storage', handler);
    window.addEventListener('auth:login', handler);
    window.addEventListener('auth:logout', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('auth:login', handler);
      window.removeEventListener('auth:logout', handler);
    };
  }, []);

  // If logged in: single button that routes to /user (no dropdown)
  if (hydrated && user) {
    const initial = (user.name?.[0] || user.email?.[0] || 'U').toUpperCase();
    return (
      <div className="fixed top-7 right-6 z-50" suppressHydrationWarning>
        <button
          onClick={() => router.push('/user/settings')}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg bg-white text-black font-semibold hover:scale-105 transition-transform"
          aria-label="User settings"
        >
          {initial}
        </button>
      </div>
    );
  }

  // Guest (not logged in) – show existing login/signup dropdown
  return hydrated ? (
    <div className="fixed top-7 right-6 z-50" suppressHydrationWarning>
      <button onClick={() => setIsOpen(!isOpen)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg" aria-haspopup="true" aria-expanded={isOpen} aria-label="Account menu">
        <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      </button>
      <div className={`absolute top-14 right-0 transform origin-top-right transition-all duration-300 ease-out ${isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}`}>
        <div className="relative bg-white rounded-lg p-4 shadow-lg border border-gray-200 min-w-[220px]">
            <div className="absolute -top-1 right-5 w-3 h-3 rotate-45 bg-white border-t border-l border-gray-200" />
            <div className="flex flex-col space-y-3">
              <button onClick={() => { setIsOpen(false); router.push('/login'); }} className="w-full bg-white text-black px-7 py-3 rounded-full transition transform-gpu duration-200 ease-out hover:scale-105 hover:bg-black hover:text-white focus:outline-none">Login</button>
              <button onClick={() => { setIsOpen(false); router.push('/signup'); }} className="w-full bg-white text-black px-7 py-3 rounded-full transition transform-gpu duration-200 ease-out hover:scale-105 hover:bg-black hover:text-white focus:outline-none">Sign Up</button>
            </div>
        </div>
      </div>
    </div>
  ) : null;
}
