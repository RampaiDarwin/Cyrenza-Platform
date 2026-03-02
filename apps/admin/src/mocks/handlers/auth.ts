/**
 * Auth Mock Handlers
 * Handles login, token refresh, and current user endpoints.
 */

import { http, HttpResponse, delay } from 'msw';
import { db } from '../db';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.cyrenza.com';

export const authHandlers = [
  // POST /api/v1/auth/login
  http.post(`${BASE}/api/v1/auth/login`, async ({ request }) => {
    await delay(300);

    const body = (await request.json()) as { email: string; password: string };

    // Accept any credentials in mock mode
    const adminUser = db.users.find((u) => u.role === 'admin') || db.users[0];

    return HttpResponse.json({
      access_token: 'mock_access_token_' + Date.now(),
      refresh_token: 'mock_refresh_token_' + Date.now(),
      token_type: 'bearer',
      user: {
        id: adminUser.id,
        email: body.email || adminUser.email,
        full_name: adminUser.full_name,
        is_superuser: true,
        role: 'admin',
      },
    });
  }),

  // POST /api/v1/auth/refresh
  http.post(`${BASE}/api/v1/auth/refresh`, async () => {
    await delay(150);

    return HttpResponse.json({
      access_token: 'mock_access_token_refreshed_' + Date.now(),
      token_type: 'bearer',
    });
  }),

  // GET /api/v1/auth/me
  http.get(`${BASE}/api/v1/auth/me`, async () => {
    await delay(100);

    const adminUser = db.users.find((u) => u.role === 'admin') || db.users[0];

    return HttpResponse.json({
      id: adminUser.id,
      email: adminUser.email,
      full_name: adminUser.full_name,
      is_superuser: true,
      role: 'admin',
      organization: adminUser.organization,
    });
  }),
];
