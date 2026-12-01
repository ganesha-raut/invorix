import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, getDbProgress } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/security';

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

    if (!token) {
      return NextResponse.json({ authenticated: false, user: null, progress: null });
    }

    const user = getSessionUser(token);
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null, progress: null });
    }

    const progress = getDbProgress(user.id);

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
      },
      progress,
    });
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    console.error('Auth me error:', error);
    return NextResponse.json({ authenticated: false, error: 'Internal server error' }, { status: 500 });
  }
}
