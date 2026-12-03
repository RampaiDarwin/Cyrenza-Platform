/** One browser policy; production scripts require a fresh response nonce. */
export function buildContentSecurityPolicy({ development = false, nonce = '', native = false } = {}) {
  if (!development && !/^[A-Za-z0-9+/=_-]{16,128}$/.test(nonce)) {
    throw new Error('A fresh CSP nonce is required');
  }
  return [
    "default-src 'self'",
    `script-src 'self' ${development ? "'unsafe-inline' 'unsafe-eval'" : `'nonce-${nonce}' 'strict-dynamic'`} https://va.vercel-scripts.com${native ? ' https://appsforoffice.microsoft.com' : ''}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `img-src 'self' data: blob: https:${development ? ' http://localhost:* http://127.0.0.1:*' : ''}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' https://*.cyrenza.com wss://*.cyrenza.com https://va.vercel-scripts.com${native ? ' https://appsforoffice.microsoft.com https://*.officeapps.live.com' : ''}${development ? ' http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:* https://*.devtunnels.ms wss://*.devtunnels.ms' : ''}`,
    "frame-src 'self' blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    native ? "frame-ancestors 'self' https://*.officeapps.live.com https://*.office.com https://*.microsoft365.com https://outlook.office365.com" : "frame-ancestors 'none'",
  ].join('; ');
}
