'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { LogOut, Cloud, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  isSupabaseConfigured,
  getSupabase,
  signInWithGoogleSupabase,
  signOutSupabase,
  getSupabaseUser,
  loadProgressFromSupabase,
} from '@/lib/supabase';
import { loadProgress, normalizeProgress, saveProgress } from '@/lib/storage';

interface GoogleLoginButtonProps {
  onSuccess?: (user: any) => void;
  className?: string;
  compact?: boolean;
  ctaLabel?: string;
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  '470306357068-uc5oopbt9c00s8s80mfc1t0h3bhvcfrg.apps.googleusercontent.com';

export default function GoogleLoginButton({
  onSuccess,
  className = '',
  compact = false,
  ctaLabel = 'Save Levels',
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<{
    name: string;
    email: string;
    avatar: string;
    provider: string;
  } | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    async function checkAuth() {
      if (isSupabaseConfigured()) {
        const supaUser = await getSupabaseUser();
        if (supaUser && active) {
          const profile = {
            name: supaUser.user_metadata?.full_name || supaUser.email?.split('@')[0] || 'User',
            email: supaUser.email || '',
            avatar: supaUser.user_metadata?.avatar_url || 'https://lh3.googleusercontent.com/a/default-user',
            provider: 'Saved',
          };
          setUser(profile);

          // Verify admin privilege cleanly with server
          try {
            const supabase = getSupabase();
            const sessionRes = await supabase?.auth.getSession();
            const token = sessionRes?.data?.session?.access_token;
            if (token) {
              const meRes = await fetch('/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` },
              });
              const meData = await meRes.json();
              if (active && meData.isAdmin) setIsAdmin(true);
            }
          } catch {}

          const remoteProgress = await loadProgressFromSupabase(supaUser.id);
          if (remoteProgress) {
            saveProgress(normalizeProgress(remoteProgress));
            onSuccess?.(profile);
          }
          return;
        }
      }

      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.authenticated && data.user && active) {
          setUser({
            name: data.user.name,
            email: data.user.email,
            avatar: data.user.avatar,
            provider: 'Synced',
          });
          setIsAdmin(Boolean(data.isAdmin));
          if (data.progress) {
            saveProgress(normalizeProgress(data.progress));
          }
          onSuccess?.(data.user);
        }
      } catch {}
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, [onSuccess]);

  useEffect(() => {
    if (typeof window === 'undefined' || user) return;

    const handleCredential = async (response: { credential?: string }) => {
      if (!response.credential) return;
      setLoading(true);
      setAuthError('');

      try {
        const clientProgress = loadProgress();
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            credential: response.credential,
            clientProgress,
          }),
        });

        const data = await res.json();
        setLoading(false);

        if (data.success && data.user) {
          if (data.progress) {
            saveProgress(normalizeProgress(data.progress));
          }
          const u = {
            name: data.user.name,
            email: data.user.email,
            avatar: data.user.avatar,
            provider: 'Synced',
          };
          setUser(u);
          setIsAdmin(Boolean(data.isAdmin));
          onSuccess?.(u);
        } else {
          setAuthError(data.error || 'Authentication failed');
        }
      } catch {
        setLoading(false);
        setAuthError('Network error during sign-in');
      }
    };

    const initGoogleGSI = () => {
      if (!(window as any).google?.accounts?.id) return;
      try {
        (window as any).google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredential,
        });
      } catch {}
    };

    const scriptId = 'google-gsi-client';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogleGSI;
      document.body.appendChild(script);
    } else {
      initGoogleGSI();
    }
  }, [user, onSuccess]);

  const handleManualGoogleClick = async () => {
    setLoading(true);
    setAuthError('');

    if (isSupabaseConfigured()) {
      const nextPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : '/dashboard';
      const res = await signInWithGoogleSupabase(nextPath);
      if (!res.error) return;
    }

    if ((window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            setLoading(false);
            setAuthError('Enable Google popup to sync levels.');
          }
        });
        return;
      } catch {}
    }

    setLoading(false);
    setAuthError('Google OAuth popup unavailable.');
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      await signOutSupabase();
    }
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    window.location.reload();
  };

  if (user) {
    return (
      <div
        className={`flex items-center gap-2 bg-[#0a1628] border border-emerald-500/40 rounded-xl px-2 sm:px-2.5 py-1 text-xs font-mono shadow-sm ${className}`}
      >
        <img
          src={user.avatar}
          alt={user.name}
          className="w-5 h-5 rounded-full border border-emerald-400 shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://lh3.googleusercontent.com/a/default-user';
          }}
        />
        <div className="hidden md:flex flex-col text-left">
          <span className="font-bold text-white leading-tight truncate max-w-[90px]">{user.name}</span>
          <span className="text-[9px] text-emerald-400 leading-tight flex items-center gap-0.5">
            <CheckCircle2 size={9} /> Levels Saved
          </span>
        </div>
        {isAdmin && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-purple-600/30 border border-purple-400/50 text-purple-200 hover:bg-purple-600/50 text-[10px] font-bold transition-colors"
            title="Open Admin Dashboard"
          >
            <ShieldCheck size={11} />
            <span>Admin</span>
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="text-gray-400 hover:text-rose-400 p-1 rounded transition-colors"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={13} />
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-end relative">
      <div ref={googleBtnRef} className="hidden" />
      <button
        onClick={handleManualGoogleClick}
        disabled={loading}
        aria-label="Sign in with Google to save your game levels"
        title="Sign in with Google to save your XP and game levels across devices"
        className={`flex items-center gap-1.5 sm:gap-2 bg-white hover:bg-gray-100 text-gray-900 font-semibold px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-sans transition-all shadow-sm active:scale-95 border border-gray-300 disabled:opacity-60 whitespace-nowrap ${className}`}
      >
        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
        {compact ? (
          <span className="inline-flex items-center gap-1">
            <Cloud size={11} className="text-blue-600 hidden sm:inline" />
            <span>{loading ? 'Saving...' : ctaLabel}</span>
          </span>
        ) : (
          <span>{loading ? 'Connecting...' : `${ctaLabel} (Google)`}</span>
        )}
      </button>
      {authError && (
        <span
          className="absolute right-0 top-full mt-1 whitespace-nowrap bg-rose-950 border border-rose-500/40 text-rose-200 text-[10px] px-2 py-0.5 rounded-lg font-mono z-50"
          role="alert"
        >
          {authError}
        </span>
      )}
    </div>
  );
}
