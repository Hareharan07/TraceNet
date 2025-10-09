"use client";

import { useState } from 'react';

export default function MultimodalTestPage() {
  const [imageUrl, setImageUrl] = useState('');
  const [text, setText] = useState('');
  const [dimension, setDimension] = useState(128);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('embeddings'); // 'embeddings' or 'chat'
  const [isDragging, setIsDragging] = useState(false);

  // Handle file upload
  const handleFileUpload = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageUrl(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle drag & drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
  };

  const testEmbeddings = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, text, dimension }),
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const testMultimodalChat = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{"id": 1}');
      
      const response = await fetch('/api/chat-multimodal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          message: text,
          imageUrl: imageUrl || null,
        }),
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const sampleImages = [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=400',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-8 pt-24">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-4">
          Vertex AI Multimodal Test
        </h1>
        <p className="text-gray-400 mb-8">Test multimodal embeddings and vision chat</p>

        {/* Mode Selector */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setMode('embeddings')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              mode === 'embeddings'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                : 'bg-gray-800 hover:bg-gray-700'
            }`}
          >
            📊 Embeddings API
          </button>
          <button
            onClick={() => setMode('chat')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              mode === 'chat'
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                : 'bg-gray-800 hover:bg-gray-700'
            }`}
          >
            💬 Vision Chat
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-gray-800/50 backdrop-blur-xl p-6 rounded-2xl border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Input</h2>
            
            {/* Drag & Drop Zone */}
            <div
              role="button"
              tabIndex={0}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`mb-4 border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                isDragging 
                  ? 'border-purple-500 bg-purple-900/20' 
                  : 'border-gray-600 hover:border-gray-500'
              }`}
            >
              <p className="text-gray-400 mb-3">📁 Drag & drop an image here</p>
              <p className="text-gray-500 text-sm mb-3">or</p>
              <label className="inline-block px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg cursor-pointer transition-all">
                <span>📂 Choose File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>
            
            {/* Sample Images */}
            <div className="mb-4">
              <p className="block text-sm text-gray-400 mb-2">Or use sample images:</p>
              <div className="flex gap-2">
                {sampleImages.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setImageUrl(url)}
                    className="focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt="Sample landscape"
                      className="w-20 h-20 object-cover rounded-lg hover:ring-2 ring-purple-500 transition-all"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Image URL */}
            <div className="mb-4">
              <label htmlFor="imageUrl" className="block text-sm text-gray-400 mb-2">Image URL:</label>
              <input
                id="imageUrl"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Image Preview */}
            {imageUrl && (
              <div className="mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={imageUrl} 
                  alt="Preview" 
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Text Input */}
            <div className="mb-4">
              <label htmlFor="textInput" className="block text-sm text-gray-400 mb-2">
                {mode === 'embeddings' ? 'Contextual Text:' : 'Your Message:'}
              </label>
              <textarea
                id="textInput"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={mode === 'embeddings' ? 'Describe the image...' : 'What do you want to know about this image?'}
                className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 h-24 resize-none"
              />
            </div>

            {/* Dimension Selector (Embeddings only) */}
            {mode === 'embeddings' && (
              <div className="mb-6">
                <label htmlFor="dimension" className="block text-sm text-gray-400 mb-2">Embedding Dimension:</label>
                <select
                  id="dimension"
                  value={dimension}
                  onChange={(e) => setDimension(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500"
                >
                  <option value={128}>128</option>
                  <option value={256}>256</option>
                  <option value={512}>512</option>
                  <option value={1408}>1408</option>
                </select>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={mode === 'embeddings' ? testEmbeddings : testMultimodalChat}
              disabled={loading || (!imageUrl && !text)}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-bold text-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {(() => {
                if (loading) return '⏳ Processing...';
                if (mode === 'embeddings') return '🚀 Generate Embeddings';
                return '💬 Ask About Image';
              })()}
            </button>
          </div>

          {/* Output Section */}
          <div className="bg-gray-800/50 backdrop-blur-xl p-6 rounded-2xl border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Output</h2>
            
            {(() => {
              if (!result) {
                return (
                  <div className="text-center text-gray-500 py-12">
                    <p className="text-6xl mb-4">🤖</p>
                    <p>Results will appear here</p>
                  </div>
                );
              }
              
              if (!result.success) {
                return (
                  <div className="bg-red-900/20 border border-red-500 p-4 rounded-lg">
                    <h3 className="font-semibold text-red-400 mb-2">Error:</h3>
                    <p className="text-red-300">{result.error}</p>
                    {result.details && (
                      <p className="text-sm text-red-400 mt-2">{result.details}</p>
                    )}
                  </div>
                );
              }
              
              return (
                <div className="space-y-4">
                  {mode === 'embeddings' ? (
                    <>
                      {result.imageEmbedding && (
                        <div>
                          <h3 className="font-semibold text-purple-400 mb-2">Image Embedding:</h3>
                          <div className="bg-gray-900 p-3 rounded-lg overflow-auto max-h-32 text-xs font-mono">
                            [{result.imageEmbedding.slice(0, 10).map(v => v.toFixed(4)).join(', ')}, ...]
                          </div>
                          <p className="text-sm text-gray-400 mt-1">
                            Dimension: {result.imageEmbedding.length}
                          </p>
                        </div>
                      )}
                      
                      {result.textEmbedding && (
                        <div>
                          <h3 className="font-semibold text-pink-400 mb-2">Text Embedding:</h3>
                          <div className="bg-gray-900 p-3 rounded-lg overflow-auto max-h-32 text-xs font-mono">
                            [{result.textEmbedding.slice(0, 10).map(v => v.toFixed(4)).join(', ')}, ...]
                          </div>
                          <p className="text-sm text-gray-400 mt-1">
                            Dimension: {result.textEmbedding.length}
                          </p>
                        </div>
                      )}
                      
                      {result.description && (
                        <div>
                          <h3 className="font-semibold text-cyan-400 mb-2">Image Description:</h3>
                          <div className="bg-gray-900 p-3 rounded-lg">
                            <p className="text-sm">{result.description}</p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div>
                      <h3 className="font-semibold text-blue-400 mb-2">AI Response:</h3>
                      <div className="bg-gray-900 p-4 rounded-lg">
                        <p className="whitespace-pre-wrap">{result.response}</p>
                      </div>
                      <p className="text-sm text-gray-400 mt-2">
                        Model: {result.model}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
