import fs from 'fs';
import path from 'path';
import { PlayerProgress, Language, LanguageProgress } from '@/types/game';

const DB_FILE = path.join(process.cwd(), 'data', 'invarix_db.json');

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
  progress: Record<string, PlayerProgress>; // keyed by userId
}

const defaultLangProgress: LanguageProgress = {
  currentLevel: 1,
  maxUnlockedLevel: 1,
  totalXP: 0,
  coins: 0,
  streak: 0,
  bestStreak: 0,
  hintsUsed: 0,
  completedLevels: [],
};

const initialDb: DatabaseSchema = {
  users: [],
  sessions: [],
  progress: {},
};

function readDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf8');
      return initialDb;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch (error) {
    console.error('Error reading database:', error);
    return initialDb;
  }
}

function writeDb(data: DatabaseSchema): void {
  try {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    // Atomic write via temp file
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (error) {
    console.error('Error writing database:', error);
  }
}

// ================= USER OPERATIONS =================

export function findUserByGoogleId(googleId: string): DbUser | null {
  const db = readDb();
  return db.users.find(u => u.googleId === googleId) || null;
}

export function findUserByEmail(email: string): DbUser | null {
  const db = readDb();
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export function findUserById(userId: string): DbUser | null {
  const db = readDb();
  return db.users.find(u => u.id === userId) || null;
}

export function createOrUpdateGoogleUser(profile: {
  googleId: string;
  name: string;
  email: string;
  avatar: string;
}): DbUser {
  const db = readDb();
  let user = db.users.find(u => u.googleId === profile.googleId || u.email.toLowerCase() === profile.email.toLowerCase());

  const now = new Date().toISOString();

  if (user) {
    user.name = profile.name;
    user.googleId = profile.googleId;
    user.avatar = profile.avatar || user.avatar;
    user.lastLogin = now;
    user.provider = 'google';
  } else {
    user = {
      id: `usr_g_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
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
  const token = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 12)}_${Math.random().toString(36).substring(2, 12)}`;
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days

  // Remove existing expired sessions
  db.sessions = db.sessions.filter(s => new Date(s.expiresAt) > new Date());
  db.sessions.push({ token, userId, expiresAt });

  writeDb(db);
  return token;
}

export function getSessionUser(token: string): DbUser | null {
  const db = readDb();
  const session = db.sessions.find(s => s.token === token);
  if (!session) return null;

  if (new Date(session.expiresAt) < new Date()) {
    db.sessions = db.sessions.filter(s => s.token !== token);
    writeDb(db);
    return null;
  }

  return db.users.find(u => u.id === session.userId) || null;
}

export function deleteSession(token: string): void {
  const db = readDb();
  db.sessions = db.sessions.filter(s => s.token !== token);
  writeDb(db);
}

// ================= PROGRESS OPERATIONS =================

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
