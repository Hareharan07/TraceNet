"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UserSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', bio: '', location: '', website: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/login');
      return;
    }
    const parsed = JSON.parse(stored);
    setUser(parsed);
    fetch(`/api/profile?id=${parsed.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setForm({
            name: data.user.name || '',
            bio: data.user.bio || '',
            location: data.user.location || '',
            website: data.user.website || ''
          });
        } else {
          setMessage(data.error || 'Failed to load profile');
        }
      })
      .catch(e => setMessage(e.message))
      .finally(() => setLoading(false));
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, ...form })
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Profile saved');
      } else {
        setMessage(data.error || 'Save failed');
      }
    } catch (e) {
      setMessage(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full bg-white/90 backdrop-blur-md rounded-xl shadow-2xl p-10 space-y-6 animate-fadeIn">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800">User Settings</h1>
          <div className="flex gap-3">
            <button onClick={() => router.push('/user')} className="text-sm text-blue-600 hover:underline">View Profile</button>
            <button onClick={() => { localStorage.removeItem('user'); window.dispatchEvent(new CustomEvent('auth:logout')); router.push('/'); }} className="text-sm text-red-600 hover:underline">Logout</button>
          </div>
        </div>
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700" htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} className="mt-1 w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700" htmlFor="bio">Bio</label>
              <textarea id="bio" name="bio" rows={3} value={form.bio} onChange={handleChange} className="mt-1 w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700" htmlFor="location">Location</label>
                <input id="location" name="location" value={form.location} onChange={handleChange} className="mt-1 w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700" htmlFor="website">Website</label>
                <input id="website" name="website" value={form.website} onChange={handleChange} className="mt-1 w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button disabled={saving} type="submit" className="bg-black text-white px-6 py-3 rounded-full hover:scale-105 active:scale-95 transition disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
              {message && <span className="text-sm text-gray-600">{message}</span>}
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
