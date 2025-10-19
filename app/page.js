"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const stats = [
    { number: "12K+", label: "AI Models", color: "text-purple-400" },
    { number: "54K+", label: "Transformations", color: "text-pink-400" },
    { number: "8K+", label: "Designers", color: "text-cyan-400" }
  ];
  
  const categories = [
    "AI Models", "Style Transfer", "Image Gen", "Mockups", "3D Renders", 
    "Aesthetic UI", "Concept Art"
  ];

  return (
    <div className="relative">
      {/* Main Content - Uses Global Vanta.js Background */}
      <main className="relative z-10 text-white pt-20">
        
        {/* Custom CSS Animations */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes floatUp {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(2deg); }
          }
          @keyframes floatDown {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(20px) rotate(-2deg); }
          }
          @keyframes floatSide {
            0%, 100% { transform: translateX(0px); }
            50% { transform: translateX(15px); }
          }
          @keyframes floatVertical {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
          }
          @keyframes scaleUp {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
          }
          @keyframes slideRight {
            0%, 100% { transform: translateX(0px); }
            50% { transform: translateX(10px); }
          }
          @keyframes slideToggle {
            0%, 100% { transform: translateX(0px); }
            50% { transform: translateX(26px); }
          }
          @keyframes flowDown {
            0% { opacity: 0; transform: translateY(-10px); }
            50% { opacity: 1; }
            100% { opacity: 0; transform: translateY(10px); }
          }
          @keyframes flowUp {
            0% { opacity: 0; transform: translateY(10px); }
            50% { opacity: 1; }
            100% { opacity: 0; transform: translateY(-10px); }
          }
          @keyframes rotate360 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes growHeight {
            0%, 100% { transform: scaleY(1); transform-origin: bottom; }
            50% { transform: scaleY(1.3); transform-origin: bottom; }
          }
          @keyframes drawLine {
            0%, 100% { stroke-dasharray: 0 1000; }
            50% { stroke-dasharray: 1000 0; }
          }
        `}} />

        {/* Hero Section - Reimagined like Digigo */}
        <section className="relative">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              
              {/* Left Content */}
              <div className="space-y-8">
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-6xl font-black leading-tight">
                    <span className="text-white">Curated</span><br/>
                    <span className="text-white">AI aesthetic</span><br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-yellow-400 via-orange-400 to-blue-400">
                      marketplace
                    </span>
                  </h1>
                  
                  <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"></div>
                  
                  <p className="text-xl text-gray-300 leading-relaxed max-w-lg">
                    AI resources for startups. Speed up your design process with 
                    unlimited access to all aesthetic goods.
                  </p>
                </div>

                {/* Stats */}
                <div className="flex space-x-8">
                  {stats.map((stat) => (
                    <div key={stat.label} className="text-center">
                      <div className={`text-3xl font-black ${stat.color}`}>
                        {stat.number}
                      </div>
                      <div className="text-sm text-gray-400 font-medium">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Illustration - Properly Spaced with Coordinated Animations */}
              <div className="relative">
                <div className="relative w-full h-96 flex items-center justify-center overflow-hidden">
                  
                  {/* Background Layer - Gentle Wave Effect */}
                  <div className="absolute inset-0 opacity-5">
                    <div className="grid grid-cols-12 grid-rows-8 gap-1 w-full h-full">
                      {[...Array(96)].map((_, i) => (
                        <div 
                          key={`bg-grid-row-${Math.floor(i/12)}-col-${i%12}`}
                          className="bg-gradient-to-br from-blue-400/20 to-purple-400/20 animate-pulse"
                          style={{
                            animationDelay: `${(i * 0.02)}s`,
                            animationDuration: '6s'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Layer 1: Bottom Organic Shapes - No Overlap */}
                  <div className="absolute inset-0">
                    {/* Large Blue Flowing Shape - Bottom Left Corner */}
                    <div className="absolute left-0 bottom-0 w-48 h-40 bg-gradient-to-tr from-blue-500 via-blue-400 to-cyan-400 shadow-2xl shadow-blue-500/40" 
                      style={{
                        clipPath: 'polygon(0% 30%, 70% 0%, 100% 50%, 80% 100%, 0% 100%)',
                        animation: 'floatUp 8s ease-in-out infinite'
                      }}>
                      {/* Internal geometric elements - organized grid */}
                      <div className="absolute top-12 left-12">
                        <div className="flex flex-col space-y-2">
                          <div className="flex space-x-2">
                            <div className="w-3 h-3 bg-white shadow-md" style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0s'}}></div>
                            <div className="w-3 h-3 bg-blue-100 shadow-md" style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0.3s'}}></div>
                          </div>
                          <div className="flex space-x-2">
                            <div className="w-3 h-3 bg-blue-100 shadow-md" style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0.6s'}}></div>
                            <div className="w-3 h-3 bg-white shadow-md" style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0.9s'}}></div>
                          </div>
                        </div>
                      </div>
                      {/* Bar chart elements */}
                      <div className="absolute bottom-8 right-12 flex space-x-1 items-end">
                        <div className="w-2 h-8 bg-white/80" style={{animation: 'growHeight 3s ease-in-out infinite', animationDelay: '0s'}}></div>
                        <div className="w-2 h-12 bg-white/70" style={{animation: 'growHeight 3s ease-in-out infinite', animationDelay: '0.4s'}}></div>
                        <div className="w-2 h-6 bg-white/60" style={{animation: 'growHeight 3s ease-in-out infinite', animationDelay: '0.8s'}}></div>
                      </div>
                    </div>

                    {/* Large Green Flowing Shape - Bottom Right Corner */}
                    <div className="absolute right-0 bottom-0 w-52 h-44 bg-gradient-to-tl from-green-500 via-lime-400 to-emerald-400 shadow-2xl shadow-green-500/40" 
                      style={{
                        clipPath: 'polygon(20% 0%, 100% 20%, 100% 100%, 0% 100%, 0% 60%)',
                        animation: 'floatDown 9s ease-in-out infinite'
                      }}>
                      {/* Large white circle - well positioned */}
                      <div className="absolute top-16 right-16 w-20 h-20 bg-white rounded-full shadow-2xl" style={{animation: 'pulse 4s ease-in-out infinite'}}>
                        <div className="absolute inset-3 bg-gradient-to-br from-gray-50 to-gray-200 rounded-full"></div>
                        <div className="absolute inset-6 bg-white rounded-full"></div>
                      </div>
                      {/* Organized blue geometric elements */}
                      <div className="absolute top-8 right-8 flex flex-col space-y-2">
                        <div className="w-4 h-4 bg-blue-600 shadow-lg" style={{animation: 'slideRight 3s ease-in-out infinite', animationDelay: '0s'}}></div>
                        <div className="w-3 h-3 bg-blue-500 shadow-md" style={{animation: 'slideRight 3s ease-in-out infinite', animationDelay: '0.5s'}}></div>
                        <div className="w-2 h-2 bg-blue-400 shadow-sm" style={{animation: 'slideRight 3s ease-in-out infinite', animationDelay: '1s'}}></div>
                      </div>
                    </div>
                  </div>

                  {/* Layer 2: Top Organic Shape - No Overlap */}
                  <div className="absolute inset-0">
                    {/* Orange/Yellow Flowing Element - Top Center */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-32 bg-gradient-to-br from-yellow-400 via-orange-400 to-orange-600 shadow-2xl shadow-orange-500/40" 
                      style={{
                        clipPath: 'polygon(15% 0%, 85% 0%, 100% 70%, 70% 100%, 30% 100%, 0% 70%)',
                        animation: 'floatSide 10s ease-in-out infinite'
                      }}>
                      {/* White circle element - centered */}
                      <div className="absolute top-1/2 left-1/3 transform -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-xl" style={{animation: 'pulse 3s ease-in-out infinite', animationDelay: '1s'}}>
                        <div className="absolute inset-2 bg-gradient-to-br from-orange-50 to-yellow-100 rounded-full"></div>
                      </div>
                      {/* Small accent circles */}
                      <div className="absolute top-4 right-8 w-4 h-4 bg-yellow-200 rounded-full shadow-md" style={{animation: 'bounce 2s ease-in-out infinite'}}></div>
                      <div className="absolute bottom-6 left-8 w-3 h-3 bg-orange-200 rounded-full shadow-sm" style={{animation: 'bounce 2s ease-in-out infinite', animationDelay: '1s'}}></div>
                    </div>
                  </div>

                  {/* Layer 3: Central Black Element - Floating in Center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-44 bg-gradient-to-b from-gray-900 via-black to-gray-900 rounded-full shadow-2xl border-2 border-gray-700" 
                      style={{animation: 'floatVertical 6s ease-in-out infinite'}}>
                      {/* Green toggle switch */}
                      <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-16 h-8 bg-gradient-to-r from-lime-400 to-green-500 rounded-full shadow-lg flex items-center px-1" 
                        style={{animation: 'pulse 3s ease-in-out infinite'}}>
                        <div className="w-6 h-6 bg-gray-900 rounded-full shadow-md" 
                          style={{animation: 'slideToggle 4s ease-in-out infinite'}}></div>
                      </div>
                      {/* Large white circle */}
                      <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-14 h-14 bg-white rounded-full shadow-xl" 
                        style={{animation: 'pulse 4s ease-in-out infinite', animationDelay: '2s'}}>
                        <div className="absolute inset-2 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full"></div>
                      </div>
                      {/* Animated data streams */}
                      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-1 h-10 bg-gradient-to-b from-blue-400 via-cyan-400 to-transparent" 
                        style={{animation: 'flowDown 2s ease-in-out infinite'}}></div>
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-1 h-10 bg-gradient-to-t from-purple-400 via-pink-400 to-transparent" 
                        style={{animation: 'flowUp 2s ease-in-out infinite', animationDelay: '1s'}}></div>
                    </div>
                  </div>

                  {/* Layer 4: 3D Cube Structures - Well Spaced */}
                  <div className="absolute inset-0">
                    {/* Top-left cube cluster */}
                    <div className="absolute top-8 left-12" style={{animation: 'floatUp 7s ease-in-out infinite'}}>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-400 shadow-xl"></div>
                        <div className="absolute -top-3 left-0 w-12 h-6 bg-gradient-to-br from-white to-gray-300 shadow-lg" style={{transform: 'skewY(-20deg)'}}></div>
                        <div className="absolute top-0 -right-3 w-6 h-12 bg-gradient-to-br from-gray-300 to-gray-500 shadow-lg" style={{transform: 'skewX(-20deg)'}}></div>
                        <div className="absolute -top-3 -right-3 w-6 h-6 bg-gradient-to-br from-gray-200 to-gray-400" style={{transform: 'skewY(-20deg) skewX(-20deg)'}}></div>
                      </div>
                    </div>

                    {/* Top-right large cube structure */}
                    <div className="absolute top-4 right-12" style={{animation: 'floatDown 8s ease-in-out infinite'}}>
                      <div className="relative">
                        <div className="w-24 h-20 bg-gradient-to-br from-gray-100 to-gray-400 shadow-2xl"></div>
                        <div className="absolute -top-5 left-0 w-24 h-10 bg-gradient-to-br from-white to-gray-300 shadow-xl" style={{transform: 'skewY(-20deg)'}}></div>
                        <div className="absolute top-0 -right-5 w-10 h-20 bg-gradient-to-br from-gray-300 to-gray-600 shadow-xl" style={{transform: 'skewX(-20deg)'}}></div>
                        <div className="absolute -top-5 -right-5 w-10 h-10 bg-gradient-to-br from-gray-200 to-gray-400 shadow-lg" style={{transform: 'skewY(-20deg) skewX(-20deg)'}}></div>
                        
                        {/* Small dark cube on top */}
                        <div className="absolute -top-10 right-8 w-8 h-8 bg-gradient-to-br from-gray-700 to-gray-900 shadow-xl" 
                          style={{animation: 'pulse 3s ease-in-out infinite'}}>
                          <div className="absolute inset-1 bg-gradient-to-br from-gray-600 to-gray-800"></div>
                        </div>
                      </div>
                    </div>

                    {/* Right side cube matrix - organized */}
                    <div className="absolute top-1/2 right-8 transform -translate-y-1/2" 
                      style={{animation: 'floatSide 6s ease-in-out infinite'}}>
                      <div className="grid grid-cols-4 gap-1">
                        {[...Array(16)].map((_, i) => {
                          const getGradientClass = (index) => {
                            const row = Math.floor(index / 4);
                            if (row === 0) return 'bg-gradient-to-br from-gray-200 to-gray-300';
                            if (row === 1) return 'bg-gradient-to-br from-gray-300 to-gray-400';
                            if (row === 2) return 'bg-gradient-to-br from-gray-400 to-gray-500';
                            return 'bg-gradient-to-br from-gray-500 to-gray-600';
                          };
                          
                          return (
                            <div 
                              key={`cube-grid-${Math.floor(i/4)}-${i%4}`}
                              className={`w-4 h-4 shadow-lg ${getGradientClass(i)}`}
                              style={{
                                animation: 'scaleUp 3s ease-in-out infinite',
                                animationDelay: `${i * 0.1}s`
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom middle 3D cube */}
                    <div className="absolute bottom-8 left-1/3" style={{animation: 'floatUp 9s ease-in-out infinite', animationDelay: '2s'}}>
                      <div className="relative">
                        <div className="w-20 h-14 bg-gradient-to-br from-gray-200 to-gray-400 shadow-2xl"></div>
                        <div className="absolute -top-4 left-0 w-20 h-8 bg-gradient-to-br from-gray-100 to-gray-300 shadow-xl" style={{transform: 'skewY(-20deg)'}}></div>
                        <div className="absolute top-0 -right-4 w-8 h-14 bg-gradient-to-br from-gray-300 to-gray-500 shadow-xl" style={{transform: 'skewX(-20deg)'}}></div>
                        <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-gray-200 to-gray-400 shadow-lg" style={{transform: 'skewY(-20deg) skewX(-20deg)'}}></div>
                      </div>
                    </div>
                  </div>

                  {/* Layer 5: Floating Circles - Strategic Placement */}
                  <div className="absolute inset-0">
                    {/* Large layered circle - top left */}
                    <div className="absolute top-20 left-20 w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-400 rounded-full shadow-2xl" 
                      style={{animation: 'pulse 5s ease-in-out infinite'}}>
                      <div className="absolute inset-4 bg-gradient-to-br from-white to-gray-300 rounded-full shadow-lg"></div>
                      <div className="absolute inset-8 bg-white rounded-full shadow-md"></div>
                    </div>

                    {/* Medium circles - spread out */}
                    <div className="absolute top-1/3 right-1/3 w-10 h-10 bg-white rounded-full shadow-xl" 
                      style={{animation: 'floatVertical 4s ease-in-out infinite', animationDelay: '1s'}}>
                      <div className="absolute inset-2 bg-gray-50 rounded-full"></div>
                    </div>
                    
                    <div className="absolute bottom-1/3 left-1/4 w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-300 rounded-full shadow-lg" 
                      style={{animation: 'floatVertical 5s ease-in-out infinite', animationDelay: '2s'}}></div>
                  </div>

                  {/* Layer 6: Additional Geometric Elements - No Overlap */}
                  <div className="absolute inset-0">
                    {/* Triangles */}
                    <div className="absolute top-12 right-1/4 w-0 h-0 border-l-[18px] border-r-[18px] border-b-[30px] border-l-transparent border-r-transparent border-b-purple-500 shadow-lg" 
                      style={{animation: 'rotate360 12s linear infinite'}}></div>
                    <div className="absolute bottom-24 left-1/3 w-0 h-0 border-l-[14px] border-r-[14px] border-b-[24px] border-l-transparent border-r-transparent border-b-cyan-400 shadow-md" 
                      style={{animation: 'rotate360 10s linear infinite reverse'}}></div>
                    
                    {/* Diamonds */}
                    <div className="absolute top-1/3 left-1/5 w-10 h-10 bg-gradient-to-br from-violet-400 to-violet-600 transform rotate-45 shadow-xl" 
                      style={{animation: 'floatSide 7s ease-in-out infinite'}}></div>
                    <div className="absolute bottom-1/3 right-1/5 w-8 h-8 bg-gradient-to-br from-rose-400 to-rose-600 transform rotate-45 shadow-lg" 
                      style={{animation: 'floatSide 6s ease-in-out infinite', animationDelay: '3s'}}></div>
                    
                    {/* Hexagons */}
                    <div className="absolute top-1/4 left-2/3 w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-lg" 
                      style={{
                        clipPath: 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)',
                        animation: 'rotate360 15s linear infinite'
                      }}></div>
                    
                    {/* Small floating cubes - organized line */}
                    <div className="absolute bottom-20 right-1/4 flex space-x-3" 
                      style={{animation: 'slideRight 8s ease-in-out infinite'}}>
                      <div className="w-5 h-5 bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg" 
                        style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0s'}}></div>
                      <div className="w-4 h-4 bg-gradient-to-br from-purple-400 to-purple-600 shadow-md" 
                        style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0.3s'}}></div>
                      <div className="w-3 h-3 bg-gradient-to-br from-pink-400 to-pink-600 shadow-sm" 
                        style={{animation: 'scaleUp 2s ease-in-out infinite', animationDelay: '0.6s'}}></div>
                    </div>
                  </div>

                  {/* Layer 7: Connecting Lines - Flowing Paths */}
                  <div className="absolute inset-0 pointer-events-none opacity-20">
                    <svg className="w-full h-full">
                      <defs>
                        <linearGradient id="flowGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0"/>
                          <stop offset="50%" stopColor="#3b82f6" stopOpacity="1"/>
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                        </linearGradient>
                        <linearGradient id="flowGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0"/>
                          <stop offset="50%" stopColor="#10b981" stopOpacity="1"/>
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                      <path 
                        d="M100,150 Q250,100 400,150" 
                        stroke="url(#flowGrad1)" 
                        strokeWidth="3" 
                        fill="none"
                        style={{animation: 'drawLine 4s ease-in-out infinite'}}
                      />
                      <path 
                        d="M150,80 Q200,200 150,320" 
                        stroke="url(#flowGrad2)" 
                        strokeWidth="2" 
                        fill="none"
                        style={{animation: 'drawLine 5s ease-in-out infinite', animationDelay: '2s'}}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories and Action Sections */}
        <section className="py-16 relative">
          {/* Floating Geometric Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-8 left-8 w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 transform rotate-45 animate-pulse opacity-30" style={{animationDuration: '4s'}}></div>
            <div className="absolute top-1/3 right-12 w-6 h-6 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full animate-bounce opacity-40" style={{animationDelay: '1s'}}></div>
            <div className="absolute bottom-1/4 left-1/4 w-0 h-0 border-l-[12px] border-r-[12px] border-b-[21px] border-l-transparent border-r-transparent border-b-pink-400 animate-pulse opacity-30" style={{animationDelay: '2s'}}></div>
            <div className="absolute bottom-8 right-8 w-10 h-10 border-2 border-orange-400 rounded-full animate-spin opacity-25" style={{animationDuration: '20s'}}></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-4 gap-6">
              
              {/* Categories Column - Enhanced */}
              <div className="lg:col-span-1">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 relative overflow-hidden hover:shadow-2xl hover:shadow-green-400/20 transition-all duration-300">
                  {/* Animated Background Elements */}
                  <div className="absolute top-2 right-2 w-4 h-4 bg-green-400/30 rounded-full animate-ping" style={{animationDuration: '3s'}}></div>
                  <div className="absolute bottom-4 left-4 w-6 h-6 bg-gradient-to-br from-green-400/20 to-emerald-500/20 transform rotate-45 animate-pulse"></div>
                  
                  <div className="mb-4 relative z-10">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500 text-sm font-bold uppercase tracking-wider animate-pulse">
                      Top Categories
                    </span>
                  </div>
                  <div className="space-y-3 relative z-10">
                    {categories.map((category, index) => (
                      <button 
                        key={category}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-green-400/20 hover:to-emerald-500/20 rounded-lg transition-all duration-300 transform hover:translate-x-2 hover:shadow-lg group"
                        style={{
                          animationDelay: `${index * 0.1}s`
                        }}
                      >
                        <span className="flex items-center">
                          <span className="w-2 h-2 bg-green-400 rounded-full mr-3 group-hover:animate-pulse"></span>
                          {category}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Earn Section - Enhanced with Geometric Animation */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 h-full relative overflow-hidden hover:shadow-2xl hover:shadow-green-400/20 transition-all duration-300">
                  {/* Animated Background Elements */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full animate-pulse" style={{animationDuration: '3s'}}></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 bg-green-400/30 transform rotate-45 animate-bounce" style={{animationDelay: '1s'}}></div>
                  
                  <div className="text-center space-y-4 relative z-10">
                    <h3 className="text-lg font-bold text-white">
                      Earn by sell with us
                    </h3>
                    <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500 animate-pulse">
                      300K+
                    </div>
                    <p className="text-sm text-gray-300">
                      Total Sale in Last 2 Years
                    </p>
                    
                    {/* Enhanced Mini avatars with Animation */}
                    <div className="flex justify-center space-x-2 mt-4">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full animate-bounce shadow-lg shadow-purple-500/30" style={{animationDelay: '0s'}}></div>
                      <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full animate-bounce shadow-lg shadow-pink-500/30" style={{animationDelay: '0.2s'}}></div>
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full animate-bounce shadow-lg shadow-blue-500/30" style={{animationDelay: '0.4s'}}></div>
                      <div className="w-8 h-8 bg-gradient-to-br from-gray-800 to-black rounded-full flex items-center justify-center animate-bounce shadow-lg" style={{animationDelay: '0.6s'}}>
                        <svg className="w-4 h-4 text-green-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3a1 1 0 00.293.707l2 2a1 1 0 001.414-1.414L11 10.586V7z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* No Hassle Section - Enhanced with Geometric Elements */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 h-full relative overflow-hidden hover:shadow-2xl hover:shadow-blue-400/20 transition-all duration-300">
                  {/* Animated Background Shapes */}
                  <div className="absolute top-2 left-2 w-6 h-6 bg-cyan-400/30 transform rotate-12 animate-spin" style={{animationDuration: '8s'}}></div>
                  <div className="absolute bottom-2 right-2 w-4 h-4 bg-blue-400/40 rounded-full animate-pulse"></div>
                  
                  <div className="text-center space-y-4 relative z-10">
                    <h3 className="text-lg font-bold text-white">
                      No more hassle for curated & trendy content
                    </h3>
                    
                    {/* Enhanced Pie Chart with Animation */}
                    <div className="flex justify-center mt-6">
                      <div className="relative w-20 h-20">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 animate-pulse shadow-lg shadow-blue-400/40"></div>
                        <div className="absolute top-2 right-2 w-6 h-6 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full animate-bounce shadow-lg"></div>
                        <div className="absolute bottom-2 left-2 w-4 h-4 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full animate-ping"></div>
                        {/* Rotating Ring */}
                        <div className="absolute inset-0 w-20 h-20 border-2 border-cyan-400/50 rounded-full animate-spin" style={{animationDuration: '12s'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Join Community Section - Enhanced */}
              <div className="lg:col-span-1">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 h-full relative overflow-hidden hover:shadow-2xl hover:shadow-orange-400/20 transition-all duration-300">
                  {/* Animated Background Elements */}
                  <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-br from-orange-400/20 to-red-500/20 rounded-full animate-pulse" style={{animationDuration: '4s'}}></div>
                  <div className="absolute bottom-0 left-0 w-0 h-0 border-l-[20px] border-r-[20px] border-b-[35px] border-l-transparent border-r-transparent border-b-orange-400/30 animate-bounce" style={{animationDelay: '1s'}}></div>
                  
                  <div className="space-y-4 relative z-10">
                    <button className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-3 rounded-xl hover:from-orange-400 hover:to-red-500 transition-all transform hover:scale-105 shadow-lg hover:shadow-orange-400/30 flex items-center justify-center group">
                      Sign up now
                      <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </button>
                    
                    <div className="text-center">
                      <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 mb-2">
                        Join our community
                      </h3>
                      
                      {/* Community Icons Animation */}
                      <div className="flex justify-center space-x-1 mt-4">
                        <div className="w-3 h-3 bg-orange-400 rounded-full animate-ping" style={{animationDelay: '0s'}}></div>
                        <div className="w-3 h-3 bg-red-400 rounded-full animate-ping" style={{animationDelay: '0.3s'}}></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full animate-ping" style={{animationDelay: '0.6s'}}></div>
                        <div className="w-3 h-3 bg-pink-400 rounded-full animate-ping" style={{animationDelay: '0.9s'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Action Buttons */}
        <section className="py-12 relative">
          {/* Floating Background Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-4 left-1/4 w-12 h-12 bg-gradient-to-br from-violet-400/20 to-purple-500/20 rounded-full animate-pulse" style={{animationDuration: '5s'}}></div>
            <div className="absolute bottom-4 right-1/3 w-8 h-8 bg-gradient-to-br from-pink-400/30 to-rose-500/30 transform rotate-12 animate-spin" style={{animationDuration: '15s'}}></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="flex flex-wrap justify-center gap-4">
              {user ? (
                <Link href="/chat">
                  <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-8 rounded-xl hover:from-purple-500 hover:to-pink-500 transition-all transform hover:scale-105 shadow-lg hover:shadow-purple-500/30 relative overflow-hidden group">
                    <span className="relative z-10">Start Creating</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                  </button>
                </Link>
              ) : (
                <>
                  <Link href="/signup">
                    <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-8 rounded-xl hover:from-purple-500 hover:to-pink-500 transition-all transform hover:scale-105 shadow-lg hover:shadow-purple-500/30 relative overflow-hidden group">
                      <span className="relative z-10">Get Started Free</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                    </button>
                  </Link>
                  <Link href="/login">
                    <button className="bg-white/10 backdrop-blur-md text-white font-bold py-4 px-8 rounded-xl border border-white/20 hover:bg-white/20 transition-all transform hover:scale-105 shadow-lg hover:shadow-white/10 relative overflow-hidden group">
                      <span className="relative z-10">Sign In</span>
                      <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    </button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-white/20 relative">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-gray-400">
              © 2025 AI Aesthetics. Transforming product concepts with the power of artificial intelligence.
            </p>
          </div>
        </footer>
        
      </main>
    </div>
  );
}
