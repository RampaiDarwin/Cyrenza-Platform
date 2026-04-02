/**
 * Cyrenza User Profile Component
 * 
 * Displays the authenticated user's profile information.
 * Minimal design consistent with Cyrenza workspace.
 */

'use client';

import { useUser } from '@auth0/nextjs-auth0/client';

interface UserProfileProps {
  showEmail?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: { avatar: 'w-8 h-8', name: 'text-sm', email: 'text-xs' },
  md: { avatar: 'w-10 h-10', name: 'text-sm', email: 'text-xs' },
  lg: { avatar: 'w-12 h-12', name: 'text-base', email: 'text-sm' },
};

export function UserProfile({ 
  showEmail = true, 
  size = 'md',
  className = '' 
}: UserProfileProps) {
  const { user, isLoading } = useUser();
  const classes = sizeClasses[size];

  if (isLoading) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className={`${classes.avatar} bg-gray-100 rounded-full animate-pulse`} />
        <div className="space-y-1.5">
          <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
          {showEmail && <div className="h-3 w-32 bg-gray-100 rounded animate-pulse" />}
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {user.picture ? (
        <img
          src={user.picture}
          alt={user.name || 'User'}
          className={`${classes.avatar} rounded-full object-cover`}
        />
      ) : (
        <div className={`${classes.avatar} bg-gray-200 rounded-full flex items-center justify-center`}>
          <span className="text-gray-600 font-normal">
            {(user.name || user.email || 'U').charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div>
        <p className={`${classes.name} font-normal text-gray-900`}>
          {user.name || 'User'}
        </p>
        {showEmail && user.email && (
          <p className={`${classes.email} text-gray-500`}>
            {user.email}
          </p>
        )}
      </div>
    </div>
  );
}
