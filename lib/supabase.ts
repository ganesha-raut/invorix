import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PlayerProgress } from '@/types/game';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project.supabase.co' &&
    !supabaseUrl.includes('placeholder')
  );
};

// Client instance (memoized)
let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    });
  }
  return supabaseInstance;
}

/**
 * Sign in using Supabase Native Google OAuth
 */
export async function signInWithGoogleSupabase(nextPath = '/dashboard'): Promise<{ error?: any; url?: string }> {
  const supabase = getSupabase();
  if (!supabase) {
    return { error: 'Supabase is not configured yet. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.' };
  }

  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';
  const redirectUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
    : 'http://localhost:3000/auth/callback';

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) return { error: error.message };
  if (data?.url) {
    window.location.href = data.url;
    return { url: data.url };
  }
  return {};
}

/**
 * Sign out from Supabase Auth
 */
export async function signOutSupabase(): Promise<void> {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

/**
 * Fetch current authenticated user from Supabase
 */
export async function getSupabaseUser() {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

/**
 * Save user game progress into Supabase database table `game_progress`
 */
export async function saveProgressToSupabase(userId: string, progress: PlayerProgress): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from('game_progress')
      .upsert({
        user_id: userId,
        progress_data: progress,
        total_xp: progress.totalXP,
        coins: progress.coins,
        global_streak: progress.globalStreak,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('Supabase Save Error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Failed to sync to Supabase:', err);
    return false;
  }
}

/**
 * Load user game progress from Supabase table `game_progress`
 */
export async function loadProgressFromSupabase(userId: string): Promise<PlayerProgress | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('game_progress')
      .select('progress_data')
      .eq('user_id', userId)
      .single();

    if (error || !data) return null;
    return data.progress_data as PlayerProgress;
  } catch {
    return null;
  }
}
