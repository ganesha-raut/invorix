import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, getDbProgress } from '@/lib/db';
import {
  checkRateLimit,
  getClientIp,
  isAdminEmail,
  verifySupabaseAccessToken,
} from '@/lib/security';

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`auth_me:${ip}`, 90, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ authenticated: false, error: 'Rate limit exceeded' }, { status: 429 });
    }

    const token =
      req.cookies.get('invarix_session')?.value ||
      req.cookies.get('codeverse_session')?.value;

    if (token) {
      const user = getSessionUser(token);
      if (user) {
        const progress = getDbProgress(user.id);
        return NextResponse.json({
          authenticated: true,
          isAdmin: isAdminEmail(user.email),
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            provider: user.provider,
          },
          progress,
        });
      }
    }

    // Check optional Supabase Bearer token so Supabase Google OAuth also gets isAdmin verification
    const authHeader = req.headers.get('authorization') || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (bearer) {
      const supaUser = await verifySupabaseAccessToken(bearer);
      if (supaUser) {
        return NextResponse.json({
          authenticated: true,
          isAdmin: isAdminEmail(supaUser.email),
          user: {
            id: supaUser.id,
            name: supaUser.name,
            email: supaUser.email,
            avatar: supaUser.avatar || 'https://lh3.googleusercontent.com/a/default-user',
            provider: 'google',
          },
          progress: null,
        });
      }
    }

    return NextResponse.json({ authenticated: false, user: null, progress: null, isAdmin: false });
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    console.error('Auth me error:', error);
    return NextResponse.json({ authenticated: false, error: 'Internal server error' }, { status: 500 });
  }
}
