import { NextRequest, NextResponse } from 'next/server';
import { createOrUpdateGoogleUser, createSession, saveDbProgress, getDbProgress } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { googleId, name, email, avatar, clientProgress } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required for Google Sign-In' }, { status: 400 });
    }

    const gId = googleId || `g_${email.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const user = createOrUpdateGoogleUser({
      googleId: gId,
      name: name || email.split('@')[0],
      email,
      avatar: avatar || 'https://lh3.googleusercontent.com/a/default-user',
    });

    const token = createSession(user.id);

    // Sync client local progress into the database if the user has no existing progress
    let dbProg = getDbProgress(user.id);
    if (!dbProg && clientProgress) {
      saveDbProgress(user.id, { ...clientProgress, userId: user.id });
      dbProg = clientProgress;
    }

    const response = NextResponse.json({
      success: true,
      user,
      progress: dbProg,
      message: 'Google login successful and progress synced to database!',
    });

    // Set HTTP session cookie
    response.cookies.set('codeverse_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('Google Auth Route Error:', error);
    return NextResponse.json({ error: error.message || 'Authentication failed' }, { status: 500 });
  }
}
