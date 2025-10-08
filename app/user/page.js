"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function UserPage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-xl w-full bg-white/90 backdrop-blur-md rounded-xl shadow-2xl p-10 space-y-6 animate-fadeIn">
        <h1 className="text-3xl font-bold text-gray-800">User Dashboard</h1>
        {user ? (
          <div className="space-y-2 text-gray-700">
            <p><span className="font-semibold">User ID:</span> {user.id}</p>
            <p><span className="font-semibold">Email:</span> {user.email}</p>
            <p className="text-sm text-gray-500">(More profile details will appear here later.)</p>
          </div>
        ) : (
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
