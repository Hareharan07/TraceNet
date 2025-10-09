"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import SpeechToText from '../components/SpeechToText';

export default function ImageGeneratorPage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('realistic');
  const [size, setSize] = useState('1024x1024');
  const [provider, setProvider] = useState('pollinations'); // 'pollinations' or 'vertexai'
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [imageHistory, setImageHistory] = useState([]);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      // Create a guest user for testing
      const guestUser = { id: 1, name: 'Guest User', email: 'guest@example.com' };
      localStorage.setItem('user', JSON.stringify(guestUser));
      setUser(guestUser);
      return;
    }
    setUser(JSON.parse(userData));
  }, [router]);

  const loadImageHistory = useCallback(async () => {
    if (!user) return;
    try {
      const response = await fetch(`/api/generate-image?userId=${user.id}`);
      const data = await response.json();
      if (data.success) {
        setImageHistory(data.images || []);
      }
    } catch (error) {
      console.error('Error loading image history:', error);
    }
  }, [user]);

  useEffect(() => {
    loadImageHistory();
  }, [loadImageHistory]);

  const generateImage = async () => {
    if (!prompt.trim() || loading || !user) return;

    setLoading(true);
    setGeneratedImage(null);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          prompt: prompt,
          style: style,
          size: size,
          provider: provider // 'pollinations' or 'vertexai'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setGeneratedImage(data);
        loadImageHistory(); // Refresh history
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Image generation error:', error);
      alert('Failed to generate image');
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (imageId) => {
    if (!user) return;
    
    const confirmDelete = window.confirm('Are you sure you want to delete this image?');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/generate-image?imageId=${imageId}&userId=${user.id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        // Remove from history
        setImageHistory(imageHistory.filter(img => img.id !== imageId));
        
        // Clear generated image if it's the one being deleted
        if (generatedImage && generatedImage.imageId === imageId) {
          setGeneratedImage(null);
        }
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete image');
    }
  };

  const styles = [
    { value: 'realistic', label: 'Realistic', icon: '📸' },
    { value: 'artistic', label: 'Artistic', icon: '🎨' },
    { value: 'anime', label: 'Anime', icon: '🎭' },
    { value: 'digital-art', label: 'Digital Art', icon: '💻' },
    { value: 'cinematic', label: 'Cinematic', icon: '🎬' },
    { value: 'abstract', label: 'Abstract', icon: '🌀' },
  ];

  const sizes = [
    { value: '1024x1024', label: 'Square (1:1)' },
    { value: '1024x768', label: 'Landscape (4:3)' },
    { value: '768x1024', label: 'Portrait (3:4)' },
  ];

  const examplePrompts = [
    "A serene mountain landscape at sunset",
    "Futuristic city with flying cars",
    "Cute robot playing with a cat",
    "Magical forest with glowing mushrooms"
  ];

  return (
    <div className="min-h-screen text-white p-8 pt-24">
      <div className="relative max-w-7xl mx-auto">
        {/* Header with Gradient */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-black bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent mb-4 animate-pulse">
            AI Image Generator
          </h1>
          <p className="text-gray-300 text-xl font-light">Transform your imagination into stunning reality ✨</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input Section */}
          <div className="space-y-6">
            {/* Prompt Input - Purple/Pink Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">💭</span>
                  <div className="text-sm font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                    Describe Your Vision
                  </div>
                </div>
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), generateImage())}
                    placeholder="e.g., A magical castle floating in the clouds at sunset... (or click mic to speak)"
                    className="w-full bg-gray-800/50 border-2 border-purple-500/30 focus:border-purple-500 rounded-xl px-4 py-3 pr-14 text-white placeholder-gray-400 focus:outline-none transition-all resize-none"
                    rows={4}
                    disabled={loading}
                  />
                  {/* Speech-to-Text Button */}
                  <div className="absolute bottom-3 right-3">
                    <SpeechToText
                      onTranscript={(text) => setPrompt(prev => prev + (prev ? ' ' : '') + text)}
                    />
                  </div>
                </div>
                <div className="mt-2 text-sm text-purple-300 font-medium">
                  {prompt.length}/500 characters
                </div>
              </div>
            </div>

            {/* Quick Generate Button - Vibrant Gradient */}
            <button
              onClick={generateImage}
              disabled={!prompt.trim() || loading}
              className="w-full relative group overflow-hidden"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 hover:from-pink-600 hover:via-purple-600 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-5 px-8 rounded-xl transition-all duration-300 transform group-hover:scale-[1.02] disabled:scale-100 disabled:cursor-not-allowed">
                {loading ? (
                  <div className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-lg">Creating Magic...</span>
                  </div>
                ) : (
                  <span className="text-lg">✨ Generate Image ✨</span>
                )}
              </div>
            </button>

            {/* Style Selector - Rainbow Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 via-yellow-500 to-pink-500 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">🎨</span>
                  <div className="text-sm font-bold bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
                    Choose Your Style
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {styles.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStyle(s.value)}
                      className={`p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${
                        style === s.value
                          ? 'border-pink-500 bg-gradient-to-br from-pink-500/20 to-purple-500/20 shadow-lg shadow-pink-500/50'
                          : 'border-gray-600 bg-gray-800/50 hover:border-pink-400 hover:shadow-lg'
                      }`}
                    >
                      <div className="text-3xl mb-2">{s.icon}</div>
                      <div className="text-sm font-bold">{s.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Size Selector - Cyan/Blue Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">📐</span>
                  <div className="text-sm font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    Image Dimensions
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {sizes.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setSize(s.value)}
                      className={`p-3 rounded-xl border-2 transition-all transform hover:scale-105 ${
                        size === s.value
                          ? 'border-cyan-500 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 shadow-lg shadow-cyan-500/50'
                          : 'border-gray-600 bg-gray-800/50 hover:border-cyan-400 hover:shadow-lg'
                      }`}
                    >
                      <div className="text-sm font-bold">{s.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Provider Selector - Green/Emerald Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">🤖</span>
                  <div className="text-sm font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                    AI Provider
                  </div>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => setProvider('pollinations')}
                    className={`w-full p-5 rounded-xl border-2 transition-all text-left transform hover:scale-[1.02] ${
                      provider === 'pollinations'
                        ? 'border-emerald-500 bg-gradient-to-br from-emerald-500/20 to-green-500/20 shadow-lg shadow-emerald-500/50'
                        : 'border-gray-600 bg-gray-800/50 hover:border-emerald-400 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">⚡</div>
                      <div className="flex-1">
                        <div className="font-bold text-lg">Pollinations.ai</div>
                        <div className="text-sm text-gray-400">Free • Instant • Great Quality</div>
                      </div>
                      {provider === 'pollinations' && (
                        <div className="text-emerald-400 text-2xl">✓</div>
                      )}
                    </div>
                  </button>
                  <button
                    onClick={() => setProvider('vertexai')}
                    className={`w-full p-5 rounded-xl border-2 transition-all text-left transform hover:scale-[1.02] ${
                      provider === 'vertexai'
                        ? 'border-purple-500 bg-gradient-to-br from-purple-500/20 to-pink-500/20 shadow-lg shadow-purple-500/50'
                        : 'border-gray-600 bg-gray-800/50 hover:border-purple-400 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">🚀</div>
                      <div className="flex-1">
                        <div className="font-bold text-lg">Google Imagen 3.0</div>
                        <div className="text-sm text-gray-400">Premium • Best Quality • Vertex AI</div>
                      </div>
                      {provider === 'vertexai' && (
                        <div className="text-purple-400 text-2xl">✓</div>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Example Prompts - Orange/Amber Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">💡</span>
                  <div className="text-sm font-bold bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
                    Quick Examples
                  </div>
                </div>
                <div className="space-y-2">
                  {examplePrompts.map((example) => (
                    <button
                      key={example}
                      onClick={() => setPrompt(example)}
                      className="w-full text-left p-4 rounded-xl bg-gradient-to-r from-gray-800/80 to-gray-800/50 hover:from-amber-500/20 hover:to-orange-500/20 border-2 border-gray-600 hover:border-amber-400 transition-all transform hover:scale-[1.02] text-sm font-medium shadow-lg"
                    >
                      <span className="text-amber-400">→</span> {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Output Section */}
          <div className="space-y-6">
            {/* Generated Image Display - Multi-color Gradient Border */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6 min-h-[600px] flex items-center justify-center">
                {generatedImage ? (
                  <div className="w-full relative">
                    {/* Delete button (X) at top right */}
                    <button
                      onClick={() => deleteImage(generatedImage.imageId)}
                      className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-full p-2.5 shadow-xl shadow-red-500/50 transition-all hover:scale-110 z-10"
                      title="Delete this image"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={generatedImage.imageUrl}
                    alt={generatedImage.prompt}
                    className="w-full rounded-xl shadow-2xl shadow-purple-500/50 border-2 border-purple-500/50"
                  />
                  <div className="mt-4 p-5 bg-gradient-to-r from-gray-800/80 to-gray-900/80 rounded-xl border border-gray-700">
                    <p className="text-sm text-gray-200 font-medium mb-3">
                      <span className="text-purple-400">✨ Prompt:</span> {generatedImage.prompt}
                    </p>
                    <div className="flex gap-3">
                      <a
                        href={generatedImage.imageUrl}
                        download="generated-image.png"
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 rounded-lg text-sm font-bold transition-all transform hover:scale-105 text-center shadow-lg"
                      >
                        ⬇️ Download
                      </a>
                      <button
                        onClick={() => setGeneratedImage(null)}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 rounded-lg text-sm font-bold transition-all transform hover:scale-105 shadow-lg"
                      >
                        🗑️ Clear
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                      <div className="w-32 h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-3xl animate-pulse"></div>
                    </div>
                    <svg className="w-32 h-32 mx-auto mb-6 opacity-40 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-xl font-medium bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Your masterpiece will appear here ✨
                  </p>
                </div>
              )}
              </div>
            </div>

            {/* Image History - Vibrant Gradient Border */}
            {imageHistory.length > 0 && (
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
                <div className="relative bg-gray-900/90 backdrop-blur-xl rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🎭</span>
                    <h3 className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                      Recent Masterpieces
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-gray-800">
                    {imageHistory.map((img) => (
                      <div
                        key={img.id}
                        className="group relative rounded-xl overflow-hidden border-2 border-gray-700 hover:border-fuchsia-400 transition-all transform hover:scale-105 shadow-lg hover:shadow-fuchsia-500/50"
                      >
                        {/* Delete button (X) at top right */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteImage(img.id);
                          }}
                          className="absolute top-2 right-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-full p-2 shadow-xl shadow-red-500/50 transition-all hover:scale-110 z-10 opacity-0 group-hover:opacity-100"
                          title="Delete this image"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                        
                        {/* Clickable image area */}
                        <button
                          type="button"
                          onClick={() => setGeneratedImage({ ...img, imageUrl: img.image_url, imageId: img.id })}
                          className="cursor-pointer w-full text-left block"
                          aria-label="View full image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.image_url}
                            alt={img.prompt}
                            className="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                              <svg className="w-12 h-12 mx-auto text-fuchsia-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <p className="text-xs text-white font-bold mt-2">View Full</p>
                            </div>
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
