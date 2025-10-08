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
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white">User Settings</h1>
              <p className="text-gray-300 mt-2">Manage your account and preferences</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => router.push('/user')} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition">View Profile</button>
              <button onClick={() => { localStorage.removeItem('user'); window.dispatchEvent(new CustomEvent('auth:logout')); router.push('/'); }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition">Logout</button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-10 border border-white/20">
            <p className="text-white text-center">Loading...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Information */}
            <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-8 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-6">Profile Information</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2" htmlFor="name">Full Name</label>
                    <input id="name" name="name" value={form.name} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-gray-600 bg-gray-800/50 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200/20 transition" placeholder="Enter your full name" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2" htmlFor="email">Email Address</label>
                    <input id="email" value={user?.email || ''} disabled className="w-full px-4 py-3 rounded-lg border border-gray-600 bg-gray-700/50 text-gray-400 cursor-not-allowed" />
                    <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2" htmlFor="bio">Bio</label>
                  <textarea id="bio" name="bio" rows={4} value={form.bio} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-gray-600 bg-gray-800/50 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200/20 transition" placeholder="Tell us about yourself..." />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2" htmlFor="location">Location</label>
                    <input id="location" name="location" value={form.location} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-gray-600 bg-gray-800/50 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200/20 transition" placeholder="City, Country" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2" htmlFor="website">Website</label>
                    <input id="website" name="website" value={form.website} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-gray-600 bg-gray-800/50 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200/20 transition" placeholder="https://yourwebsite.com" />
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <button disabled={saving} type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:scale-105 active:scale-95 transition disabled:opacity-60 font-medium">{saving ? 'Saving...' : 'Save Changes'}</button>
                  {message && <span className="text-sm text-green-400">{message}</span>}
                </div>
              </form>
            </div>

            {/* Account Settings Sidebar */}
            <div className="space-y-6">
              {/* Account Status */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Account Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Status</span>
                    <span className="px-3 py-1 bg-green-600 text-white text-xs rounded-full">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Member Since</span>
                    <span className="text-white text-sm">{user?.created_at?.slice(0,10) || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">User ID</span>
                    <span className="text-white text-sm">#{user?.id}</span>
                  </div>
                </div>
              </div>

              {/* Security Settings */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Security</h3>
                <div className="space-y-3">
                  <button className="w-full text-left px-4 py-3 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg text-white transition">
                    <div className="font-medium">Change Password</div>
                    <div className="text-sm text-gray-400">Update your password</div>
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg text-white transition">
                    <div className="font-medium">Two-Factor Auth</div>
                    <div className="text-sm text-gray-400">Enable 2FA for security</div>
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg text-white transition">
                    <div className="font-medium">Login Sessions</div>
                    <div className="text-sm text-gray-400">Manage active sessions</div>
                  </button>
                </div>
              </div>

              {/* Preferences */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Preferences</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Email Notifications</span>
                    <label className="relative inline-flex items-center cursor-pointer" aria-label="Toggle email notifications">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Dark Mode</span>
                    <label className="relative inline-flex items-center cursor-pointer" aria-label="Toggle dark mode">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Profile Visibility</span>
                    <select className="bg-gray-800 text-white px-3 py-1 rounded border border-gray-600">
                      <option>Public</option>
                      <option>Private</option>
                      <option>Friends</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-red-900/20 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-red-500/30">
                <h3 className="text-xl font-bold text-red-400 mb-4">Danger Zone</h3>
                <div className="space-y-3">
                  <button className="w-full text-left px-4 py-3 bg-red-900/30 hover:bg-red-800/30 rounded-lg text-red-300 transition border border-red-500/30">
                    <div className="font-medium">Export Data</div>
                    <div className="text-sm text-red-400">Download your data</div>
                  </button>
                  <button className="w-full text-left px-4 py-3 bg-red-900/30 hover:bg-red-800/30 rounded-lg text-red-300 transition border border-red-500/30">
                    <div className="font-medium">Delete Account</div>
                    <div className="text-sm text-red-400">Permanently delete account</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
