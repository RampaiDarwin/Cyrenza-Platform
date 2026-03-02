/**
 * Analytics & Overview Mock Handlers
 */

import { http, HttpResponse, delay } from 'msw';
import { db } from '../db';

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.cyrenza.com';

export const analyticsHandlers = [
  // GET /admin/analytics/overview — Dashboard stats
  http.get(`${BASE}/admin/analytics/overview`, async () => {
    await delay(200);

    return HttpResponse.json(db.overviewStats);
  }),

  // GET /admin/analytics/usage — Detailed usage analytics
  http.get(`${BASE}/admin/analytics/usage`, async ({ request }) => {
    await delay(300);

    const url = new URL(request.url);
    const period = parseInt(url.searchParams.get('period') || '30');

    // Try exact match, fall back to 30-day
    const data = db.usageAnalytics.get(period) || db.usageAnalytics.get(30)!;

    return HttpResponse.json(data);
  }),

  // GET /admin/activity-log — Recent activity feed
  http.get(`${BASE}/admin/activity-log`, async ({ request }) => {
    await delay(200);

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const action = url.searchParams.get('action');

    let activities = db.activities;

    if (action) {
      activities = activities.filter((a) => a.action === action);
    }

    return HttpResponse.json({
      activities: activities.slice(0, limit),
      total: activities.length,
    });
  }),
];
