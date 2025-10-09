"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [items, setItems] = useState(["Home", "Chat", "Images", "Live", "Multimodal"]);
  const [activeIndex, setActiveIndex] = useState(0);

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
    if (pathname === '/user/settings') {
      setItems(["Home", "Chat", "Images", "Live", "Multimodal", "Settings"]);
      setActiveIndex(5);
      return;
    }
    if (pathname === '/chat') {
      setItems(["Home", "Chat", "Images", "Live", "Multimodal"]);
      setActiveIndex(1);
      return;
    }
    if (pathname === '/image-generator') {
      setItems(["Home", "Chat", "Images", "Live", "Multimodal"]);
      setActiveIndex(2);
      return;
    }
    if (pathname === '/live') {
      setItems(["Home", "Chat", "Images", "Live", "Multimodal"]);
      setActiveIndex(3);
      return;
    }
    if (pathname === '/test-multimodal') {
      setItems(["Home", "Chat", "Images", "Live", "Multimodal"]);
      setActiveIndex(4);
      return;
    }
    setItems(["Home", "Chat", "Images", "Live", "Multimodal"]);
    setActiveIndex(0);
  }, [pathname]);

  const handleClick = (index) => {
    setActiveIndex(index);
    if (index === 0) {
      router.push('/');
    } else if (items[index] === "Chat") {
      router.push('/chat');
    } else if (items[index] === "Images") {
      router.push('/image-generator');
    } else if (items[index] === "Live") {
      router.push('/live');
    } else if (items[index] === "Login") {
      router.push('/login');
    } else if (items[index] === "Sign up") {
      router.push('/signup');
    } else if (items[index] === "Settings") {
      router.push('/user/settings');
    } else if (items[index] === "Multimodal") {
      router.push('/test-multimodal');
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
        </ul>
      </div>
    </nav>
  );
}
