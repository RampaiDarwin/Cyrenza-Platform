import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import CryptoJS from 'crypto-js'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generate Gravatar URL from email address
 * @param email - User email address
 * @param size - Avatar size (default: 80)
 * @param defaultImg - Default image type (identicon, retro, etc.)
 */
export function getGravatarUrl(email: string, size = 80, defaultImg = 'identicon'): string {
  if (!email) return '';
  
  // Create MD5 hash of email for Gravatar
  const emailHash = CryptoJS.MD5(email.toLowerCase().trim()).toString();
  return `https://www.gravatar.com/avatar/${emailHash}?s=${size}&d=${defaultImg}`;
}

/**
 * Get user avatar URL with fallback options
 * @param user - User object with email and optional avatar
 * @param size - Avatar size
 */
export function getUserAvatarUrl(user: { email?: string; avatar?: string } | null, size = 80): string {
  if (!user) return '';
  
  // If user has a custom avatar URL, use it
  if (user.avatar && user.avatar.startsWith('http')) {
    return user.avatar;
  }
  
  // If user has email, generate Gravatar
  if (user.email) {
    return getGravatarUrl(user.email, size);
  }
  
  return '';
}
