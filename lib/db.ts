import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { PlayerProgress } from '@/types/game';

const PRIMARY_DB_FILE = path.join(process.cwd(), 'data', 'invarix_db.json');
const FALLBACK_DB_FILE = path.join(os.tmpdir(), 'invarix_db.json');

export interface DbUser {
  id: string;
  googleId?: string;
  name: string;
  email: string;
  avatar: string;
  provider: 'google' | 'local';
  createdAt: string;
  lastLogin: string;
}

export interface DbSession {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface DatabaseSchema {
  users: DbUser[];
  sessions: DbSession[];
  progress: Record<string, PlayerProgress>;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar: string;
  totalXP: number;
  solvedCount: number;
  streak: number;
  accuracy: number;
}

const initialDb: DatabaseSchema = {
  users: [],
  sessions: [],
  progress: {},
};

let activeDbPath = PRIMARY_DB_FILE;

function resolveReadableDbPath(): string {
  if (fs.existsSync(FALLBACK_DB_FILE) && activeDbPath === FALLBACK_DB_FILE) {
    return FALLBACK_DB_FILE;
  }
  if (fs.existsSync(PRIMARY_DB_FILE)) {
    return PRIMARY_DB_FILE;
  }
  if (fs.existsSync(FALLBACK_DB_FILE)) {
    return FALLBACK_DB_FILE;
  }
  return PRIMARY_DB_FILE;
}

function readDb(): DatabaseSchema {
  try {
    const dbPath = resolveReadableDbPath();
    if (!fs.existsSync(dbPath)) {
      return { users: [], sessions: [], progress: {} };
    }
    const raw = fs.readFileSync(dbPath, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      progress: parsed.progress || {},
    };
  } catch (error) {
    console.error('Error reading database:', error);
    return initialDb;
  }
}

function writeDb(data: DatabaseSchema): void {
  const tryWrite = (targetFile: string): boolean => {
    try {
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      const tempFile = `${targetFile}.${process.pid}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tempFile, targetFile);
      return true;
    } catch {
      return false;
    }
  };

  if (activeDbPath === PRIMARY_DB_FILE && tryWrite(PRIMARY_DB_FILE)) {
    return;
  }

  // Fallback to OS temp dir on read-only serverless environments (e.g. Vercel)
  activeDbPath = FALLBACK_DB_FILE;
  if (!tryWrite(FALLBACK_DB_FILE)) {
    console.error('Error writing database to both primary and fallback paths.');
  }
}

// ================= USER OPERATIONS =================

export function findUserByGoogleId(googleId: string): DbUser | null {
  const db = readDb();
  return db.users.find((u) => u.googleId === googleId) || null;
}

export function findUserByEmail(email: string): DbUser | null {
  const db = readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export function findUserById(userId: string): DbUser | null {
  const db = readDb();
  return db.users.find((u) => u.id === userId) || null;
}

export function createOrUpdateGoogleUser(profile: {
  googleId: string;
  name: string;
  email: string;
  avatar: string;
}): DbUser {
  const db = readDb();
  let user = db.users.find(
    (u) =>
      u.googleId === profile.googleId ||
      u.email.toLowerCase() === profile.email.toLowerCase()
  );

  const now = new Date().toISOString();

  if (user) {
    user.name = profile.name;
    user.googleId = profile.googleId;
    user.avatar = profile.avatar || user.avatar;
    user.lastLogin = now;
    user.provider = 'google';
  } else {
    user = {
      id: `usr_g_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      googleId: profile.googleId,
      name: profile.name,
      email: profile.email,
      avatar: profile.avatar || '⚡',
      provider: 'google',
      createdAt: now,
      lastLogin: now,
    };
    db.users.push(user);
  }

  writeDb(db);
  return user;
}

// ================= SESSION OPERATIONS =================

export function createSession(userId: string): string {
  const db = readDb();
  const token = `sess_${crypto.randomBytes(32).toString('hex')}`;
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt) > new Date());
  db.sessions.push({ token, userId, expiresAt });

  writeDb(db);
  return token;
}

export function getSessionUser(token: string): DbUser | null {
  if (!token) return null;
  const db = readDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;

  if (new Date(session.expiresAt) < new Date()) {
    db.sessions = db.sessions.filter((s) => s.token !== token);
    writeDb(db);
    return null;
  }

  return db.users.find((u) => u.id === session.userId) || null;
}

export function deleteSession(token: string): void {
  const db = readDb();
  db.sessions = db.sessions.filter((s) => s.token !== token);
  writeDb(db);
}

// ================= PROGRESS & LEADERBOARD OPERATIONS =================

export function getDbProgress(userId: string): PlayerProgress | null {
  const db = readDb();
  return db.progress[userId] || null;
}

export function saveDbProgress(userId: string, progress: PlayerProgress): void {
  const db = readDb();
  db.progress[userId] = {
    ...progress,
    userId,
  };
  writeDb(db);
}

export function getLeaderboard(limit = 20): LeaderboardEntry[] {
  const db = readDb();
  const entries: LeaderboardEntry[] = [];

  for (const user of db.users) {
    const prog = db.progress[user.id];
    const totalXP = prog?.totalXP || 0;
    const solvedFromLangs = prog?.languages
      ? Object.values(prog.languages).reduce(
          (sum, l) => sum + (l.completedLevels?.length || 0),
          0
        )
      : 0;
    const solvedCount = Math.max(
      solvedFromLangs,
      prog?.solvedChallengeIds?.length || 0
    );
    const totalAttempts = prog?.totalAttempts || solvedCount;
    const passedAttempts = prog?.passedAttempts || solvedCount;
    const accuracy =
      totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

    entries.push({
      userId: user.id,
      name: user.name,
      avatar: user.avatar,
      totalXP,
      solvedCount,
      streak: prog?.globalStreak || 0,
      accuracy,
    });
  }

  return entries
    .sort((a, b) => b.totalXP - a.totalXP || b.solvedCount - a.solvedCount)
    .slice(0, limit);
}
