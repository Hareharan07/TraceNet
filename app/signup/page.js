"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import Link from "next/link";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Signup successful!");
        try {
          localStorage.setItem('user', JSON.stringify(data.user));
          window.dispatchEvent(new CustomEvent('auth:login', { detail: data.user }));
        } catch {}
        setTimeout(() => router.push('/'), 50);
      } else {
        setMessage(data.error || "Signup failed");
      }
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-4xl w-full bg-white/90 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden flex hover:shadow-3xl transition-shadow duration-300 animate-fadeIn">
        <aside className="w-1/3 bg-gradient-to-br from-gray-100 to-gray-200 p-8 flex flex-col justify-center space-y-6 rounded-l-xl">
          <h1 className="text-3xl font-bold text-gray-800">Create account</h1>
          <p className="text-sm text-gray-600">Join us. Create an account to get started.</p>
        </aside>
        <section className="flex-1 p-8">
          <form className="space-y-6 max-w-lg" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700">Full name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                className="mt-2 w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700">Email Address</label>
              <input
                id="email"
                name="email"
                autoComplete="email"
                className="mt-2 w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                className="mt-2 w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <button className="w-full bg-gradient-to-r from-black to-gray-800 text-white py-3 rounded-full hover:from-gray-800 hover:to-black hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg hover:shadow-xl" type="submit">Create account</button>
            </div>
            {message && <p className="text-sm text-red-600">{message}</p>}
            <div className="flex items-center justify-center space-x-4">
              <Link href="/login" className="text-sm text-gray-600 hover:text-blue-600 transition-colors duration-200">Sign in</Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
