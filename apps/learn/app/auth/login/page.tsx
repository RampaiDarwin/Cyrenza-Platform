'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // TODO: Implement actual authentication
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For now, just redirect to campus
      router.push('/campus');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="py-6 px-8">
        <Link href="/" className="text-2xl font-normal tracking-[-0.025em] text-black">
          LearnCyrenza
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-normal tracking-[-0.025em] text-black mb-2">
              Welcome back
            </h1>
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-500">
              Sign in to continue learning
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-normal tracking-[-0.025em] text-black mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm font-normal tracking-[-0.025em] text-black bg-white border border-gray-200 focus:border-black focus:outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-normal tracking-[-0.025em] text-black mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm font-normal tracking-[-0.025em] text-black bg-white border border-gray-200 focus:border-black focus:outline-none transition-colors"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 border-gray-300 rounded" />
                <span className="text-sm font-normal tracking-[-0.025em] text-gray-500">Remember me</span>
              </label>
              <Link 
                href="/auth/forgot-password" 
                className="text-sm font-normal tracking-[-0.025em] text-gray-500 hover:text-black transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 text-sm font-normal tracking-[-0.025em] text-white bg-black hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm font-normal tracking-[-0.025em] text-gray-500">
              Don't have an account?{' '}
              <Link href="/auth/register" className="text-black hover:underline">
                Create one
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-xs font-normal tracking-[-0.025em] text-gray-400 text-center">
              By signing in, you agree to our{' '}
              <Link href="/terms" className="hover:text-black transition-colors">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="hover:text-black transition-colors">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
