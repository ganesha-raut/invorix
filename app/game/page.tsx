'use client';
import { useEffect, useState, useCallback, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Check,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Home,
  Trophy,
  XCircle,
  Terminal,
  Code2,
  Zap,
  Flame,
  SlidersHorizontal,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Eye,
  BookOpen,
  PenTool,
  Brain,
  Bug,
  Sparkles,
  AlertTriangle,
  DollarSign,
  Lock,
  Search,
  GraduationCap,
  X,
  ListFilter,
} from 'lucide-react';
import {
  Language,
  PlayerProgress,
  DomainTrack,
  LeetCodeChallenge,
  DifficultyLevel,
} from '@/types/game';
import { getTrackChallenge, getChallengeCatalog, IT_TRACKS } from '@/lib/track-engine';
import { loadProgress, saveProgress, ALL_LANGUAGES } from '@/lib/storage';
import { applyInfiniteLevelResult, applyAiAuditReward } from '@/lib/progress';
import { getLanguageIcon, getLanguageName } from '@/lib/game-engine';
import { evaluateUserCode, EvaluationResult } from '@/lib/code-evaluator';
import AdSlot from '@/components/AdSlot';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import GoogleLoginButton from '@/components/GoogleLoginButton';
import CodeEditor from '@/components/CodeEditor';
import NotebookScratchpad from '@/components/NotebookScratchpad';
import VisualPointerSimulator from '@/components/VisualPointerSimulator';
import BreakTheAiHunter from '@/components/BreakTheAiHunter';
import CloudCostSimulator from '@/components/CloudCostSimulator';

type LeftTab = 'problem' | 'learn' | 'thinking' | 'simulator' | 'ai-inspector' | 'cloud-cost';

function GameContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedTrack, setSelectedTrack] = useState<DomainTrack>('dsa');
  const [selectedLang, setSelectedLang] = useState<Language>('python');
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [challenge, setChallenge] = useState<LeetCodeChallenge | null>(null);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);

  const [activeTab, setActiveTab] = useState<LeftTab>('problem');
  const [mobileTab, setMobileTab] = useState<'problem' | 'editor'>('problem');

  const [userCode, setUserCode] = useState<string>('');
  const [showSolution, setShowSolution] = useState<boolean>(false);

  // Knowledge Check quiz state inside Learn tab
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  // Problem Browser Drawer (Search + Filter)
  const [showCatalogModal, setShowCatalogModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');

  // Test Runner State
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState<number>(0);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [showVerdictModal, setShowVerdictModal] = useState<boolean>(false);
  const [isFinalAccepted, setIsFinalAccepted] = useState<boolean>(false);

  // Utilities
  const [showNotebook, setShowNotebook] = useState<boolean>(false);
  const [showSwitcher, setShowSwitcher] = useState<boolean>(false);
  const [lockNotice, setLockNotice] = useState<string>('');
  const [xpEarned, setXpEarned] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const playSound = useCallback(
    (type: 'correct' | 'wrong' | 'click') => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

        if (type === 'correct') {
          osc.frequency.setValueAtTime(523, ctx.currentTime);
          osc.frequency.setValueAtTime(659, ctx.currentTime + 0.08);
          osc.frequency.setValueAtTime(784, ctx.currentTime + 0.16);
        } else if (type === 'wrong') {
          osc.frequency.setValueAtTime(220, ctx.currentTime);
          osc.frequency.setValueAtTime(170, ctx.currentTime + 0.1);
        } else {
          osc.frequency.setValueAtTime(440, ctx.currentTime);
        }
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch {}
    },
    [soundEnabled]
  );

  // Sync URL params & strict level unlock check
  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    setSoundEnabled(loaded.soundEnabled ?? true);

    const queryTrack = searchParams.get('track') as DomainTrack;
    const initialTrack: DomainTrack =
      queryTrack && IT_TRACKS[queryTrack] ? queryTrack : loaded.selectedTrack || 'dsa';
    setSelectedTrack(initialTrack);

    const validLangs = IT_TRACKS[initialTrack]?.languages || ALL_LANGUAGES;
    const queryLang = searchParams.get('lang') as Language;
    const initialLang =
      queryLang && validLangs.includes(queryLang)
        ? queryLang
        : validLangs.includes(loaded.selectedLanguage)
        ? loaded.selectedLanguage
        : validLangs[0] || 'python';
    setSelectedLang(initialLang);

    const trackKey = `${initialTrack}_${initialLang}`;
    const trackProg = loaded.trackProgress?.[trackKey] || {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      completedLevels: [],
    };

    const maxUnlocked = trackProg.maxUnlockedLevel || 1;
    const queryLevel = parseInt(searchParams.get('lvl') || '0', 10);
    let initialLevel = queryLevel > 0 ? queryLevel : trackProg.currentLevel || 1;

    if (initialLevel > maxUnlocked) {
      initialLevel = maxUnlocked;
      router.replace(`/game?track=${initialTrack}&lang=${initialLang}&lvl=${maxUnlocked}`);
    }
    setCurrentLevel(initialLevel);
  }, [searchParams, router]);

  // Load Challenge
  useEffect(() => {
    if (!selectedTrack || !selectedLang || !currentLevel) return;
    const ch = getTrackChallenge(selectedTrack, selectedLang, currentLevel);
    setChallenge(ch);
    setUserCode(ch.starterCode || ch.codeSnippet || '');
    setShowSolution(false);
    setEvalResult(null);
    setShowVerdictModal(false);
    setIsFinalAccepted(false);
    setActiveTestCaseIndex(0);
    setQuizAnswer(null);
    setActiveTab(selectedTrack === 'ai-audit' ? 'ai-inspector' : 'problem');
  }, [selectedTrack, selectedLang, currentLevel]);

  // Escape key closes open popovers/modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSwitcher(false);
        setShowCatalogModal(false);
        setShowVerdictModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const catalogChallenges = useMemo(() => {
    const list = getChallengeCatalog(selectedTrack, selectedLang, 12);
    return list.filter((item) => {
      const matchesDiff = difficultyFilter === 'All' || item.difficulty === difficultyFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.topicTags.some((t) => t.toLowerCase().includes(q));
      return matchesDiff && matchesSearch;
    });
  }, [selectedTrack, selectedLang, searchQuery, difficultyFilter]);

  const handleResetCode = () => {
    if (!challenge) return;
    setUserCode(challenge.starterCode || challenge.codeSnippet);
    setEvalResult(null);
    setShowSolution(false);
  };

  const handleLoadAiBuggyCode = () => {
    if (!challenge) return;
    setUserCode(challenge.starterCode || challenge.aiBugHunter?.buggyCode || '');
    setEvalResult(null);
    setShowSolution(false);
    setMobileTab('editor');
  };

  const handleSwitchSelection = (track: DomainTrack, lang: Language) => {
    setSelectedTrack(track);
    setSelectedLang(lang);
    setShowSwitcher(false);
    const trackKey = `${track}_${lang}`;
    const lvl = progress?.trackProgress?.[trackKey]?.currentLevel || 1;
    setCurrentLevel(lvl);
    router.replace(`/game?track=${track}&lang=${lang}&lvl=${lvl}`);
  };

  const syncProgressToServer = (updated: PlayerProgress) => {
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: updated }),
    }).catch(() => {});
  };

  const handleRunCode = () => {
    if (!challenge) return;
    setMobileTab('editor');
    playSound('click');
    setIsEvaluating(true);

    setTimeout(() => {
      const res = evaluateUserCode(
        userCode,
        selectedLang,
        challenge.testCases,
        challenge.correctAnswer
      );
      setEvalResult(res);
      setIsEvaluating(false);
      playSound(res.passed ? 'correct' : 'wrong');
    }, 280);
  };

  const handleSubmitCode = () => {
    if (!challenge || !progress) return;
    setMobileTab('editor');
    playSound('click');
    setIsEvaluating(true);

    setTimeout(() => {
      const res = evaluateUserCode(
        userCode,
        selectedLang,
        challenge.testCases,
        challenge.correctAnswer
      );
      setEvalResult(res);
      setIsEvaluating(false);

      const previousXp = progress.totalXP;
      const updated = applyInfiniteLevelResult(progress, {
        language: selectedLang,
        track: selectedTrack,
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        topics: challenge.topicTags,
        mode: selectedTrack === 'ai-audit' ? 'ai-audit' : 'arena',
        level: currentLevel,
        correct: res.passed,
        userAnswer: userCode,
        xpEarned: challenge.xpReward,
        coinsEarned: challenge.coinReward,
        hintUsed: showSolution,
        timeTakenSeconds: Math.max(5, Math.round(res.runtimeMs / 1000)),
      });

      if (res.passed) {
        playSound('correct');
        setIsFinalAccepted(true);
        setShowVerdictModal(true);

        const trackKey = `${selectedTrack}_${selectedLang}`;
        const currentTrackProg = progress.trackProgress?.[trackKey] || {
          currentLevel: 1,
          maxUnlockedLevel: 1,
          completedLevels: [],
        };
        const nextLevel = currentLevel + 1;
        const newMaxLevel = Math.max(currentTrackProg.maxUnlockedLevel, nextLevel);
        const newCompleted = currentTrackProg.completedLevels.includes(currentLevel)
          ? currentTrackProg.completedLevels
          : [...currentTrackProg.completedLevels, currentLevel];

        const updatedWithTrack: PlayerProgress = {
          ...updated,
          trackProgress: {
            ...(updated.trackProgress || {}),
            [trackKey]: {
              currentLevel: nextLevel,
              maxUnlockedLevel: newMaxLevel,
              completedLevels: newCompleted,
            },
          },
        };

        setXpEarned(Math.max(0, updatedWithTrack.totalXP - previousXp));
        saveProgress(updatedWithTrack);
        setProgress(updatedWithTrack);
        syncProgressToServer(updatedWithTrack);
      } else {
        playSound('wrong');
        setIsFinalAccepted(false);
        setShowVerdictModal(true);
        saveProgress(updated);
        setProgress(updated);
        syncProgressToServer(updated);
      }
    }, 350);
  };

  const handleNavigateLevel = (targetLvl: number) => {
    if (targetLvl < 1) return;
    const trackKey = `${selectedTrack}_${selectedLang}`;
    const trackProg = progress?.trackProgress?.[trackKey] || {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      completedLevels: [],
    };
    if (targetLvl > trackProg.maxUnlockedLevel) {
      setLockNotice(
        `Level ${targetLvl} is locked. Pass Level ${trackProg.maxUnlockedLevel} to unlock it.`
      );
      setTimeout(() => setLockNotice(''), 3500);
      return;
    }
    setCurrentLevel(targetLvl);
    setShowCatalogModal(false);
    router.replace(`/game?track=${selectedTrack}&lang=${selectedLang}&lvl=${targetLvl}`);
  };

  const handleNextLevel = () => {
    setShowVerdictModal(false);
    handleNavigateLevel(currentLevel + 1);
  };

  if (!progress || !challenge) {
    return (
      <div className="min-h-screen bg-[#070b14] p-4 flex flex-col gap-4">
        <div className="h-14 rounded-xl bg-[#0c1424] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          <div className="lg:col-span-5 rounded-2xl bg-[#0c1424] animate-pulse min-h-[450px]" />
          <div className="lg:col-span-7 rounded-2xl bg-[#0c1424] animate-pulse min-h-[450px]" />
        </div>
      </div>
    );
  }

  const langProg = progress.languages[selectedLang];
  const activeTrackMeta = IT_TRACKS[selectedTrack];
  const trackKey = `${selectedTrack}_${selectedLang}`;
  const trackProg = progress.trackProgress?.[trackKey] || {
    currentLevel: 1,
    maxUnlockedLevel: 1,
    completedLevels: [],
  };
  const isNextLocked = currentLevel >= trackProg.maxUnlockedLevel;
  const alreadyAudited = (progress.auditedChallengeIds || []).includes(challenge.id);

  const getDifficultyPill = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40';
      case 'Medium':
        return 'text-amber-400 bg-amber-950/60 border-amber-500/40';
      case 'Hard':
      default:
        return 'text-rose-400 bg-rose-950/60 border-rose-500/40';
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-gray-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Bar (2 clean tiers on mobile/tablet, compact unified bar on desktop) */}
      <header className="sticky top-0 z-40 bg-[#090f1d]/95 backdrop-blur-md border-b border-gray-800/80">
        {/* Primary Row */}
        <div className="max-w-[1600px] mx-auto px-2.5 sm:px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Logo size="sm" showTagline={false} />

            {/* Desktop Track & Language Switcher + Problems Catalog */}
            <div className="hidden lg:flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowSwitcher(!showSwitcher)}
                  aria-label="Switch track or programming language"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0e1628] hover:bg-[#142038] border border-gray-700/80 text-xs font-mono text-gray-200 transition-all shadow-sm"
                >
                  <span className="text-cyan-400 font-bold">{activeTrackMeta.shortName}</span>
                  <span className="text-gray-500">/</span>
                  <span className="flex items-center gap-1 text-purple-300">
                    <span>{getLanguageIcon(selectedLang)}</span>
                    <span>{getLanguageName(selectedLang)}</span>
                  </span>
                  <SlidersHorizontal size={11} className="text-gray-400 ml-1" />
                </button>

                <AnimatePresence>
                  {showSwitcher && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute left-0 mt-2 w-72 bg-[#0c1424] border border-purple-500/30 rounded-2xl p-3 shadow-2xl z-50 text-xs font-mono"
                    >
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2 font-bold">
                        Domain Track:
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 mb-3">
                        {(Object.keys(IT_TRACKS) as DomainTrack[]).map((tKey) => {
                          const t = IT_TRACKS[tKey];
                          return (
                            <button
                              key={tKey}
                              onClick={() => handleSwitchSelection(tKey, t.languages[0])}
                              className={`p-2 rounded-xl text-left transition-colors border ${
                                selectedTrack === tKey
                                  ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 font-bold'
                                  : 'bg-[#080d1a] border-gray-800 text-gray-300 hover:bg-gray-800'
                              }`}
                            >
                              <div className="text-[11px] font-bold">{t.shortName}</div>
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5 font-bold">
                        Language:
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {activeTrackMeta.languages.map((l) => (
                          <button
                            key={l}
                            onClick={() => handleSwitchSelection(selectedTrack, l)}
                            className={`p-1.5 rounded-lg text-center transition-colors border text-[11px] ${
                              selectedLang === l
                                ? 'bg-purple-600/40 border-purple-500 text-purple-200 font-bold'
                                : 'bg-[#080d1a] border-gray-800 text-gray-400 hover:text-white'
                            }`}
                          >
                            {getLanguageName(l)}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                onClick={() => setShowCatalogModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0e1628] hover:bg-[#142038] border border-gray-700/80 text-xs font-mono text-gray-300 hover:text-white transition-colors"
                title="Browse & filter problems"
              >
                <ListFilter size={12} className="text-cyan-400" />
                <span>Problems</span>
              </button>
            </div>
          </div>

          {/* Desktop Center Level Nav */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono shrink-0">
            <button
              onClick={() => handleNavigateLevel(currentLevel - 1)}
              disabled={currentLevel <= 1}
              aria-label="Previous problem"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={15} />
            </button>

            <button
              onClick={() => setShowCatalogModal(true)}
              className="font-bold text-white whitespace-nowrap flex items-center gap-1 hover:text-cyan-300 transition-colors px-2 py-1 rounded-lg bg-[#0e1628] border border-gray-800"
            >
              <span>Level {currentLevel}</span>
            </button>

            <button
              onClick={() => handleNavigateLevel(currentLevel + 1)}
              disabled={isNextLocked}
              aria-label="Next problem"
              title={
                isNextLocked
                  ? `Solve Level ${currentLevel} first to unlock Level ${currentLevel + 1}`
                  : 'Next Problem'
              }
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-0.5"
            >
              {isNextLocked ? <Lock size={12} className="text-gray-500" /> : <ChevronRight size={15} />}
            </button>
          </div>

          {/* Right Tools + Google Save Levels CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-mono shrink-0">
            <div
              className={`hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                langProg?.streak > 0
                  ? 'bg-orange-950/40 border-orange-500/40 text-orange-400'
                  : 'bg-gray-900 border-gray-800 text-gray-500'
              }`}
            >
              <Flame size={12} />
              <span>{langProg?.streak || 0}</span>
            </div>

            <div className="hidden sm:flex items-center gap-1 text-yellow-400 font-bold text-xs bg-yellow-950/20 px-2 py-1 rounded-full border border-yellow-500/20">
              <Zap size={11} />
              <span>{progress.totalXP}</span>
            </div>

            <button
              onClick={() => setShowNotebook(true)}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all text-xs font-bold"
              aria-label="Open interactive scratchpad"
            >
              <PenTool size={11} />
              <span className="hidden md:inline">Scratchpad</span>
            </button>

            <GoogleLoginButton
              compact={true}
              ctaLabel="Save Levels"
              onSuccess={() => setProgress(loadProgress())}
            />

            <ThemeToggle />

            <Link
              href="/dashboard"
              aria-label="Go to Dashboard"
              title="Dashboard"
              className="p-1.5 sm:p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/60 transition-colors"
            >
              <Home size={14} />
            </Link>
          </div>
        </div>

        {/* Mobile & Tablet Second Row Control Strip */}
        <div className="lg:hidden border-t border-gray-800/60 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono bg-[#070c18]/90">
          <div className="flex items-center gap-1.5 relative">
            <button
              onClick={() => setShowSwitcher(!showSwitcher)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0e1628] border border-gray-700/80 text-gray-200 font-bold"
            >
              <span className="text-cyan-400">{activeTrackMeta.shortName}</span>
              <span className="text-gray-500">/</span>
              <span className="text-purple-300">{getLanguageName(selectedLang)}</span>
              <SlidersHorizontal size={10} className="text-gray-400" />
            </button>

            <button
              onClick={() => setShowCatalogModal(true)}
              aria-label="Browse problem catalog"
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0e1628] border border-gray-700/80 text-gray-300"
            >
              <ListFilter size={11} className="text-cyan-400" />
              <span>All</span>
            </button>

            <AnimatePresence>
              {showSwitcher && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="fixed left-2.5 right-2.5 top-24 bg-[#0c1424] border border-purple-500/40 rounded-2xl p-3 shadow-2xl z-50 text-xs font-mono"
                >
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2 font-bold">
                    Domain Track:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {(Object.keys(IT_TRACKS) as DomainTrack[]).map((tKey) => {
                      const t = IT_TRACKS[tKey];
                      return (
                        <button
                          key={tKey}
                          onClick={() => handleSwitchSelection(tKey, t.languages[0])}
                          className={`p-2 rounded-xl text-left border ${
                            selectedTrack === tKey
                              ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 font-bold'
                              : 'bg-[#080d1a] border-gray-800 text-gray-300'
                          }`}
                        >
                          <div className="text-[11px] font-bold">{t.shortName}</div>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5 font-bold">
                    Language:
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {activeTrackMeta.languages.map((l) => (
                      <button
                        key={l}
                        onClick={() => handleSwitchSelection(selectedTrack, l)}
                        className={`p-1.5 rounded-lg text-center border text-[11px] ${
                          selectedLang === l
                            ? 'bg-purple-600/40 border-purple-500 text-purple-200 font-bold'
                            : 'bg-[#080d1a] border-gray-800 text-gray-400'
                        }`}
                      >
                        {getLanguageName(l)}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => handleNavigateLevel(currentLevel - 1)}
              disabled={currentLevel <= 1}
              aria-label="Previous level"
              className="p-1 rounded bg-[#0e1628] border border-gray-800 disabled:opacity-30"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="font-bold text-white px-1">Lvl {currentLevel}</span>
            <button
              onClick={() => handleNavigateLevel(currentLevel + 1)}
              disabled={isNextLocked}
              aria-label="Next level"
              className="p-1 rounded bg-[#0e1628] border border-gray-800 disabled:opacity-30"
            >
              {isNextLocked ? <Lock size={11} /> : <ChevronRight size={13} />}
            </button>

            <button
              onClick={() => setShowNotebook(true)}
              aria-label="Scratchpad"
              className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300"
            >
              <PenTool size={12} />
            </button>
          </div>
        </div>
      </header>

      {/* Non-intrusive Save Progress Notice when playing as guest */}
      {!progress.userId && (
        <div className="bg-cyan-950/30 border-b border-cyan-500/20 px-3 py-1.5 text-center font-mono text-[11px] text-cyan-200 flex flex-wrap items-center justify-center gap-2">
          <span>🔒 Playing as Guest —</span>
          <span className="font-bold text-white">Save your game levels, streak &amp; XP permanently with Google Sign-In above.</span>
        </div>
      )}

      {/* Non-blocking Lock Toast */}
      {lockNotice && (
        <div
          role="alert"
          className="bg-amber-950/90 border-b border-amber-500/40 px-4 py-2 text-center font-mono text-xs text-amber-200"
        >
          {lockNotice}
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-2.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 pb-20 lg:pb-4">
        {/* Mobile View Switcher */}
        <div className="lg:hidden col-span-1 flex items-center p-1 bg-[#090f1d] border border-gray-800 rounded-2xl font-mono text-xs shadow-md">
          <button
            onClick={() => setMobileTab('problem')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              mobileTab === 'problem'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/50'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen size={14} />
            <span>Problem &amp; Spec</span>
          </button>
          <button
            onClick={() => setMobileTab('editor')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              mobileTab === 'editor'
                ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code2 size={14} />
            <span>Editor &amp; Tests</span>
            {evalResult && (
              <span
                className={`w-2 h-2 rounded-full ${
                  evalResult.passed ? 'bg-emerald-400' : 'bg-rose-400 animate-pulse'
                }`}
              />
            )}
          </button>
        </div>

        {/* Left Column: Problem, Learn, Thinking, Visualizer / AI Audit / Cloud Cost */}
        <section
          className={`lg:col-span-5 flex flex-col bg-[#0b1120] border border-gray-800/80 rounded-2xl shadow-xl overflow-hidden min-h-[340px] lg:min-h-[540px] ${
            mobileTab === 'editor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Sub-Tabs */}
          <div className="flex items-center justify-between px-2.5 sm:px-3 py-2 bg-[#080d1a] border-b border-gray-800/80 text-xs font-mono overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap w-full py-0.5">
              <button
                onClick={() => setActiveTab('problem')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'problem'
                    ? 'bg-[#131f38] text-cyan-300 border border-cyan-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <BookOpen size={13} />
                <span>Problem</span>
              </button>

              <button
                onClick={() => setActiveTab('learn')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'learn'
                    ? 'bg-[#131f38] text-emerald-300 border border-emerald-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <GraduationCap size={13} />
                <span>Learn</span>
              </button>

              <button
                onClick={() => setActiveTab('thinking')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'thinking'
                    ? 'bg-[#131f38] text-amber-300 border border-amber-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Brain size={13} />
                <span>{selectedTrack === 'systemdesign' ? 'Blueprint' : 'Invariants'}</span>
              </button>

              {(selectedTrack === 'dsa' || selectedTrack === 'datascience') && (
                <button
                  onClick={() => setActiveTab('simulator')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                    activeTab === 'simulator'
                      ? 'bg-[#131f38] text-cyan-300 border border-cyan-500/30'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Eye size={13} />
                  <span>Visualizer</span>
                </button>
              )}

              {selectedTrack === 'systemdesign' && (
                <button
                  onClick={() => setActiveTab('cloud-cost')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                    activeTab === 'cloud-cost'
                      ? 'bg-[#131f38] text-emerald-400 border border-emerald-500/40'
                      : 'text-gray-400 hover:text-emerald-300'
                  }`}
                >
                  <DollarSign size={13} />
                  <span>Cloud ROI</span>
                </button>
              )}

              {selectedTrack === 'ai-audit' && challenge.aiBugHunter && (
                <button
                  onClick={() => setActiveTab('ai-inspector')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                    activeTab === 'ai-inspector'
                      ? 'bg-purple-950/80 text-purple-300 border border-purple-500/40'
                      : 'text-gray-400 hover:text-purple-300'
                  }`}
                >
                  <Bug size={13} />
                  <span>Break the AI</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
            {/* TAB: Problem */}
            {activeTab === 'problem' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase font-mono ${getDifficultyPill(
                        challenge.difficulty
                      )}`}
                    >
                      {challenge.difficulty}
                    </span>
                    <span className="text-gray-400 text-xs font-mono">
                      Reward: <span className="text-yellow-400 font-bold">+{challenge.xpReward} XP</span>
                    </span>
                  </div>

                  <h1 className="text-lg sm:text-xl font-bold text-white mb-2">
                    {challenge.level}. {challenge.title}
                  </h1>

                  <div className="flex flex-wrap gap-1.5">
                    {challenge.topicTags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#111a2e] text-gray-300 border border-gray-700/60"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-gray-200 leading-relaxed whitespace-pre-line font-sans bg-[#080d1a] p-4 rounded-xl border border-gray-800 text-xs sm:text-[13px]">
                  {challenge.description}
                </div>

                <div className="space-y-3">
                  <h2 className="font-mono text-xs font-bold uppercase text-gray-400 tracking-wider">
                    Examples
                  </h2>
                  {challenge.testCases.slice(0, 2).map((tc, idx) => (
                    <div
                      key={tc.id}
                      className="bg-[#060a14] p-3.5 rounded-xl border border-gray-800 font-mono text-xs space-y-1.5"
                    >
                      <div className="text-gray-400 font-bold text-[11px]">Example {idx + 1}</div>
                      <div>
                        <span className="text-gray-500">Input: </span>
                        <span className="text-cyan-300 font-bold">{tc.input}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Output: </span>
                        <span className="text-emerald-400 font-bold">{tc.expectedOutput}</span>
                      </div>
                      {tc.explanation && (
                        <div className="text-gray-400 text-[11px] font-sans pt-1 border-t border-gray-800/60">
                          <span className="text-gray-500 font-mono">Explanation: </span>
                          {tc.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <h2 className="font-mono text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                    Constraints
                  </h2>
                  <ul className="space-y-1 bg-[#060a14] p-3 rounded-xl border border-gray-800 text-xs font-mono text-gray-300">
                    {challenge.constraints.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-cyan-400">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB: Learn Concept & Knowledge Check */}
            {activeTab === 'learn' && challenge.learningModule && (
              <div className="space-y-4">
                <div className="bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl space-y-1.5">
                  <h3 className="font-mono text-xs font-bold text-emerald-300 uppercase">
                    Beginner-Friendly Breakdown
                  </h3>
                  <p className="text-xs text-gray-200 leading-relaxed">
                    {challenge.learningModule.beginnerExplanation}
                  </p>
                </div>

                <div className="bg-[#080d1a] border border-gray-800 p-4 rounded-xl space-y-1.5">
                  <h3 className="font-mono text-xs font-bold text-cyan-300 uppercase">
                    Real-World Engineering Scenario
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {challenge.learningModule.realWorldExample}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                  <div className="bg-[#060a14] p-3 rounded-xl border border-gray-800">
                    <span className="text-[10px] text-gray-400 uppercase block">Time Complexity</span>
                    <span className="text-cyan-300 font-bold">{challenge.timeComplexity}</span>
                  </div>
                  <div className="bg-[#060a14] p-3 rounded-xl border border-gray-800">
                    <span className="text-[10px] text-gray-400 uppercase block">Space Complexity</span>
                    <span className="text-purple-300 font-bold">{challenge.spaceComplexity}</span>
                  </div>
                </div>

                <div className="bg-rose-950/20 border border-rose-500/30 p-4 rounded-xl space-y-2">
                  <h3 className="font-mono text-xs font-bold text-rose-300 uppercase">
                    Common Mistakes &amp; Edge Cases
                  </h3>
                  <ul className="space-y-1.5 text-xs text-gray-300">
                    {challenge.learningModule.commonMistakes.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle size={13} className="text-rose-400 shrink-0 mt-0.5" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Knowledge Check MCQ */}
                <div className="bg-[#080d1a] border border-purple-500/30 p-4 rounded-xl space-y-3">
                  <h3 className="font-mono text-xs font-bold text-purple-300 uppercase">
                    Quick Knowledge Check
                  </h3>
                  <p className="text-xs text-white font-semibold">
                    {challenge.learningModule.knowledgeCheck.question}
                  </p>
                  <div className="space-y-1.5">
                    {challenge.learningModule.knowledgeCheck.options.map((opt, idx) => {
                      const picked = quizAnswer === idx;
                      const isCorrect = idx === challenge.learningModule!.knowledgeCheck.correctIndex;
                      return (
                        <button
                          key={idx}
                          onClick={() => setQuizAnswer(idx)}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs font-mono transition-all ${
                            quizAnswer !== null
                              ? isCorrect
                                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                                : picked
                                ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                                : 'bg-[#050812] border-gray-800 text-gray-500'
                              : 'bg-[#050812] border-gray-800 text-gray-300 hover:border-purple-400'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizAnswer !== null && (
                    <p className="text-[11px] text-cyan-300 bg-cyan-950/40 p-2.5 rounded-lg border border-cyan-500/30">
                      {challenge.learningModule.knowledgeCheck.explanation}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB: Smart Thinking & Invariants */}
            {activeTab === 'thinking' && (
              <div className="space-y-4">
                <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold">
                    <Brain size={16} />
                    <span>Engineering Intuition</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {challenge.smartThinking?.intuition || challenge.algorithmInvariant}
                  </p>
                </div>

                {challenge.smartThinking?.stepByStep && (
                  <div className="bg-[#080d1a] border border-gray-800 p-4 rounded-xl space-y-2.5">
                    <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                      Step-by-Step Reasoning
                    </h4>
                    <div className="space-y-2 text-xs text-gray-300">
                      {challenge.smartThinking.stepByStep.map((step, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-lg bg-[#060a14] border border-gray-800/80"
                        >
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-purple-950/20 border border-purple-500/30 p-4 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-2 text-purple-300 font-mono text-xs font-bold">
                    <Sparkles size={15} />
                    <span>Core Loop / System Invariant</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {challenge.smartThinking?.invariantRule || challenge.algorithmInvariant}
                  </p>
                </div>
              </div>
            )}

            {/* TAB: Interactive Execution Visualizer */}
            {activeTab === 'simulator' && <VisualPointerSimulator challenge={challenge} />}

            {/* TAB: Break the AI Audit */}
            {activeTab === 'ai-inspector' && challenge.aiBugHunter && (
              <BreakTheAiHunter
                challengeId={challenge.id}
                aiBugHunter={challenge.aiBugHunter}
                solutionCode={challenge.codeSnippet}
                additionalTestCases={challenge.testCases}
                alreadyAudited={alreadyAudited}
                onLoadCodeToFix={handleLoadAiBuggyCode}
                onAiDefeated={(xp) => {
                  playSound('correct');
                  const { updated, grantedXP } = applyAiAuditReward(
                    progress,
                    challenge.id,
                    challenge.title,
                    selectedTrack,
                    selectedLang,
                    currentLevel,
                    xp
                  );
                  if (grantedXP > 0) {
                    saveProgress(updated);
                    setProgress(updated);
                    syncProgressToServer(updated);
                  }
                }}
              />
            )}

            {/* TAB: Cloud Cost Simulator */}
            {activeTab === 'cloud-cost' && (
              <CloudCostSimulator
                challengeTitle={challenge.title}
                timeComplexity={challenge.timeComplexity}
                spaceComplexity={challenge.spaceComplexity}
                language={selectedLang}
                track={selectedTrack}
              />
            )}

            <div className="lg:hidden pt-2">
              <button
                onClick={() => setMobileTab('editor')}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-mono font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2"
              >
                <Code2 size={15} />
                <span>Open Code Editor &amp; Run Tests →</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Syntax-Highlighted Editor + Test Runner */}
        <section
          className={`lg:col-span-7 flex flex-col gap-3 sm:gap-4 ${
            mobileTab === 'problem' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="bg-[#0b1120] border border-gray-800/80 rounded-2xl shadow-xl overflow-hidden flex flex-col flex-1">
            <div className="bg-[#080d1a] px-3 sm:px-4 py-2 border-b border-gray-800/80 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <FileCode size={14} className="text-cyan-400" />
                <span className="font-bold text-white">
                  {getLanguageName(selectedLang)} Editor
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => setMobileTab('problem')}
                  className="lg:hidden px-2 py-1 rounded-lg text-[10px] text-cyan-300 bg-cyan-950/50 border border-cyan-700/50 flex items-center gap-1 font-bold"
                >
                  <BookOpen size={11} />
                  <span>Spec</span>
                </button>

                <button
                  onClick={() => setShowSolution(!showSolution)}
                  className="px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] text-gray-400 hover:text-amber-300 hover:bg-gray-800 transition-colors flex items-center gap-1"
                  title="Viewing solution reduces XP reward and breaks streak"
                >
                  <Eye size={12} />
                  <span>{showSolution ? 'Hide Solution' : 'Hint / Solution'}</span>
                </button>

                <button
                  onClick={handleResetCode}
                  className="px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex items-center gap-1"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {showSolution && (
              <div className="bg-purple-950/40 border-b border-purple-500/30 p-3 text-xs font-mono">
                <div className="flex items-center justify-between mb-1.5 text-purple-300 font-bold">
                  <span>Reference Solution (Hint penalty applies on submit)</span>
                  <button
                    onClick={() => setUserCode(challenge.codeSnippet)}
                    className="text-[11px] text-cyan-300 hover:underline"
                  >
                    Load Into Editor
                  </button>
                </div>
                <pre className="code-dark-surface text-emerald-300 text-xs overflow-x-auto max-h-36 p-2 bg-[#050914] rounded-lg">
                  <code>{challenge.codeSnippet}</code>
                </pre>
              </div>
            )}

            <CodeEditor
              value={userCode}
              onChange={setUserCode}
              language={selectedLang}
            />
          </div>

          {/* Test Cases & Evaluation Runner */}
          <div className="bg-[#0b1120] border border-gray-800/80 rounded-2xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <Terminal size={14} className="text-cyan-400" />
                <span className="font-bold text-white">Test Cases &amp; Verification</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunCode}
                  disabled={isEvaluating}
                  className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-50 active:scale-95"
                >
                  <Play size={12} className={isEvaluating ? 'animate-spin' : ''} />
                  <span>{isEvaluating ? 'Running...' : 'Run Code'}</span>
                </button>

                <button
                  onClick={handleSubmitCode}
                  disabled={isEvaluating}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white px-5 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-50 active:scale-95 shadow-lg"
                >
                  <Check size={13} />
                  <span>Submit</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs border-b border-gray-800 pb-2 overflow-x-auto no-scrollbar">
              {challenge.testCases.map((tc, idx) => {
                const caseResult = evalResult?.caseResults?.[idx];
                return (
                  <button
                    key={tc.id}
                    onClick={() => setActiveTestCaseIndex(idx)}
                    className={`px-3 py-1 rounded-lg transition-colors font-bold flex items-center gap-1.5 shrink-0 ${
                      activeTestCaseIndex === idx
                        ? 'bg-purple-600 text-white'
                        : 'bg-[#060a14] text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    <span>{tc.isEdgeCase ? 'Edge Case' : `Case ${idx + 1}`}</span>
                    {caseResult && (
                      <span className={caseResult.passed ? 'text-emerald-300' : 'text-rose-300'}>
                        {caseResult.passed ? '✓' : '✗'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {challenge.testCases[activeTestCaseIndex] && (
              <div className="bg-[#060a14] p-3.5 rounded-xl border border-gray-800 font-mono text-xs space-y-2">
                <div>
                  <span className="text-gray-500 text-[10px] uppercase block">Input:</span>
                  <span className="text-cyan-300 font-bold">
                    {challenge.testCases[activeTestCaseIndex].input}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 text-[10px] uppercase block">Expected Output:</span>
                  <span className="text-emerald-400 font-bold">
                    {challenge.testCases[activeTestCaseIndex].expectedOutput}
                  </span>
                </div>

                {evalResult?.caseResults[activeTestCaseIndex] && (
                  <div className="pt-2 border-t border-gray-800/80">
                    <span className="text-gray-500 text-[10px] uppercase block">Your Output:</span>
                    <span
                      className={`font-bold ${
                        evalResult.caseResults[activeTestCaseIndex].passed
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {evalResult.caseResults[activeTestCaseIndex].actual}
                    </span>
                    {evalResult.caseResults[activeTestCaseIndex].logs && (
                      <div className="mt-2 p-2 bg-black/50 rounded-lg border border-gray-800 text-[11px] text-gray-300 whitespace-pre-wrap">
                        {evalResult.caseResults[activeTestCaseIndex].logs}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {evalResult && (
              <div
                className={`p-3 rounded-xl border font-mono text-xs flex flex-wrap items-center justify-between gap-2 ${
                  evalResult.passed
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {evalResult.passed ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span className="font-bold">
                    {evalResult.passed
                      ? `Passed all ${evalResult.totalCases} test cases (${evalResult.runtimeMs} ms)`
                      : `Passed ${evalResult.passedCases}/${evalResult.totalCases} test cases.`}
                  </span>
                </div>
                {evalResult.errorMessage && (
                  <span className="text-[11px] text-rose-300">{evalResult.errorMessage}</span>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Mobile Sticky Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080d1a]/95 backdrop-blur-lg border-t border-gray-800/90 px-3 py-2.5 flex items-center justify-between gap-2">
        <button
          onClick={() => setMobileTab(mobileTab === 'problem' ? 'editor' : 'problem')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f172a] text-gray-200 font-mono text-xs font-bold border border-gray-700"
        >
          {mobileTab === 'problem' ? <Code2 size={13} /> : <BookOpen size={13} />}
          <span>{mobileTab === 'problem' ? 'Editor' : 'Problem'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunCode}
            disabled={isEvaluating}
            className="flex items-center gap-1.5 bg-gray-800 text-white border border-gray-700 px-3.5 py-2 rounded-xl text-xs font-mono font-bold"
          >
            <Play size={12} />
            <span>Run</span>
          </button>
          <button
            onClick={handleSubmitCode}
            disabled={isEvaluating}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 text-white px-4 py-2 rounded-xl text-xs font-mono font-bold"
          >
            <Check size={13} />
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* Problem Search & Filter Modal */}
      <AnimatePresence>
        {showCatalogModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Problem Catalog Search and Filter"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-[#0a1324] border border-cyan-500/30 rounded-3xl max-w-2xl w-full p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-mono font-bold text-white text-sm flex items-center gap-2">
                  <ListFilter size={16} className="text-cyan-400" />
                  <span>{activeTrackMeta.name} Catalog</span>
                </h2>
                <button
                  onClick={() => setShowCatalogModal(false)}
                  aria-label="Close problem browser"
                  className="p-1 text-gray-400 hover:text-white rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="flex-1 min-w-[200px] relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title or topic tag..."
                    className="w-full bg-[#050a14] border border-gray-800 rounded-xl pl-8 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="flex items-center gap-1 font-mono text-xs">
                  {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficultyFilter(diff)}
                      className={`px-2.5 py-2 rounded-xl border transition-colors ${
                        difficultyFilter === diff
                          ? 'bg-cyan-600 text-white border-cyan-400 font-bold'
                          : 'bg-[#050a14] text-gray-400 border-gray-800 hover:text-white'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-y-auto flex-1 space-y-2 pr-1">
                {catalogChallenges.length > 0 ? (
                  catalogChallenges.map((item) => {
                    const isUnlocked = item.level <= trackProg.maxUnlockedLevel;
                    const isSolved = trackProg.completedLevels.includes(item.level);
                    return (
                      <button
                        key={item.id}
                        disabled={!isUnlocked}
                        onClick={() => handleNavigateLevel(item.level)}
                        className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 font-mono text-xs transition-all ${
                          item.level === currentLevel
                            ? 'bg-cyan-950/60 border-cyan-400 text-white'
                            : isUnlocked
                            ? 'bg-[#050a14] border-gray-800 text-gray-200 hover:border-purple-500/50'
                            : 'bg-[#050a14]/40 border-gray-900 text-gray-600 cursor-not-allowed'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate">
                            {item.level}. {item.title}
                          </div>
                          <div className="text-[10px] text-gray-400 truncate mt-0.5">
                            {item.topicTags.join(' · ')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full border ${getDifficultyPill(
                              item.difficulty
                            )}`}
                          >
                            {item.difficulty}
                          </span>
                          {isSolved ? (
                            <CheckCircle2 size={14} className="text-emerald-400" />
                          ) : !isUnlocked ? (
                            <Lock size={14} className="text-gray-600" />
                          ) : (
                            <ChevronRight size={14} className="text-cyan-400" />
                          )}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-xs font-mono text-gray-500 text-center py-8">
                    No matching challenges found for your search filter.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Verdict Modal (Real Metrics Only + Detailed Post-Solve Explanation) */}
      <AnimatePresence>
        {showVerdictModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Submission verdict"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className={`max-w-md w-full rounded-3xl p-6 border shadow-2xl space-y-4 ${
                isFinalAccepted
                  ? 'bg-[#081824] border-emerald-500/50'
                  : 'bg-[#180a14] border-rose-500/50'
              }`}
            >
              {isFinalAccepted ? (
                <>
                  <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto">
                    <Trophy size={24} />
                  </div>

                  <div className="text-center">
                    <h3 className="text-xl font-black text-white">Accepted</h3>
                    <p className="text-xs text-emerald-300 font-mono mt-1">
                      All {evalResult?.totalCases} test cases passed in {evalResult?.runtimeMs || 1} ms
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <div className="bg-[#040e16] p-2.5 rounded-xl border border-emerald-500/30 text-center">
                      <span className="text-gray-400 block text-[10px]">Time Complexity</span>
                      <span className="text-emerald-300 font-bold">{challenge.timeComplexity}</span>
                    </div>
                    <div className="bg-[#040e16] p-2.5 rounded-xl border border-emerald-500/30 text-center">
                      <span className="text-gray-400 block text-[10px]">Space Complexity</span>
                      <span className="text-cyan-300 font-bold">{challenge.spaceComplexity}</span>
                    </div>
                  </div>

                  <div className="bg-[#040e16] p-3 rounded-xl border border-gray-800 text-xs space-y-1">
                    <span className="font-mono font-bold text-cyan-300 uppercase text-[10px] block">
                      Invariant Explanation
                    </span>
                    <p className="text-gray-300 leading-relaxed">{challenge.algorithmInvariant}</p>
                  </div>

                  <div className="bg-[#05141e] p-2.5 rounded-xl border border-emerald-500/20 flex items-center justify-between text-xs font-mono">
                    <span className="text-yellow-400 font-bold flex items-center gap-1">
                      <Zap size={13} /> +{xpEarned} XP
                    </span>
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <Flame size={13} /> Streak: {langProg?.streak || 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setShowVerdictModal(false)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl text-xs font-mono"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleNextLevel}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold py-2.5 rounded-xl text-xs font-mono flex items-center justify-center gap-1.5"
                    >
                      <span>Unlock Level {currentLevel + 1}</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-rose-500/20 border border-rose-500/40 rounded-2xl flex items-center justify-center text-rose-400 mx-auto">
                    <XCircle size={24} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-black text-white">Verification Failed</h3>
                    <p className="text-xs text-rose-300 font-mono mt-1">
                      Passed {evalResult?.passedCases || 0} of {evalResult?.totalCases || 0} test cases.
                    </p>
                  </div>
                  <p className="text-xs text-gray-300 bg-[#0e040c] p-3 rounded-xl border border-rose-500/30 font-mono">
                    {evalResult?.errorMessage ||
                      'Review the failing test case output, inspect the Invariants or Visualizer tab, and fix edge-case handling.'}
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        setShowVerdictModal(false);
                        setActiveTab('thinking');
                        setMobileTab('problem');
                      }}
                      className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 rounded-xl text-xs font-mono"
                    >
                      Review Invariant
                    </button>
                    <button
                      onClick={() => setShowVerdictModal(false)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl text-xs font-mono"
                    >
                      Edit Code
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <NotebookScratchpad
        isOpen={showNotebook}
        onClose={() => setShowNotebook(false)}
        challengeId={challenge.id}
        challengeTitle={challenge.title}
      />

      {/* Non-intrusive Ad Placement strictly below active learning workspace */}
      <div className="max-w-[1600px] w-full mx-auto px-4 pb-4">
        <AdSlot slotId="game-arena-bottom" size="banner" />
      </div>

      <Footer />
    </div>
  );
}

export default function InfiniteGamePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070b14] p-4 flex flex-col gap-4">
          <div className="h-14 rounded-xl bg-[#0c1424] animate-pulse" />
          <div className="flex-1 rounded-2xl bg-[#0c1424] animate-pulse" />
        </div>
      }
    >
      <GameContent />
    </Suspense>
  );
}
