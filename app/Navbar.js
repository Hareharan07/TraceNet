"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [items, setItems] = useState(["Home", "Chat", "Services", "Contact", "Library"]);
  const [user, setUser] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Load user session from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored)); else setUser(null);
    } catch {
      setUser(null);
    }
  }, []);

  // React to storage changes in case logout/login happens in another tab
  useEffect(() => {
    const handler = () => {
      try {
        const stored = localStorage.getItem('user');
        if (stored) setUser(JSON.parse(stored)); else setUser(null);
      } catch {
        setUser(null);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  // Update nav items when route or auth state changes
  useEffect(() => {
    if (pathname === '/login') {
      setItems(["Home", "Login"]);
      setActiveIndex(1);
      return;
    }
    if (pathname === '/signup') {
      setItems(["Home", "Sign up"]);
      setActiveIndex(1);
      return;
    }
    if (pathname === '/user' && user) {
      setItems(["Home", "User"]);
      setActiveIndex(1);
      return;
    }
    // Default set
    setItems(["Home", "Chat", "Services", "Contact", "Library"]);
    setActiveIndex(0);
  }, [pathname, user]);

  const handleClick = (index) => {
    setActiveIndex(index);
  if (index === 0) {
      router.push('/');
    } else if (items[index] === "User") {
      router.push('/user');
    } else if (items[index] === "Login") {
      router.push('/login');
    } else if (items[index] === "Sign up") {
      router.push('/signup');
    }
  };

  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-2 py-2 z-50">
      <div className="relative flex">
        <div className="absolute top-0 left-0 w-20 h-full bg-white rounded-full transition-transform duration-500 ease-out" style={{ transform: `translateX(${activeIndex * 5}rem)` }}></div>
        <ul className="flex relative z-10 items-center">
          {items.map((item, index) => (
            <li key={item}>
              <button onClick={() => handleClick(index)} className={`w-20 py-2 text-center transition-colors ${activeIndex === index ? 'text-black' : 'text-white hover:text-gray-300'}`}>
                {item}
              </button>
            </li>
          ))}
          {user && pathname !== '/user' && (
            <li>
              <button
                onClick={() => router.push('/user')}
                aria-label="User account"
                className="ml-2 w-10 h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-white/30 transition"
              >
                {(user.email?.[0] || 'U').toUpperCase()}
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
