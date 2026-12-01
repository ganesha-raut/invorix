import { NextRequest, NextResponse } from 'next/server';
import { deleteSession } from '@/lib/db';

export async function POST(req: NextRequest) {
  const token =
    req.cookies.get('invarix_session')?.value ||
    req.cookies.get('codeverse_session')?.value;

  if (token) {
    deleteSession(token);
  }

  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.delete('invarix_session');
  response.cookies.delete('codeverse_session');
  return response;
}
