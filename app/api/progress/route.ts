import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, saveDbProgress, getDbProgress } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('codeverse_session')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = getSessionUser(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const progress = getDbProgress(user.id);
    return NextResponse.json({ progress });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('codeverse_session')?.value;
    const body = await req.json();
    const { progress, guestUserId } = body;

    let targetUserId = guestUserId;

    if (token) {
      const user = getSessionUser(token);
      if (user) {
        targetUserId = user.id;
      }
    }

    if (!targetUserId) {
      targetUserId = 'guest_anonymous';
    }

    saveDbProgress(targetUserId, { ...progress, userId: targetUserId });

    return NextResponse.json({ success: true, message: 'Progress saved to database' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
