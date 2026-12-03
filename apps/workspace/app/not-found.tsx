import Link from 'next/link';
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - Page Not Found',
  description: "The page you're looking for doesn't exist. Return to your workspace.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      {/* Cyrenza Logo */}
      <div className="mb-12">
        <Link href="/">
          <img 
            src="/cyrenza-logo.svg" 
            alt="Cyrenza" 
            className="h-16 w-16 dark:invert"
          />
        </Link>
      </div>
      
      {/* Minimal 404 Message */}
      <div className="text-center max-w-md">
        <p className="text-sm font-normal tracking-tighter mb-2 text-muted-foreground">404</p>
        <h1 className="text-2xl font-normal tracking-tighter mb-3 text-foreground">
          Page not found
        </h1>
        <p className="text-sm font-normal tracking-tighter mb-8 text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        
        {/* Single Action */}
        <div className="flex flex-col items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground"
          >
            <ArrowLeft weight="regular" aria-hidden="true" className="w-4 h-4" />
            Back to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
