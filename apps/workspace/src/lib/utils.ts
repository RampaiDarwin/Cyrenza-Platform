import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Return only an explicitly supplied avatar. The caller renders initials when
 * none exists; Cyrenza does not disclose a user's email hash to Gravatar.
 */
export function getUserAvatarUrl(user: { email?: string; avatar?: string } | null): string {
  if (!user) return '';

  if (user.avatar && user.avatar.startsWith('http')) {
    return user.avatar;
  }

  return '';
}
