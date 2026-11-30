'use client';
import { useState, useEffect, useRef } from 'react';
import { LogIn, Sparkles, Database, CheckCircle2, User, ExternalLink } from 'lucide-react';
import {
  isSupabaseConfigured,
  signInWithGoogleSupabase,
  signOutSupabase,
  getSupabaseUser,
  saveProgressToSupabase,
  loadProgressFromSupabase
} from '@/lib/supabase';
import { loadProgress, saveProgress } from '@/lib/storage';

interface GoogleLoginButtonProps {
  onSuccess?: (user: any) => void;
  className?: string;
}

const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
  '470306357068-uc5oopbt9c00s8s80mfc1t0h3bhvcfrg.apps.googleusercontent.com';

export default function GoogleLoginButton({ onSuccess, className = '' }: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; avatar: string; provider: string } | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  // Check Supabase or Server Session on mount
  useEffect(() => {
    async function checkAuth() {
      // 1. Try Supabase Native Auth
      if (isSupabaseConfigured()) {
        const supaUser = await getSupabaseUser();
        if (supaUser) {
          const profile = {
            name: supaUser.user_metadata?.full_name || supaUser.email?.split('@')[0] || 'User',
            email: supaUser.email || '',
            avatar: supaUser.user_metadata?.avatar_url || 'https://lh3.googleusercontent.com/a/default-user',
            provider: 'Google (Supabase)',
          };
          setUser(profile);

          const remoteProgress = await loadProgressFromSupabase(supaUser.id);
          if (remoteProgress) {
            saveProgress(remoteProgress);
            if (onSuccess) onSuccess(profile);
          }
          return;
        }
      }

      // 2. Check local/server API session
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser({
            name: data.user.name,
            email: data.user.email,
            avatar: data.user.avatar,
            provider: 'Google',
          });
          if (onSuccess) onSuccess(data.user);
        }
      } catch {}
    }

    checkAuth();
  }, [onSuccess]);

  // Load Google Identity Services (GSI) script for 1-click real Google Login
  useEffect(() => {
    if (typeof window === 'undefined' || user) return;

    const scriptId = 'google-gsi-client';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => initGoogleGSI();
      document.body.appendChild(script);
    } else {
      initGoogleGSI();
    }

    function initGoogleGSI() {
      if (!(window as any).google?.accounts?.id) return;

      try {
        (window as any).google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
        });
      } catch (err) {
        console.warn('Google GSI init warning:', err);
      }
    }
  }, [user]);

  // Handle Google Token from official Google popup
  const handleGoogleCredentialResponse = async (response: any) => {
    if (!response.credential) return;
    setLoading(true);

    try {
      // Decode JWT payload
      const base64Url = response.credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const googleProfile = JSON.parse(jsonPayload);

      const clientProgress = loadProgress();

      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleId: googleProfile.sub,
          name: googleProfile.name,
          email: googleProfile.email,
          avatar: googleProfile.picture || 'https://lh3.googleusercontent.com/a/default-user',
          clientProgress,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success && data.user) {
        const u = {
          name: data.user.name,
          email: data.user.email,
          avatar: data.user.avatar,
          provider: 'Google Verified',
        };
        setUser(u);
        if (onSuccess) onSuccess(u);
      }
    } catch (err) {
      setLoading(false);
      console.error('Google token decode failed:', err);
    }
  };

  const handleManualGoogleClick = async () => {
    setLoading(true);

    // 1. Try Google Identity Prompt
    if ((window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            // Fallback to Supabase OAuth or 1-Click
            fallbackAuth();
          }
        });
        setLoading(false);
        return;
      } catch (e) {
        fallbackAuth();
        return;
      }
    }

    fallbackAuth();
  };

  const fallbackAuth = async () => {
    // If Supabase configured:
    if (isSupabaseConfigured()) {
      const res = await signInWithGoogleSupabase();
      if (!res.error) return;
    }

    // 1-Click login prompt
    const email = prompt('Enter Google Account Email:', 'developer@gmail.com') || 'developer@gmail.com';
    const name = email.split('@')[0];
    const clientProgress = loadProgress();

    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        googleId: `google_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
        clientProgress,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success && data.user) {
      const u = {
        name: data.user.name,
        email: data.user.email,
        avatar: data.user.avatar,
        provider: 'Google',
      };
      setUser(u);
      if (onSuccess) onSuccess(u);
    }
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
      <div className={`flex items-center gap-2.5 bg-[#0a1628] border border-cyan-500/40 rounded-xl px-3 py-1.5 text-xs font-mono shadow-md ${className}`}>
        <img
          src={user.avatar}
          alt={user.name}
          className="w-5 h-5 rounded-full border border-cyan-400"
          onError={(e) => { (e.target as any).src = 'https://lh3.googleusercontent.com/a/default-user'; }}
        />
        <div className="flex flex-col text-left">
          <span className="font-bold text-white flex items-center gap-1">
            <span>{user.name}</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1 py-0.2 rounded border border-emerald-500/30">
              {user.provider}
            </span>
          </span>
          <span className="text-[10px] text-gray-400 truncate max-w-[120px]">{user.email}</span>
        </div>
        <button
          onClick={handleLogout}
          className="text-gray-500 hover:text-red-400 text-[10px] ml-1 underline transition-colors"
          title="Sign Out"
        >
          Exit
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center">
      <div ref={googleBtnRef} className="hidden" />
      <button
        onClick={handleManualGoogleClick}
        disabled={loading}
        className={`flex items-center gap-2.5 bg-white hover:bg-gray-100 text-gray-800 font-semibold px-4 py-2 rounded-xl text-xs font-sans transition-all shadow-md active:scale-95 border border-gray-300 ${className}`}
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
        <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
      </button>
    </div>
  );
}
