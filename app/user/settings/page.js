"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function UserSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', bio: '', location: '', website: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/login');
      return;
    }
    const parsed = JSON.parse(stored);
    setUser(parsed);
    
    // Load existing profile data
    const loadProfile = async () => {
      console.log('Settings: Loading profile for user ID:', parsed.id);
      try {
        const res = await fetch(`/api/profile?id=${parsed.id}`);
        const data = await res.json();
        console.log('Settings: Profile data received:', data);
        if (data.success && data.profile) {
          setForm({
            name: data.profile.name || '',
            bio: data.profile.bio || '',
            location: data.profile.location || '',
            website: data.profile.website || ''
          });
          console.log('Settings: Setting profile image:', data.profile.profile_image_url);
          setProfileImage(data.profile.profile_image_url || '');
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadProfile();
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    console.log('File selected:', file);
    console.log('User:', user);
    
    if (!file || !user) {
      console.log('Missing file or user');
      return;
    }

    console.log('Starting upload...');
    setUploading(true);
    setMessage('Uploading image...');
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', user.id.toString());
      
      console.log('FormData created, making request...');

      const res = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      console.log('Response received:', res.status);
      const data = await res.json();
      console.log('Response data:', data);
      
      if (data.success) {
        console.log('Upload successful, updating UI...');
        setProfileImage(data.imageUrl);
        setMessage('Profile image updated successfully!');
        
        // Update user in localStorage with new image
        const updatedUser = { ...user, profileImage: data.imageUrl };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        // Trigger a custom event to notify other components
        window.dispatchEvent(new CustomEvent('profile:updated', { 
          detail: { profileImage: data.imageUrl } 
        }));
        
      } else {
        console.error('Upload failed:', data.error);
        setMessage(data.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Image upload error:', error);
      setMessage('Error uploading image: ' + error.message);
    } finally {
      setUploading(false);
    }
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
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4 pt-20">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white">User Settings</h1>
              <p className="text-gray-300 mt-2">Manage your account and preferences</p>
            </div>
            <div className="flex gap-4">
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
              
              {/* Profile Image Upload */}
              <div className="mb-8">
                <div className="block text-sm font-semibold text-gray-300 mb-4">Profile Picture</div>
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                      {profileImage ? (
                        <Image 
                          src={profileImage} 
                          alt="Profile" 
                          width={96} 
                          height={96} 
                          className="w-full h-full object-cover"
                          priority
                          unoptimized
                          onError={(e) => {
                            console.error('Image load error:', e);
                            setProfileImage(''); // Fallback to initials
                          }}
                        />
                      ) : (
                        user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || '?'
                      )}
                    </div>
                    {profileImage && (
                      <div className="absolute -bottom-1 -right-1 text-xs text-green-400">✓</div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="profile-image"
                    />
                    <label
                      htmlFor="profile-image"
                      className="cursor-pointer bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                    >
                      {uploading ? 'Uploading...' : 'Choose Image'}
                    </label>
                    <p className="text-xs text-gray-400">JPG, PNG or GIF (max 5MB)</p>
                    {profileImage && (
                      <p className="text-xs text-green-400 mt-1">Current: {profileImage.substring(0, 50)}...</p>
                    )}
                  </div>
                </div>
              </div>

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
