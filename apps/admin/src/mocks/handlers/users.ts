/**
 * User Management Mock Handlers
 * Handles CRUD operations for user management page.
 */

import { http, HttpResponse, delay } from 'msw';
import { faker } from '@faker-js/faker';
import { db } from '../db';
import type { MockUser } from '../types';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.cyrenza.com';

export const userHandlers = [
  // GET /users — List users with search and pagination
  http.get(`${BASE}/users`, async ({ request }) => {
    await delay(250);

    const url = new URL(request.url);
    const search = url.searchParams.get('search')?.toLowerCase() || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '50');

    let filtered = db.users;

    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.full_name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.organization.toLowerCase().includes(search),
      );
    }

    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    return HttpResponse.json({
      users: paginated,
      total: filtered.length,
      page,
      limit,
    });
  }),

  // GET /users/:id — Get single user
  http.get(`${BASE}/users/:userId`, async ({ params }) => {
    await delay(150);

    const user = db.users.find((u) => u.id === params.userId);

    if (!user) {
      return HttpResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    return HttpResponse.json(user);
  }),

  // POST /auth/admin/create-user — Create new user
  http.post(`${BASE}/auth/admin/create-user`, async ({ request }) => {
    await delay(400);

    const body = (await request.json()) as Record<string, any>;

    const newUser: MockUser = {
      id: faker.string.uuid(),
      email: body.email,
      full_name: body.full_name,
      organization: body.company_name || '',
      role: body.role || 'user',
      subscription_tier: body.subscription_tier || 'professional',
      created_at: new Date().toISOString(),
      is_active: true,
    };

    db.addUser(newUser);

    return HttpResponse.json({
      ...newUser,
      message: 'User created successfully',
      workspace_id: faker.string.uuid(),
      tenant_id: `tenant_${faker.string.alphanumeric(8)}`,
    });
  }),

  // PUT /users/:id — Update user
  http.put(`${BASE}/users/:userId`, async ({ params, request }) => {
    await delay(200);

    const idx = db.users.findIndex((u) => u.id === params.userId);
    if (idx === -1) {
      return HttpResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    const updates = (await request.json()) as Partial<MockUser>;
    db.users[idx] = { ...db.users[idx], ...updates };

    return HttpResponse.json(db.users[idx]);
  }),

  // DELETE /users/:id — Soft-delete user
  http.delete(`${BASE}/users/:userId`, async ({ params }) => {
    await delay(200);

    const idx = db.users.findIndex((u) => u.id === params.userId);
    if (idx === -1) {
      return HttpResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    db.users[idx].is_active = false;

    return HttpResponse.json({ message: 'User deactivated successfully' });
  }),

  // POST /users/:id/reset-password
  http.post(`${BASE}/users/:userId/reset-password`, async ({ params }) => {
    await delay(200);

    const user = db.users.find((u) => u.id === params.userId);
    if (!user) {
      return HttpResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    return HttpResponse.json({
      message: `Password reset successfully for ${user.email}`,
    });
  }),
];
