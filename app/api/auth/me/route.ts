import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, getDbProgress } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('codeverse_session')?.value;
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
      user,
      progress,
    });
  } catch (error: any) {
    return NextResponse.json({ authenticated: false, error: error.message }, { status: 500 });
  }
}
