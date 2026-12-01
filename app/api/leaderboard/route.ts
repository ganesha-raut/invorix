import { NextRequest, NextResponse } from 'next/server';
import { getLeaderboard } from '@/lib/db';
import { getPlayerRank } from '@/lib/progress';
import { checkRateLimit, getClientIp } from '@/lib/security';

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`leaderboard:${ip}`, 60, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const entries = getLeaderboard(20).map((entry, idx) => {
      const rank = getPlayerRank(entry.totalXP);
      return {
        position: idx + 1,
        userId: entry.userId,
        name: entry.name,
        avatar: entry.avatar,
        totalXP: entry.totalXP,
        solvedCount: entry.solvedCount,
        streak: entry.streak,
        accuracy: entry.accuracy,
        rankTitle: rank.title,
        rankBadge: rank.badge,
      };
    });

    return NextResponse.json({ leaderboard: entries });
  } catch (error: unknown) {
    if ((error as { digest?: string })?.digest === 'NEXT_PRERENDER_INTERRUPTED') {
      throw error;
    }
    console.error('Leaderboard error:', error);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
