import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, getAdminStats } from '@/lib/db';
import {
  checkRateLimit,
  getClientIp,
  isAdminEmail,
  verifySupabaseAccessToken,
} from '@/lib/security';

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin_stats:${ip}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    let authedEmail: string | null = null;
    let authedName: string | null = null;
    let authedAvatar: string | null = null;

    // 1. Check cookie session (Google GSI login)
    const token =
      req.cookies.get('invarix_session')?.value ||
      req.cookies.get('codeverse_session')?.value;
    if (token) {
      const user = getSessionUser(token);
      if (user?.email) {
        authedEmail = user.email;
        authedName = user.name;
        authedAvatar = user.avatar;
      }
    }

    // 2. Fallback: Check Supabase Bearer JWT if present
    if (!authedEmail) {
      const authHeader = req.headers.get('authorization') || '';
      const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (bearer) {
        const supaUser = await verifySupabaseAccessToken(bearer);
        if (supaUser) {
          authedEmail = supaUser.email;
          authedName = supaUser.name;
          authedAvatar = supaUser.avatar || null;
        }
      }
    }

    if (!authedEmail || !isAdminEmail(authedEmail)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const stats = getAdminStats();
    return NextResponse.json({
      admin: {
        name: authedName,
        email: authedEmail,
        avatar: authedAvatar,
      },
      ...stats,
    });
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Failed to load admin dashboard' }, { status: 500 });
  }
}
