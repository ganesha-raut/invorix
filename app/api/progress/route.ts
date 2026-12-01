import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, saveDbProgress, getDbProgress } from '@/lib/db';
import { checkRateLimit, getClientIp, sanitizeProgressUpdate } from '@/lib/security';

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`progress_get:${ip}`, 60, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const token =
      req.cookies.get('invarix_session')?.value ||
      req.cookies.get('codeverse_session')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = getSessionUser(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    const progress = getDbProgress(user.id);
    return NextResponse.json({ progress });
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    console.error('Progress GET error:', error);
    return NextResponse.json({ error: 'Failed to load progress' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`progress_post:${ip}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait before syncing again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const token =
      req.cookies.get('invarix_session')?.value ||
      req.cookies.get('codeverse_session')?.value;

    if (!token) {
      // Guest players persist strictly in browser localStorage; avoid writing unauthenticated server DB blobs
      return NextResponse.json({
        success: true,
        localOnly: true,
        message: 'Guest progress stored locally. Sign in to sync across devices.',
      });
    }

    const user = getSessionUser(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    const body = await req.json();
    const existing = getDbProgress(user.id);
    const validation = sanitizeProgressUpdate(body?.progress, existing);

    if (!validation.valid || !validation.progress) {
      return NextResponse.json(
        { error: validation.reason || 'Invalid progress payload' },
        { status: 400 }
      );
    }

    saveDbProgress(user.id, { ...validation.progress, userId: user.id });

    return NextResponse.json({ success: true, message: 'Progress synced securely to database.' });
  } catch (error) {
    console.error('Progress POST error:', error);
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 });
  }
}
