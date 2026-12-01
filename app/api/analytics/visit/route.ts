import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, recordGuestVisit } from '@/lib/db';
import { checkRateLimit, getClientIp, sanitizeText } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`visit:${ip}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    // Authenticated users are already counted as registered Google users
    const sessionToken =
      req.cookies.get('invarix_session')?.value ||
      req.cookies.get('codeverse_session')?.value;
    if (sessionToken && getSessionUser(sessionToken)) {
      return NextResponse.json({ ok: true, trackedAs: 'google' });
    }

    const body = await req.json().catch(() => ({}));
    if (body?.isAuthenticated === true) {
      return NextResponse.json({ ok: true, trackedAs: 'authenticated' });
    }

    let guestId = req.cookies.get('invarix_guest_id')?.value || '';
    const isNewCookie = !guestId || !/^gst_[a-f0-9]{16,32}$/.test(guestId);
    if (isNewCookie) {
      guestId = `gst_${crypto.randomBytes(12).toString('hex')}`;
    }

    recordGuestVisit(guestId, {
      path: sanitizeText(body?.path || '/', 80),
      track: sanitizeText(body?.track || '', 30) || undefined,
      lang: sanitizeText(body?.lang || '', 20) || undefined,
      solvedCount: Math.max(0, Math.min(10000, Number(body?.solvedCount) || 0)),
    });

    const response = NextResponse.json({ ok: true, trackedAs: 'guest' });
    if (isNewCookie) {
      response.cookies.set('invarix_guest_id', guestId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 90 * 24 * 60 * 60,
      });
    }
    return response;
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
