// OAuth Configuration
export const OAUTH_CONFIG = {
  google: {
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    enabled: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID && 
                     import.meta.env.VITE_GOOGLE_CLIENT_ID.length > 10),
  },
  apple: {
    clientId: import.meta.env.VITE_APPLE_CLIENT_ID || '',
    redirectUri: import.meta.env.VITE_APPLE_REDIRECT_URI || window.location.origin + '/auth/apple/callback',
    enabled: Boolean(import.meta.env.VITE_APPLE_CLIENT_ID && 
                     import.meta.env.VITE_APPLE_CLIENT_ID.length > 10),
  },
  microsoft: {
    clientId: import.meta.env.VITE_MICROSOFT_CLIENT_ID || '',
    enabled: Boolean(import.meta.env.VITE_MICROSOFT_CLIENT_ID && 
                     import.meta.env.VITE_MICROSOFT_CLIENT_ID.length > 10),
  }
};

// Real OAuth URLs for production
export const OAUTH_URLS = {
  google: 'https://accounts.google.com/oauth/authorize',
  apple: 'https://appleid.apple.com/auth/authorize',
  microsoft: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize'
};
