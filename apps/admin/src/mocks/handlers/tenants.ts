/**
 * Tenant Management Mock Handlers
 */

import { http, HttpResponse, delay } from 'msw';
import { faker } from '@faker-js/faker';
import { db } from '../db';
import type { MockTenant } from '../types';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.cyrenza.com';

export const tenantHandlers = [
  // GET /tenants — List tenants
  http.get(`${BASE}/tenants`, async ({ request }) => {
    await delay(250);

    const url = new URL(request.url);
    const status = url.searchParams.get('status');

    let filtered = db.tenants;
    if (status) {
      filtered = filtered.filter((t) => t.status === status);
    }

    return HttpResponse.json({
      tenants: filtered,
      total: filtered.length,
    });
  }),

  // GET /tenants/:id — Get single tenant
  http.get(`${BASE}/tenants/:tenantId`, async ({ params }) => {
    await delay(150);

    const tenant = db.tenants.find((t) => t.tenant_id === params.tenantId);

    if (!tenant) {
      return HttpResponse.json({ detail: 'Tenant not found' }, { status: 404 });
    }

    return HttpResponse.json(tenant);
  }),

  // POST /tenants — Create tenant
  http.post(`${BASE}/tenants`, async ({ request }) => {
    await delay(500);

    const body = (await request.json()) as Record<string, any>;

    const newTenant: MockTenant = {
      tenant_id: body.tenant_id || `tenant_${faker.string.alphanumeric(12)}`,
      tenant_name: body.tenant_name,
      created_at: new Date().toISOString(),
      status: 'active',
      user_count: 1,
      plan: body.plan || 'enterprise',
      admin_email: body.admin_email,
      storage_used_gb: 0,
    };

    db.addTenant(newTenant);

    return HttpResponse.json({
      ...newTenant,
      message: 'Tenant provisioned successfully',
    });
  }),

  // POST /tenants/:id/validate — Validate isolation
  http.post(`${BASE}/tenants/:tenantId/validate`, async ({ params }) => {
    await delay(800);

    const tenant = db.tenants.find((t) => t.tenant_id === params.tenantId);

    if (!tenant) {
      return HttpResponse.json({ detail: 'Tenant not found' }, { status: 404 });
    }

    return HttpResponse.json({
      tenant_id: tenant.tenant_id,
      isolation_valid: true,
      checks: {
        schema_isolation: 'passed',
        data_access: 'passed',
        api_routing: 'passed',
      },
    });
  }),

  // POST /tenants/:id/backup — Create backup
  http.post(`${BASE}/tenants/:tenantId/backup`, async ({ params }) => {
    await delay(1000);

    const tenant = db.tenants.find((t) => t.tenant_id === params.tenantId);

    if (!tenant) {
      return HttpResponse.json({ detail: 'Tenant not found' }, { status: 404 });
    }

    return HttpResponse.json({
      tenant_id: tenant.tenant_id,
      backup_id: `backup_${faker.string.alphanumeric(12)}`,
      status: 'completed',
      size_mb: faker.number.int({ min: 50, max: 5000 }),
      created_at: new Date().toISOString(),
    });
  }),

  // DELETE /tenants/:id — Delete tenant
  http.delete(`${BASE}/tenants/:tenantId`, async ({ params }) => {
    await delay(400);

    const idx = db.tenants.findIndex((t) => t.tenant_id === params.tenantId);

    if (idx === -1) {
      return HttpResponse.json({ detail: 'Tenant not found' }, { status: 404 });
    }

    db.tenants.splice(idx, 1);

    return HttpResponse.json({ message: 'Tenant deleted permanently' });
  }),
];
