"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function UserPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (!stored) {
        setLoading(false);
        return;
      }
      const parsed = JSON.parse(stored);
      setUser(parsed);
      // Fetch fresh data from API
      fetch(`/api/user?id=${parsed.id}`)
        .then(r => r.json())
        .then(data => {
          if (data.success) setUser(data.user); else setError(data.error || 'Failed to load');
        })
        .catch(e => setError(e.message))
        .finally(() => setLoading(false));
    } catch {
      setError('Invalid session');
      setLoading(false);
    }
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-xl w-full bg-white/90 backdrop-blur-md rounded-xl shadow-2xl p-10 space-y-6 animate-fadeIn">
        <h1 className="text-3xl font-bold text-gray-800">User Dashboard</h1>
        {loading && <p className="text-gray-600">Loading...</p>}
        {!loading && error && <p className="text-red-600 text-sm">{error}</p>}
        {!loading && !error && user && (
          <div className="space-y-3 text-gray-700">
            <p><span className="font-semibold">User ID:</span> {user.id}</p>
            <p><span className="font-semibold">Email:</span> {user.email}</p>
            {user.name && <p><span className="font-semibold">Name:</span> {user.name}</p>}
            {user.bio && <p><span className="font-semibold">Bio:</span> {user.bio}</p>}
            {user.location && <p><span className="font-semibold">Location:</span> {user.location}</p>}
            {user.website && <p><span className="font-semibold">Website:</span> <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{user.website}</a></p>}
            <p className="text-xs text-gray-400">Joined: {user.created_at?.slice(0,10)}</p>
          </div>
        )}
        {!loading && !user && !error && (
          <p className="text-gray-600">No user session found. <Link href="/login" className="text-blue-600 hover:underline">Sign in</Link></p>
        )}
        <div className="flex gap-4 pt-4">
          <Link href="/" className="px-4 py-2 rounded-full bg-black text-white hover:bg-gray-800 transition">Home</Link>
          {user && (
            <button
              onClick={() => { localStorage.removeItem('user'); location.href = '/'; }}
              className="px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-500 transition"
            >Logout</button>
          )}
        </div>
      </div>
    </main>
  );
}
