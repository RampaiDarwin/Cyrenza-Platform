'use client';

import Link from 'next/link';

export default function LearnFooter() {
  return (
    <footer className="bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bottom Bar */}
        <div className="border-t border-gray-100 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center">
            <img 
              src="/cyrenza-logo.svg" 
              alt="Cyrenza" 
              className="h-12 w-12"
            />
          </Link>
          <div className="flex items-center gap-6">
            <a 
              href="https://cyrenza.com/legal/terms" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms
            </a>
            <a 
              href="https://cyrenza.com/legal/privacy" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>
            <a 
              href="https://cyrenza.com/legal/cookies" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cookies
            </a>
            <a 
              href="https://cyrenza.com/legal/security" 
              className="text-xs font-normal tracking-tighter text-gray-400 hover:text-black transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Security
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
