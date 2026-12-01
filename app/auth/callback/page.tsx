'use client';
import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let active = true;

    async function completeAuth() {
      const nextParam = searchParams.get('next') || '/dashboard';
      const safeNext =
        nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard';

      const code = searchParams.get('code');
      const supabase = getSupabase();

      if (supabase && code) {
        try {
          await supabase.auth.exchangeCodeForSession(code);
        } catch {}
      } else if (supabase) {
        try {
          await supabase.auth.getSession();
        } catch {}
      }

      if (active) {
        router.replace(safeNext);
      }
    }

    completeAuth();
    return () => {
      active = false;
    };
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#050d1a] flex flex-col items-center justify-center font-mono text-cyan-400 gap-3">
      <div className="w-7 h-7 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs text-gray-300">Completing Google Sign-In...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050d1a] flex items-center justify-center font-mono text-cyan-400 text-xs">
          Signing in...
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
