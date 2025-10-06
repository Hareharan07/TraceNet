"use client";

import { useState } from "react";

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);

  

  return (
    <div className="fixed top-7 right-6 z-50">
      <button onClick={() => setIsOpen(!isOpen)} className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
        <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      </button>
      <div className={`absolute top-14 right-0 transform origin-top-right transition-all duration-300 ease-out ${isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}`}>
        <div className="relative bg-white rounded-lg p-4 shadow-lg border border-gray-200">
          <div className="absolute -top-1 right-5 w-3 h-3 rotate-45 bg-white border-t border-l border-gray-200 transform transition-transform duration-300" style={{ transformOrigin: 'center' }} />
          <div className="flex space-x-3">
            <button onClick={() => { setIsOpen(false); setTimeout(() => { window.location.href = '/login'; }, 80); }} className="bg-white text-black px-7 py-3 rounded-full transition transform-gpu duration-200 ease-out hover:scale-105 hover:bg-black hover:text-white whitespace-nowrap focus:outline-none">Login</button>
            <button onClick={() => { setIsOpen(false); setTimeout(() => { window.location.href = '/signup'; }, 80); }} className="bg-white text-black px-7 py-3 rounded-full transition transform-gpu duration-200 ease-out hover:scale-105 hover:bg-black hover:text-white whitespace-nowrap focus:outline-none">Sign Up</button>
          </div>
        </div>
      </div>
    </div>
  );
}
