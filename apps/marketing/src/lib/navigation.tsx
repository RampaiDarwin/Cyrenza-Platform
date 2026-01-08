'use client';

import NextLink from 'next/link';
import { useRouter as useNextRouter, usePathname, useParams as useNextParams, useSearchParams as useNextSearchParams } from 'next/navigation';
import { forwardRef, ComponentProps } from 'react';

// Re-export Link with 'to' prop compatibility
interface LinkProps extends Omit<ComponentProps<typeof NextLink>, 'href'> {
  to?: string;
  href?: string;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, children, ...props }, ref) => {
    const destination = to || href || '/';
    return (
      <NextLink ref={ref} href={destination} {...props}>
        {children}
      </NextLink>
    );
  }
);
Link.displayName = 'Link';

// useNavigate compatibility
export function useNavigate() {
  const router = useNextRouter();
  return (path: string, options?: { replace?: boolean }) => {
    if (options?.replace) {
      router.replace(path);
    } else {
      router.push(path);
    }
  };
}

// useLocation compatibility
export function useLocation() {
  const pathname = usePathname();
  return {
    pathname,
    search: typeof window !== 'undefined' ? window.location.search : '',
    hash: typeof window !== 'undefined' ? window.location.hash : '',
  };
}

// useParams re-export
export function useParams() {
  return useNextParams();
}

// useSearchParams re-export
export function useSearchParams() {
  return useNextSearchParams();
}

// NavLink compatibility (simplified - just uses Link)
export const NavLink = Link;
