/**
 * Cyrenza Backend API Proxy
 * 
 * Proxies requests to the backend API with Auth0 access token injection.
 * All requests through /api/backend/* are forwarded to the backend.
 */

import { auth0 } from '@/lib/auth0';
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function handler(req: NextRequest, context: RouteContext) {
  try {
    // Get session with access token
    const session = await auth0.getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const params = await context.params;
    const path = params.path.join('/');
    const url = `${BACKEND_URL}/v1/${path}${req.nextUrl.search}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Add access token if available (Auth0 SDK v4: tokenSet.accessToken)
    if (session.tokenSet?.accessToken) {
      headers['Authorization'] = `Bearer ${session.tokenSet.accessToken}`;
    }

    const res = await fetch(url, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text(),
    });

    const data = await res.json().catch(() => null);

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error('[Backend Proxy] Error:', error);
    return NextResponse.json(
      { error: 'Failed to reach backend' },
      { status: 500 }
    );
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
