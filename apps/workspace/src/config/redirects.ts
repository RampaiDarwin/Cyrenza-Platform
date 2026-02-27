// Redirect configuration for SEO cleanup
export const redirects = [
  // Old/problematic URLs that should redirect to proper pages
  { from: '/Authentication', to: '/contact' },
  { from: '/authentication', to: '/contact' },
  { from: '/dashboard', to: '/' },
  { from: '/Dashboard', to: '/' },
  { from: '/Workspace', to: '/' },
  { from: '/workspace', to: '/' },
  { from: '/app/workspace', to: '/' },
  { from: '/Data', to: '/' },
  { from: '/data', to: '/' },
  { from: '/Company', to: '/about' },
  { from: '/company', to: '/about' },
];

// Function to check if current URL needs redirect
export const checkForRedirect = (pathname: string): string | null => {
  const redirect = redirects.find(r => r.from === pathname);
  return redirect ? redirect.to : null;
};
