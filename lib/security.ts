import { NextRequest } from 'next/server';
import { PlayerProgress } from '@/types/game';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * In-memory sliding window rate limiter for API routes.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 60,
  windowMs = 60_000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  if (!entry || entry.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - entry.count),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

export function sanitizeText(input: unknown, maxLen = 120): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export interface VerifiedGooglePayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  email_verified?: string | boolean;
  aud?: string;
}

/**
 * Verifies a Google Identity Services ID token server-side via Google's tokeninfo endpoint.
 */
export async function verifyGoogleCredential(
  credential: string
): Promise<VerifiedGooglePayload | null> {
  try {
    if (!credential || credential.length > 4096) return null;

    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { cache: 'no-store' }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as VerifiedGooglePayload;

    if (!data.sub || !data.email) return null;
    if (data.email_verified === 'false' || data.email_verified === false) return null;

    const expectedClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (expectedClientId && data.aud && data.aud !== expectedClientId) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

/**
 * Validates and clamps client-submitted progress against existing server state
 * to prevent arbitrary XP/coins tampering.
 */
export function sanitizeProgressUpdate(
  incoming: unknown,
  existing: PlayerProgress | null
): { valid: boolean; progress?: PlayerProgress; reason?: string } {
  if (!incoming || typeof incoming !== 'object') {
    return { valid: false, reason: 'Invalid progress payload.' };
  }

  const candidate = incoming as PlayerProgress;
  if (!candidate.languages || typeof candidate.languages !== 'object') {
    return { valid: false, reason: 'Missing languages map.' };
  }

  const totalXP = Number(candidate.totalXP);
  const coins = Number(candidate.coins);
  if (!Number.isFinite(totalXP) || totalXP < 0 || !Number.isFinite(coins) || coins < 0) {
    return { valid: false, reason: 'Invalid numeric counters.' };
  }

  // Prevent impossible single-request XP spikes when updating existing records
  if (existing) {
    const maxAllowedXpDelta = 2500;
    if (totalXP - existing.totalXP > maxAllowedXpDelta) {
      return {
        valid: false,
        reason: 'Progress update rejected: XP delta exceeds verification threshold.',
      };
    }
    const maxAllowedCoinDelta = 500;
    if (coins - existing.coins > maxAllowedCoinDelta) {
      return {
        valid: false,
        reason: 'Progress update rejected: Coin delta exceeds verification threshold.',
      };
    }
  }

  return {
    valid: true,
    progress: {
      ...candidate,
      totalXP: Math.floor(totalXP),
      coins: Math.floor(coins),
      globalStreak: Math.max(0, Math.floor(Number(candidate.globalStreak) || 0)),
      recentActivity: Array.isArray(candidate.recentActivity)
        ? candidate.recentActivity.slice(0, 30)
        : [],
      achievements: Array.isArray(candidate.achievements)
        ? candidate.achievements.slice(0, 50)
        : [],
    },
  };
}
