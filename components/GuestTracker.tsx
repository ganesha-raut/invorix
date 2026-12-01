'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { loadProgress } from '@/lib/storage';
import { getSupabaseUser, isSupabaseConfigured } from '@/lib/supabase';

export default function GuestTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sessionKey = `invarix_ping_${pathname}`;
    if (sessionStorage.getItem(sessionKey)) return;

    let cancelled = false;
    async function ping() {
      let isAuthed = false;
      if (isSupabaseConfigured()) {
        const u = await getSupabaseUser();
        if (u) isAuthed = true;
      }

      if (cancelled) return;
      const prog = loadProgress();
      const solvedCount = prog.solvedChallengeIds?.length || 0;

      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: pathname,
          track: prog.selectedTrack || 'dsa',
          lang: prog.selectedLanguage || 'python',
          solvedCount,
          isAuthenticated: isAuthed,
        }),
      })
        .then(() => {
          sessionStorage.setItem(sessionKey, '1');
        })
        .catch(() => {});
    }

    ping();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
