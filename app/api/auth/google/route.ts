import { NextRequest, NextResponse } from 'next/server';
import {
  createOrUpdateGoogleUser,
  createSession,
  saveDbProgress,
  getDbProgress,
  removeGuestRecord,
} from '@/lib/db';
import {
  checkRateLimit,
  getClientIp,
  isAdminEmail,
  isValidEmail,
  sanitizeProgressUpdate,
  sanitizeText,
  verifyGoogleCredential,
} from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`auth_google:${ip}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many authentication attempts. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const { credential, name, email, avatar, clientProgress } = body || {};

    let verifiedEmail = '';
    let verifiedName = '';
    let verifiedGoogleId = '';
    let verifiedAvatar = '';

    if (typeof credential === 'string' && credential.trim()) {
      const payload = await verifyGoogleCredential(credential.trim());
      if (!payload) {
        return NextResponse.json(
          { error: 'Invalid or expired Google credential token.' },
          { status: 401 }
        );
      }
      verifiedGoogleId = payload.sub;
      verifiedEmail = payload.email;
      verifiedName = sanitizeText(payload.name || payload.email.split('@')[0], 80);
      verifiedAvatar = payload.picture || 'https://lh3.googleusercontent.com/a/default-user';
    } else {
      // Development fallback only when OAuth popup isn't available locally
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { error: 'Verified Google OAuth credential is required.' },
          { status: 401 }
        );
      }
      const cleanEmail = sanitizeText(email, 120).toLowerCase();
      if (!cleanEmail || !isValidEmail(cleanEmail)) {
        return NextResponse.json(
          { error: 'Valid email is required for sign-in.' },
          { status: 400 }
        );
      }
      verifiedEmail = cleanEmail;
      verifiedName = sanitizeText(name || cleanEmail.split('@')[0], 60);
      verifiedGoogleId = `dev_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
      verifiedAvatar =
        typeof avatar === 'string' && avatar.startsWith('https://')
          ? avatar
          : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(verifiedName)}`;
    }

    const user = createOrUpdateGoogleUser({
      googleId: verifiedGoogleId,
      name: verifiedName,
      email: verifiedEmail,
      avatar: verifiedAvatar,
    });

    const token = createSession(user.id);

    const guestId = req.cookies.get('invarix_guest_id')?.value;
    if (guestId) {
      removeGuestRecord(guestId);
    }

    let dbProg = getDbProgress(user.id);
    if (!dbProg && clientProgress) {
      const check = sanitizeProgressUpdate(clientProgress, null);
      if (check.valid && check.progress) {
        saveDbProgress(user.id, { ...check.progress, userId: user.id });
        dbProg = check.progress;
      }
    }

    const response = NextResponse.json({
      success: true,
      isAdmin: isAdminEmail(user.email),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
      },
      progress: dbProg,
      message: 'Authentication successful and progress synced.',
    });

    response.cookies.set('invarix_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error('Google Auth Route Error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
