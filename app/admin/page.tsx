'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  UserCheck,
  UserX,
  Activity,
  RefreshCw,
  Search,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import GoogleLoginButton from '@/components/GoogleLoginButton';
import Footer from '@/components/Footer';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  avatar: string;
  totalXP: number;
  solvedCount: number;
  streak: number;
  selectedTrack: string;
  selectedLanguage: string;
  createdAt: string;
  lastLogin: string;
}

interface AdminGuestRow {
  id: string;
  firstSeen: string;
  lastSeen: string;
  lastPath?: string;
  lastTrack?: string;
  lastLang?: string;
  solvedCount: number;
}

interface AdminStatsPayload {
  admin: { name: string | null; email: string; avatar: string | null };
  summary: {
    totalUsers: number;
    googleUsers: number;
    guestUsers: number;
    activeLast24h: number;
    totalSolvedPlatform: number;
  };
  users: AdminUserRow[];
  recentGuests: AdminGuestRow[];
}

export default function AdminDashboardPage() {
  const [status, setStatus] = useState<'checking' | 'notfound' | 'ready'>('checking');
  const [data, setData] = useState<AdminStatsPayload | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadAdminStats = useCallback(async () => {
    setRefreshing(true);
    try {
      const headers: Record<string, string> = {};
      if (isSupabaseConfigured()) {
        const supabase = getSupabase();
        const sessionRes = await supabase?.auth.getSession();
        const accessToken = sessionRes?.data?.session?.access_token;
        if (accessToken) {
          headers.Authorization = `Bearer ${accessToken}`;
        }
      }

      const res = await fetch('/api/admin/stats', { headers, cache: 'no-store' });
      if (!res.ok) {
        setStatus('notfound');
        setData(null);
        return;
      }

      const payload = (await res.json()) as AdminStatsPayload;
      setData(payload);
      setStatus('ready');
    } catch {
      setStatus('notfound');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAdminStats();
  }, [loadAdminStats]);

  // Neutral minimal hold during auth check so nothing flashes to unauthorized users
  if (status === 'checking') {
    return <div className="min-h-screen bg-[#050d1a]" />;
  }

  // Show standard 404 Not Found to every non-admin / unauthenticated visitor
  if (status === 'notfound' || !data) {
    return (
      <div className="min-h-screen bg-[#050d1a] text-gray-100 flex flex-col items-center justify-center px-4 text-center font-sans">
        <div className="flex items-center gap-5">
          <h1 className="text-3xl font-bold pr-5 border-r border-gray-700 text-white">404</h1>
          <p className="text-sm text-gray-400">This page could not be found.</p>
        </div>
        <Link
          href="/"
          className="mt-8 text-xs font-mono text-cyan-400 hover:underline"
        >
          ← Return to Home
        </Link>
      </div>
    );
  }

  const filteredGoogleUsers = data.users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#050d1a] cyber-grid text-gray-100 flex flex-col">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 bg-[#050d1a]/90 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Logo size="md" showTagline={false} />
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-500/40 text-purple-300 text-[11px] font-mono font-bold">
              <ShieldCheck size={12} /> ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-mono">
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Dashboard</span>
            </Link>
            <ThemeToggle />
            <GoogleLoginButton compact={true} ctaLabel="Account" />
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 space-y-6">
        {/* Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0a1628] border border-purple-500/30 rounded-3xl p-5 sm:p-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 font-bold mb-1">
              <CheckCircle2 size={13} />
              <span>Verified Admin: {data.admin.email}</span>
            </div>
            <h1 className="text-2xl font-black text-white">INVARIX Admin Overview</h1>
            <p className="text-xs text-gray-400">
              Live user breakdown across Google accounts and anonymous guest sessions.
            </p>
          </div>

          <button
            onClick={loadAdminStats}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs transition-all disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-mono">
          <div className="bg-[#0a1628] border border-cyan-500/30 rounded-2xl p-4">
            <div className="flex items-center justify-between text-gray-400 text-[11px] mb-2">
              <span>TOTAL USERS</span>
              <Users size={15} className="text-cyan-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {data.summary.totalUsers}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Google + Guest combined</p>
          </div>

          <div className="bg-[#0a1628] border border-emerald-500/30 rounded-2xl p-4">
            <div className="flex items-center justify-between text-gray-400 text-[11px] mb-2">
              <span>GOOGLE LOGIN USERS</span>
              <UserCheck size={15} className="text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">
              {data.summary.googleUsers}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Verified Google accounts</p>
          </div>

          <div className="bg-[#0a1628] border border-amber-500/30 rounded-2xl p-4">
            <div className="flex items-center justify-between text-gray-400 text-[11px] mb-2">
              <span>GUEST USERS</span>
              <UserX size={15} className="text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-400">
              {data.summary.guestUsers}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Anonymous browser visitors</p>
          </div>

          <div className="bg-[#0a1628] border border-purple-500/30 rounded-2xl p-4">
            <div className="flex items-center justify-between text-gray-400 text-[11px] mb-2">
              <span>ACTIVE (24H)</span>
              <Activity size={15} className="text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-purple-300">
              {data.summary.activeLast24h}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">
              {data.summary.totalSolvedPlatform} total solves recorded
            </p>
          </div>
        </div>

        {/* Google Login Users Table */}
        <div className="bg-[#0a1628] border border-gray-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
              <UserCheck size={16} className="text-emerald-400" />
              <span>Google Login Users ({data.users.length})</span>
            </h2>

            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or email..."
                className="w-full bg-[#050812] border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {filteredGoogleUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[10px] uppercase">
                    <th className="py-2 px-2">User</th>
                    <th className="py-2 px-2">Email</th>
                    <th className="py-2 px-2">Solved</th>
                    <th className="py-2 px-2">XP</th>
                    <th className="py-2 px-2">Last Login</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGoogleUsers.map((u) => (
                    <tr key={u.id} className="border-b border-gray-900/70 hover:bg-gray-900/40">
                      <td className="py-2.5 px-2 font-bold text-white flex items-center gap-2">
                        <img
                          src={u.avatar}
                          alt={u.name}
                          className="w-5 h-5 rounded-full border border-cyan-500/40 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://lh3.googleusercontent.com/a/default-user';
                          }}
                        />
                        <span className="truncate max-w-[140px]">{u.name}</span>
                      </td>
                      <td className="py-2.5 px-2 text-cyan-300">{u.email}</td>
                      <td className="py-2.5 px-2 text-emerald-400 font-bold">{u.solvedCount}</td>
                      <td className="py-2.5 px-2 text-yellow-400">{u.totalXP}</td>
                      <td className="py-2.5 px-2 text-gray-400">
                        {new Date(u.lastLogin).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs font-mono text-gray-500 py-4">No matching Google users found.</p>
          )}
        </div>

        {/* Guest Sessions Table */}
        <div className="bg-[#0a1628] border border-gray-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
            <UserX size={16} className="text-amber-400" />
            <span>Recent Guest Sessions ({data.recentGuests.length})</span>
          </h2>

          {data.recentGuests.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[10px] uppercase">
                    <th className="py-2 px-2">Guest ID</th>
                    <th className="py-2 px-2">Last Page</th>
                    <th className="py-2 px-2">Track / Lang</th>
                    <th className="py-2 px-2">Solved</th>
                    <th className="py-2 px-2">Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentGuests.map((g) => (
                    <tr key={g.id} className="border-b border-gray-900/70">
                      <td className="py-2 px-2 text-amber-300">{g.id.slice(0, 14)}…</td>
                      <td className="py-2 px-2 text-gray-300">{g.lastPath || '/'}</td>
                      <td className="py-2 px-2 text-cyan-300">
                        {g.lastTrack || '—'} / {g.lastLang || '—'}
                      </td>
                      <td className="py-2 px-2 text-emerald-400">{g.solvedCount}</td>
                      <td className="py-2 px-2 text-gray-400">
                        {new Date(g.lastSeen).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs font-mono text-gray-500 py-2">
              No anonymous guest sessions recorded yet.
            </p>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
