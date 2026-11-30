'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Zap, Flame, Trophy, ChevronRight,
  Code2, Target, RotateCcw, Play,
  Sparkles, Award, AlertTriangle, ShieldCheck,
  Brain, User, Database, BookOpen
} from 'lucide-react';
import { loadProgress, resetProgress, ALL_LANGUAGES } from '@/lib/storage';
import { getPlayerRank } from '@/lib/progress';
import { Language, PlayerProgress } from '@/types/game';
import { getLanguageIcon, getLanguageName } from '@/lib/game-engine';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';

export default function DashboardPage() {
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [activeLang, setActiveLang] = useState<Language>('python');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
    setActiveLang(p.selectedLanguage || 'python');

    // Fetch synced data from database
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => {
        if (d.progress) {
          setProgress(d.progress);
        }
      })
      .catch(() => {});
  }, []);

  if (!progress) {
    return (
      <div className="min-h-screen bg-[#050d1a] flex items-center justify-center font-mono text-cyan-400">
        Loading Developer Metrics & Database...
      </div>
    );
  }

  const langProg = progress.languages[activeLang];
  const rank = getPlayerRank(progress.totalXP);

  const handleReset = () => {
    resetProgress();
    const fresh = loadProgress();
    setProgress(fresh);
    setShowResetConfirm(false);

    // Reset database state as well
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: fresh }),
    }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#050d1a] cyber-grid text-gray-100">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050d1a]/80 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo size="md" showTagline={true} />
          <div className="flex items-center gap-4 text-xs font-mono">
            <Link href="/ai-guide" className="hidden sm:flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300">
              <Brain size={14} />
              <span>AI Verification Guide</span>
            </Link>
            <span className="text-yellow-400 flex items-center gap-1 font-bold">
              <Zap size={14} /> {progress.totalXP} Total XP
            </span>

            <Link
              href={`/game?lang=${activeLang}`}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md hover:scale-105 transition-transform"
            >
              Play {getLanguageName(activeLang)}
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        {/* Top Ad */}
        <div className="mb-6">
          <AdSlot slotId="dashboard-top-banner" size="banner" />
        </div>

        {/* Global Developer Metric Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="md:col-span-2 bg-gradient-to-br from-purple-900/30 to-cyan-900/20 border border-purple-500/30 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-cyan-400/50 shadow-lg shadow-cyan-950/60 shrink-0">
                  <Image src="/logo.jpg" alt="INVARIX" fill className="object-cover" priority />
                </div>
                <div>
                  <p className="text-xs uppercase font-mono text-gray-400 tracking-wider">Developer Rank & Title</p>
                  <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2 mt-0.5">
                    <span>{rank.badge}</span>
                    <span className={rank.color}>{rank.title}</span>
                  </h2>
                </div>
              </div>
              <Trophy size={42} className="text-yellow-400 shrink-0 hidden sm:block" />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-purple-500/20 font-mono text-xs">
              <div>
                <span className="text-gray-400 block">Total Solved XP:</span>
                <span className="text-lg font-bold text-yellow-400">{progress.totalXP} XP</span>
              </div>
              <div>
                <span className="text-gray-400 block">Coins Collected:</span>
                <span className="text-lg font-bold text-amber-400">🪙 {progress.coins}</span>
              </div>
              <div>
                <span className="text-gray-400 block">Active Win Streak:</span>
                <span className="text-lg font-bold text-orange-400">🔥 {progress.globalStreak}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0a1628]/80 border border-purple-500/20 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase mb-2">
                <Database size={16} />
                <span>Database & Cloud Sync Active</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-3">
                Your progress is synced with Supabase and your Google profile. Access your levels on any device.
              </p>
              <Link href="/ai-guide" className="text-xs text-cyan-300 font-mono flex items-center gap-1 underline">
                <span>Read AI Verification Playbook</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="pt-4 border-t border-gray-800 text-xs text-amber-300 font-mono flex items-center gap-1.5">
              <AlertTriangle size={14} className="shrink-0" />
              <span>Hint Penalty: Streak resets to 0</span>
            </div>
          </div>
        </div>

        {/* Polyglot Language Hub (All 8 Languages) */}
        <h3 className="text-base font-bold font-mono text-gray-300 mb-3 uppercase tracking-wider">
          Select Programming Language (8 Languages):
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {ALL_LANGUAGES.map((lang) => {
            const p = progress.languages[lang];
            const isSelected = activeLang === lang;
            return (
              <div
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-purple-950/50 border-cyan-400/80 shadow-lg scale-[1.02]'
                    : 'bg-[#0a1628]/60 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{getLanguageIcon(lang)}</span>
                  <span className="text-[10px] font-mono text-cyan-400">
                    Lvl {p?.currentLevel || 1}
                  </span>
                </div>
                <h4 className="font-bold text-white text-xs capitalize">{getLanguageName(lang)}</h4>
                <div className="mt-2 text-[11px] font-mono text-gray-400 flex items-center justify-between">
                  <span>XP: {p?.totalXP || 0}</span>
                  <span className="text-orange-400">🔥 {p?.streak || 0}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Language Infinite Roadmap */}
        <div className="bg-[#0a1628]/80 border border-purple-500/20 rounded-3xl p-6 sm:p-8 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>{getLanguageIcon(activeLang)}</span>
                <span>{getLanguageName(activeLang)} Infinite Roadmap</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                As you advance, prompt engineering constraints and manual verification scenarios scale in complexity.
              </p>
            </div>

            <Link href={`/game?lang=${activeLang}&lvl=${langProg?.currentLevel || 1}`}>
              <button className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white px-6 py-2.5 rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-lg">
                <span>Play Active Level (Lvl {langProg?.currentLevel || 1})</span>
                <ChevronRight size={16} />
              </button>
            </Link>
          </div>

          {/* Quick Level Grid */}
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 font-mono">
            {Array.from({ length: Math.max(20, (langProg?.maxUnlockedLevel || 1) + 4) }).map((_, i) => {
              const lvl = i + 1;
              const isUnlocked = lvl <= (langProg?.maxUnlockedLevel || 1);
              const isCompleted = langProg?.completedLevels?.includes(lvl);
              const isCurrent = lvl === (langProg?.currentLevel || 1);

              return (
                <Link
                  key={lvl}
                  href={isUnlocked ? `/game?lang=${activeLang}&lvl=${lvl}` : '#'}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md ring-1 ring-cyan-400'
                      : isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : isUnlocked
                      ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20'
                      : 'bg-[#050d1a]/50 border-gray-800 text-gray-700 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span className="text-[10px] text-gray-500">LVL</span>
                  <span className="font-bold text-sm">{lvl}</span>
                  <span className="text-[9px] mt-0.5">
                    {isCurrent ? '▶' : isCompleted ? '✓' : isUnlocked ? '🔓' : '🔒'}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="text-xs text-gray-500 font-mono mt-4 text-center">
            ... and endless infinite (∞) levels computed ahead!
          </p>
        </div>

        {/* Reset / Account Actions */}
        <div className="border-t border-gray-800/80 pt-6 flex items-center justify-between flex-wrap gap-4">
          <Link href="/">
            <button className="text-xs font-mono text-gray-400 hover:text-white transition-colors">
              ← Return to Main Page
            </button>
          </Link>

          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs font-mono text-gray-500 hover:text-red-400 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw size={14} />
              <span>Reset Game Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-red-950/40 border border-red-500/40 rounded-xl px-4 py-2">
              <span className="text-xs text-red-300 font-mono">Are you sure you want to reset all database progress?</span>
              <button
                onClick={handleReset}
                className="bg-red-600 hover:bg-red-500 text-white text-xs px-3 py-1 rounded font-mono font-bold"
              >
                Yes, Reset All
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="text-gray-400 hover:text-white text-xs font-mono"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Global Attractive Cyberpunk Footer */}
      <Footer />
    </div>
  );
}
