import { UserProfile, PlayerProgress } from '@/types/game';
import { loadProgress, saveProgress, defaultProgress } from './storage';

const USERS_KEY = 'invarix_registered_users';
const CURRENT_SESSION_KEY = 'invarix_current_session';

export function getRegisteredUsers(): UserProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getCurrentUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CURRENT_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loginUser(username: string): { success: boolean; user: UserProfile; message: string } {
  const cleanUsername = username.trim();
  if (!cleanUsername) {
    return { success: false, user: null as any, message: 'Username cannot be empty.' };
  }

  const users = getRegisteredUsers();
  let user = users.find(u => u.username.toLowerCase() === cleanUsername.toLowerCase());

  if (!user) {
    // Auto-create or register new user account
    user = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      username: cleanUsername,
      email: `${cleanUsername.toLowerCase()}@invarix.dev`,
      avatar: ['⚡', '🚀', '🧠', '💻', '🛡️', '🎯'][Math.floor(Math.random() * 6)],
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
    users.push(user);
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {}
  } else {
    user.lastLogin = new Date().toISOString();
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {}
  }

  // Set active session
  try {
    localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(user));
  } catch {}

  // Migrate or sync progress to this user account
  const currentProg = loadProgress();
  const userProgressKey = `codeverse_user_data_${user.id}`;
  const existingUserData = localStorage.getItem(userProgressKey);

  if (existingUserData) {
    // Load their cloud-saved progress
    try {
      const parsed = JSON.parse(existingUserData);
      saveProgress({ ...parsed, userId: user.id });
    } catch {}
  } else {
    // Save current progress under their new user profile
    const linkedProg: PlayerProgress = { ...currentProg, userId: user.id };
    saveProgress(linkedProg);
    try {
      localStorage.setItem(userProgressKey, JSON.stringify(linkedProg));
    } catch {}
  }

  return { success: true, user, message: `Welcome back, ${user.username}! Your progress is synced.` };
}

export function logoutUser(): void {
  if (typeof window === 'undefined') return;
  // Backup user data first
  const currentUser = getCurrentUser();
  if (currentUser) {
    const prog = loadProgress();
    try {
      localStorage.setItem(`codeverse_user_data_${currentUser.id}`, JSON.stringify(prog));
    } catch {}
  }
  localStorage.removeItem(CURRENT_SESSION_KEY);
}
