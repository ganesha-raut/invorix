'use client';
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Zap,
  Flame,
  Trophy,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Brain,
  Target,
  CheckCircle2,
  XCircle,
  Calendar,
  Award,
  Clock,
  BarChart3,
  Crown,
} from 'lucide-react';
import {
  loadProgress,
  resetProgress,
  ALL_LANGUAGES,
  normalizeProgress,
  getTodayDateKey,
} from '@/lib/storage';
import { getPlayerRank } from '@/lib/progress';
import { DomainTrack, Language, PlayerProgress } from '@/types/game';
import { getLanguageIcon, getLanguageName } from '@/lib/game-engine';
import { IT_TRACKS } from '@/lib/track-engine';
import { achievements } from '@/data/achievements';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import ThemeToggle from '@/components/ThemeToggle';
import GoogleLoginButton from '@/components/GoogleLoginButton';

interface LeaderboardRow {
  position: number;
  userId: string;
  name: string;
  avatar: string;
  totalXP: number;
  solvedCount: number;
  streak: number;
  accuracy: number;
  rankTitle: string;
  rankBadge: string;
}

export default function DashboardPage() {
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [activeLang, setActiveLang] = useState<Language>('python');
  const [activeTrack, setActiveTrack] = useState<DomainTrack>('dsa');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
    setActiveLang(p.selectedLanguage || 'python');
    setActiveTrack(p.selectedTrack || 'dsa');

    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.progress) {
          const norm = normalizeProgress(d.progress);
          setProgress(norm);
        }
      })
      .catch(() => {});

    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.leaderboard)) {
          setLeaderboard(d.leaderboard);
        }
      })
      .catch(() => {})
      .finally(() => setLeaderboardLoading(false));
  }, []);

  // Compute all real metrics cleanly
  const metrics = useMemo(() => {
    if (!progress) return null;

    const solvedFromIds = progress.solvedChallengeIds?.length || 0;
    const solvedFromTracks = Object.values(progress.trackProgress || {}).reduce(
      (sum, tp) => sum + (tp.completedLevels?.length || 0),
      0
    );
    const solvedFromLangs = Object.values(progress.languages || {}).reduce(
      (sum, lp) => sum + (lp.completedLevels?.length || 0),
      0
    );
    const totalSolved = Math.max(solvedFromIds, solvedFromTracks, solvedFromLangs);

    const totalAttempts = progress.totalAttempts || 0;
    const passedAttempts = progress.passedAttempts || 0;
    const accuracyPct =
      totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

    // Topic / Track completion breakdown
    const trackBreakdown = (Object.keys(IT_TRACKS) as DomainTrack[]).map((tKey) => {
      const meta = IT_TRACKS[tKey];
      const prefix = `${tKey}_`;
      const solvedInTrack = Object.entries(progress.trackProgress || {})
        .filter(([k]) => k.startsWith(prefix))
        .reduce((sum, [, tp]) => sum + (tp.completedLevels?.length || 0), 0);
      const milestoneTarget = 10;
      const pct = Math.min(100, Math.round((solvedInTrack / milestoneTarget) * 100));
      return {
        key: tKey,
        name: meta.shortName,
        solved: solvedInTrack,
        target: milestoneTarget,
        pct,
        color: meta.color,
      };
    });

    // Weekly 7-day real activity bars
    const last7Days: { dateKey: string; label: string; solved: number; xp: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const dateKey = d.toISOString().slice(0, 10);
      const dayStat = progress.dailyActivity?.[dateKey] || { solved: 0, attempts: 0, xp: 0 };
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      last7Days.push({ dateKey, label, solved: dayStat.solved, xp: dayStat.xp });
    }

    // Recommended next challenge based on lowest uncompleted active track
    const sortedByLowest = [...trackBreakdown].sort((a, b) => a.solved - b.solved);
    const recTrack = sortedByLowest[0]?.key || 'dsa';
    const recLang = IT_TRACKS[recTrack].languages.includes(activeLang)
      ? activeLang
      : IT_TRACKS[recTrack].languages[0];
    const recTrackKey = `${recTrack}_${recLang}`;
    const recLevel = progress.trackProgress?.[recTrackKey]?.maxUnlockedLevel || 1;

    // Daily Challenge deterministic assignment from today's date
    const todayKey = getTodayDateKey();
    const daySeed = todayKey.split('-').reduce((a, b) => a + parseInt(b, 10), 0);
    const tracks: DomainTrack[] = ['dsa', 'ai-audit', 'systemdesign', 'datascience'];
    const dailyTrack = tracks[daySeed % tracks.length];
    const dailyCompletedToday =
      progress.dailyChallengeCompleted && progress.dailyChallengeDate === todayKey;

    return {
      totalSolved,
      totalAttempts,
      passedAttempts,
      accuracyPct,
      trackBreakdown,
      last7Days,
      recommended: {
        track: recTrack,
        trackName: IT_TRACKS[recTrack].name,
        lang: recLang,
        level: recLevel,
      },
      dailyChallenge: {
        track: dailyTrack,
        trackName: IT_TRACKS[dailyTrack].shortName,
        completed: dailyCompletedToday,
      },
    };
  }, [progress, activeLang]);

  if (!progress || !metrics) {
    return (
      <div className="min-h-screen bg-[#050d1a] cyber-grid text-gray-100 p-4 pt-24">
        <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
          <div className="h-36 rounded-3xl bg-[#0a1628] border border-gray-800" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-[#0a1628] border border-gray-800" />
            ))}
          </div>
          <div className="h-64 rounded-3xl bg-[#0a1628] border border-gray-800" />
        </div>
      </div>
    );
  }

  const rank = getPlayerRank(progress.totalXP);
  const trackKey = `${activeTrack}_${activeLang}`;
  const activeTrackProg = progress.trackProgress?.[trackKey] || {
    currentLevel: 1,
    maxUnlockedLevel: 1,
    completedLevels: [],
  };

  const handleReset = () => {
    resetProgress();
    const fresh = loadProgress();
    setProgress(fresh);
    setShowResetConfirm(false);
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: fresh }),
    }).catch(() => {});
  };

  const maxWeeklySolved = Math.max(1, ...metrics.last7Days.map((d) => d.solved));

  return (
    <div className="min-h-screen bg-[#050d1a] cyber-grid text-gray-100">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050d1a]/85 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <Logo size="md" showTagline={true} />
          <div className="flex items-center gap-2.5 sm:gap-4 text-xs font-mono">
            <Link
              href="/ai-guide"
              className="hidden md:flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300"
            >
              <Brain size={14} />
              <span>AI Guide</span>
            </Link>
            <ThemeToggle />
            <GoogleLoginButton compact={true} ctaLabel="Save Levels" />
            <Link
              href={`/game?lang=${activeLang}`}
              className="hidden sm:inline-flex bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-md hover:brightness-110 transition-all"
            >
              Open Arena
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 pt-24 pb-16 space-y-6">
        {/* Hero Rank + Recommended Next Challenge */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-gradient-to-br from-purple-900/30 to-cyan-900/20 border border-purple-500/30 rounded-3xl p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-cyan-400/50 shadow-lg shrink-0">
                  <Image src="/logo.jpg" alt="INVARIX" fill className="object-cover" priority />
                </div>
                <div>
                  <p className="text-[11px] uppercase font-mono text-gray-400 tracking-wider">
                    Engineer Rank
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2 mt-0.5">
                    <span>{rank.badge}</span>
                    <span className={rank.color}>{rank.title}</span>
                  </h1>
                </div>
              </div>
              <Trophy size={38} className="text-yellow-400 shrink-0 hidden sm:block" />
            </div>

            {/* 4 Real KPI Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-purple-500/20 font-mono">
              <div className="bg-[#050d1a]/60 rounded-xl p-3 border border-gray-800/80">
                <span className="text-[10px] text-gray-400 uppercase block">Total Solved</span>
                <span className="text-xl font-black text-emerald-400">{metrics.totalSolved}</span>
              </div>
              <div className="bg-[#050d1a]/60 rounded-xl p-3 border border-gray-800/80">
                <span className="text-[10px] text-gray-400 uppercase block">Accuracy</span>
                <span className="text-xl font-black text-cyan-400">
                  {metrics.totalAttempts > 0 ? `${metrics.accuracyPct}%` : '—'}
                </span>
              </div>
              <div className="bg-[#050d1a]/60 rounded-xl p-3 border border-gray-800/80">
                <span className="text-[10px] text-gray-400 uppercase block">Active Streak</span>
                <span className="text-xl font-black text-orange-400">
                  🔥 {progress.globalStreak}
                </span>
              </div>
              <div className="bg-[#050d1a]/60 rounded-xl p-3 border border-gray-800/80">
                <span className="text-[10px] text-gray-400 uppercase block">Total XP</span>
                <span className="text-xl font-black text-yellow-400">{progress.totalXP}</span>
              </div>
            </div>
          </div>

          {/* Recommended Next & Daily Challenge Card */}
          <div className="bg-[#0a1628]/85 border border-cyan-500/30 rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase text-cyan-400 flex items-center gap-1.5">
                  <Target size={14} /> Recommended Next
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                  Lvl {metrics.recommended.level}
                </span>
              </div>
              <h2 className="text-base font-bold text-white">{metrics.recommended.trackName}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Language: <span className="text-purple-300 font-mono">{getLanguageName(metrics.recommended.lang)}</span>
              </p>
            </div>

            <Link
              href={`/game?track=${metrics.recommended.track}&lang=${metrics.recommended.lang}&lvl=${metrics.recommended.level}`}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>Continue Learning</span>
              <ChevronRight size={15} />
            </Link>

            <div className="pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Calendar size={13} className="text-amber-400" />
                Daily Bonus (+50 XP)
              </span>
              {metrics.dailyChallenge.completed ? (
                <span className="text-emerald-400 font-bold">Claimed ✓</span>
              ) : (
                <Link
                  href={`/game?track=${metrics.dailyChallenge.track}&lang=python&lvl=1`}
                  className="text-amber-300 hover:underline font-bold"
                >
                  Play {metrics.dailyChallenge.trackName} →
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Weekly Learning Progress & Topic-Wise Completion */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Topic-wise Completion */}
          <div className="bg-[#0a1628]/80 border border-gray-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
                <BarChart3 size={16} className="text-cyan-400" />
                <span>Topic-Wise Completion</span>
              </h3>
              <span className="text-[11px] font-mono text-gray-400">Target: 10/track</span>
            </div>

            <div className="space-y-3">
              {metrics.trackBreakdown.map((t) => (
                <div key={t.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={`font-bold ${t.color}`}>{t.name}</span>
                    <span className="text-gray-300">
                      {t.solved} / {t.target} ({t.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-900 border border-gray-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${t.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Learning Progress */}
          <div className="bg-[#0a1628]/80 border border-gray-800 rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
                <Sparkles size={16} className="text-amber-400" />
                <span>Weekly Learning Progress</span>
              </h3>
              <span className="text-[11px] font-mono text-amber-300 font-bold">
                Sprint: {progress.weeklyChallengeProgress?.solvedCount || 0}/
                {progress.weeklyChallengeProgress?.target || 5} (+250 XP)
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
              {metrics.last7Days.map((day) => {
                const heightPct = day.solved > 0 ? Math.max(18, Math.round((day.solved / maxWeeklySolved) * 100)) : 8;
                return (
                  <div key={day.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-mono text-cyan-300">
                      {day.solved > 0 ? day.solved : ''}
                    </span>
                    <div
                      title={`${day.dateKey}: ${day.solved} solved, ${day.xp} XP`}
                      className={`w-full rounded-t-lg transition-all ${
                        day.solved > 0
                          ? 'bg-gradient-to-t from-purple-600 to-cyan-400'
                          : 'bg-gray-800/70'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] font-mono text-gray-400">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Track & Language Interactive Roadmap */}
        <div className="bg-[#0a1628]/80 border border-purple-500/20 rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">Interactive Track Roadmap</h3>
              <p className="text-xs text-gray-400">
                Select a domain and language to launch your next unlocked level.
              </p>
            </div>
            <Link
              href={`/game?track=${activeTrack}&lang=${activeLang}&lvl=${activeTrackProg.currentLevel}`}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white px-5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-md"
            >
              <span>Launch Level {activeTrackProg.currentLevel}</span>
              <ChevronRight size={15} />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(IT_TRACKS) as DomainTrack[]).map((tKey) => (
              <button
                key={tKey}
                onClick={() => {
                  setActiveTrack(tKey);
                  if (!IT_TRACKS[tKey].languages.includes(activeLang)) {
                    setActiveLang(IT_TRACKS[tKey].languages[0]);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
                  activeTrack === tKey
                    ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-bold'
                    : 'bg-[#060a14] border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {IT_TRACKS[tKey].shortName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {IT_TRACKS[activeTrack].languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono border flex items-center gap-1.5 ${
                  activeLang === lang
                    ? 'bg-purple-600/30 border-purple-400 text-white font-bold'
                    : 'bg-[#050812] border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <span>{getLanguageIcon(lang)}</span>
                <span>{getLanguageName(lang)}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 font-mono">
            {Array.from({ length: Math.max(10, activeTrackProg.maxUnlockedLevel + 3) }).map((_, i) => {
              const lvl = i + 1;
              const isUnlocked = lvl <= activeTrackProg.maxUnlockedLevel;
              const isCompleted = activeTrackProg.completedLevels.includes(lvl);
              const isCurrent = lvl === activeTrackProg.currentLevel;

              return (
                <Link
                  key={lvl}
                  href={
                    isUnlocked
                      ? `/game?track=${activeTrack}&lang=${activeLang}&lvl=${lvl}`
                      : '#'
                  }
                  aria-disabled={!isUnlocked}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400'
                      : isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : isUnlocked
                      ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20'
                      : 'bg-[#050d1a]/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span className="text-[9px] text-gray-500">LVL</span>
                  <span className="font-bold text-sm">{lvl}</span>
                  <span className="text-[9px] mt-0.5">
                    {isCompleted ? '✓' : isCurrent ? '▶' : isUnlocked ? 'Open' : '🔒'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Personal Achievements + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Personal Achievements */}
          <div className="bg-[#0a1628]/80 border border-gray-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
                <Award size={16} className="text-purple-400" />
                <span>Personal Achievements</span>
              </h3>
              <span className="text-xs font-mono text-purple-300">
                {progress.achievements.length} / {achievements.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {achievements.map((ach) => {
                const unlocked = progress.achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 rounded-xl border flex items-start gap-2.5 transition-all ${
                      unlocked
                        ? 'bg-purple-950/30 border-purple-500/50 text-white'
                        : 'bg-[#050812]/60 border-gray-800/70 text-gray-500 opacity-65'
                    }`}
                  >
                    <span className="text-xl shrink-0">{ach.icon}</span>
                    <div>
                      <div className="font-mono text-xs font-bold flex items-center gap-1.5">
                        <span>{ach.title}</span>
                        {unlocked && <CheckCircle2 size={12} className="text-emerald-400" />}
                      </div>
                      <p className="text-[11px] text-gray-400 leading-snug mt-0.5">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="bg-[#0a1628]/80 border border-gray-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
              <Clock size={16} className="text-cyan-400" />
              <span>Recent Activity</span>
            </h3>

            {progress.recentActivity && progress.recentActivity.length > 0 ? (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {progress.recentActivity.slice(0, 10).map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-[#050812] border border-gray-800 flex items-center justify-between gap-2 text-xs font-mono"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {act.passed ? (
                        <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle size={15} className="text-rose-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-white font-bold truncate">{act.title}</div>
                        <div className="text-[10px] text-gray-400">
                          {act.track.toUpperCase()} · {getLanguageName(act.language)} · Lvl {act.level}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-[11px] font-bold block ${
                          act.passed ? 'text-yellow-400' : 'text-rose-400'
                        }`}
                      >
                        {act.passed ? `+${act.xpEarned} XP` : 'Failed'}
                      </span>
                      <span className="text-[9px] text-gray-500">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-[#050812] border border-gray-800 text-center space-y-2">
                <p className="text-xs text-gray-400 font-mono">
                  No submissions recorded yet. Complete your first challenge in the Arena!
                </p>
                <Link
                  href="/game?track=dsa&lang=python&lvl=1"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:underline font-bold"
                >
                  <span>Start Level 1 Now</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Global Leaderboard */}
        <div className="bg-[#0a1628]/80 border border-amber-500/20 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
              <Crown size={16} className="text-amber-400" />
              <span>INVARIX Leaderboard</span>
            </h3>
            <span className="text-[11px] font-mono text-gray-400">Real Registered Engineers</span>
          </div>

          {leaderboardLoading ? (
            <div className="h-24 rounded-xl bg-[#050812] animate-pulse" />
          ) : leaderboard.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[10px] uppercase">
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">Engineer</th>
                    <th className="py-2 px-2">Rank</th>
                    <th className="py-2 px-2">Solved</th>
                    <th className="py-2 px-2">Accuracy</th>
                    <th className="py-2 px-2 text-right">XP</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row) => (
                    <tr key={row.userId} className="border-b border-gray-900/80 hover:bg-gray-900/40">
                      <td className="py-2.5 px-2 font-bold text-amber-400">#{row.position}</td>
                      <td className="py-2.5 px-2 text-white font-bold">{row.name}</td>
                      <td className="py-2.5 px-2 text-gray-300">
                        {row.rankBadge} {row.rankTitle}
                      </td>
                      <td className="py-2.5 px-2 text-emerald-400">{row.solvedCount}</td>
                      <td className="py-2.5 px-2 text-cyan-300">{row.accuracy}%</td>
                      <td className="py-2.5 px-2 text-right text-yellow-400 font-bold">
                        {row.totalXP} XP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs font-mono text-gray-400">
              Sign in and submit solutions to appear on the verified database leaderboard.
            </p>
          )}
        </div>

        {/* Non-intrusive Ad Placement */}
        <AdSlot slotId="dashboard-bottom-banner" size="banner" />

        {/* Footer Controls */}
        <div className="border-t border-gray-800/80 pt-6 flex items-center justify-between flex-wrap gap-4">
          <Link href="/" className="text-xs font-mono text-gray-400 hover:text-white transition-colors">
            ← Return to Home
          </Link>

          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="text-xs font-mono text-gray-500 hover:text-red-400 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw size={14} />
              <span>Reset Local Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-red-950/40 border border-red-500/40 rounded-xl px-4 py-2">
              <span className="text-xs text-red-300 font-mono">Reset all local progress?</span>
              <button
                onClick={handleReset}
                className="bg-red-600 hover:bg-red-500 text-white text-xs px-3 py-1 rounded font-mono font-bold"
              >
                Confirm Reset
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
      </main>

      <Footer />
    </div>
  );
}
