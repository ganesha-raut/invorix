'use client';
import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play, Check, RotateCcw, Lightbulb, ChevronRight,
  ChevronLeft, Home, Trophy, XCircle, Terminal,
  Code2, Clock, HardDrive, Zap, Flame, SlidersHorizontal,
  FileCode, CheckCircle2, AlertCircle, Copy, CheckCheck,
  Eye, Volume2, VolumeX, BookOpen, PenTool, Brain,
  Bug, Sparkles, AlertTriangle, ShieldAlert, DollarSign, Lock
} from 'lucide-react';
import { Language, PlayerProgress, DomainTrack, LeetCodeChallenge } from '@/types/game';
import { getTrackChallenge, IT_TRACKS } from '@/lib/track-engine';
import { loadProgress, saveProgress, ALL_LANGUAGES } from '@/lib/storage';
import { applyInfiniteLevelResult, breakStreakForHint } from '@/lib/progress';
import { getLanguageIcon, getLanguageName } from '@/lib/game-engine';
import { evaluateUserCode, EvaluationResult } from '@/lib/code-evaluator';
import AdSlot from '@/components/AdSlot';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import NotebookScratchpad from '@/components/NotebookScratchpad';
import VisualPointerSimulator from '@/components/VisualPointerSimulator';
import BreakTheAiHunter from '@/components/BreakTheAiHunter';
import CloudCostSimulator from '@/components/CloudCostSimulator';

function GameContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Track & Language state
  const [selectedTrack, setSelectedTrack] = useState<DomainTrack>('dsa');
  const [selectedLang, setSelectedLang] = useState<Language>('python');
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [challenge, setChallenge] = useState<LeetCodeChallenge | null>(null);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);

  // Left Panel Tabs: 'problem' | 'thinking' | 'simulator' | 'ai-inspector' | 'cloud-cost'
  const [activeTab, setActiveTab] = useState<'problem' | 'thinking' | 'simulator' | 'ai-inspector' | 'cloud-cost'>('problem');

  // Mobile View Switcher: 'problem' (spec, rules, intuition) vs 'editor' (code, test runner)
  const [mobileTab, setMobileTab] = useState<'problem' | 'editor'>('problem');

  // User-Written Code in the Editor
  const [userCode, setUserCode] = useState<string>('');
  const [showSolution, setShowSolution] = useState<boolean>(false);

  // Test Runner State
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState<number>(0);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [showVerdictModal, setShowVerdictModal] = useState<boolean>(false);
  const [isFinalAccepted, setIsFinalAccepted] = useState<boolean>(false);

  // Utilities
  const [showNotebook, setShowNotebook] = useState<boolean>(false);
  const [showSwitcher, setShowSwitcher] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [xpEarned, setXpEarned] = useState<number>(0);
  const [coinsEarned, setCoinsEarned] = useState<number>(0);

  // Sound generator
  const playSound = useCallback((type: 'correct' | 'wrong' | 'click') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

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
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  }, [soundEnabled]);

  // Sync on mount
  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    setSoundEnabled(loaded.soundEnabled ?? true);

    const queryTrack = searchParams.get('track') as DomainTrack;
    const initialTrack: DomainTrack = (queryTrack && IT_TRACKS[queryTrack])
      ? queryTrack
      : loaded.selectedTrack || 'dsa';
    setSelectedTrack(initialTrack);

    const validLangs = IT_TRACKS[initialTrack]?.languages || ALL_LANGUAGES;
    const queryLang = searchParams.get('lang') as Language;
    const initialLang = (queryLang && validLangs.includes(queryLang))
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

    // STRICT LOCK ENFORCEMENT: Never let a user jump to an unsolved level!
    if (initialLevel > maxUnlocked) {
      initialLevel = maxUnlocked;
      router.replace(`/game?track=${initialTrack}&lang=${initialLang}&lvl=${maxUnlocked}`);
    }
    setCurrentLevel(initialLevel);
  }, [searchParams]);

  // Load Challenge
  useEffect(() => {
    if (!selectedTrack || !selectedLang || !currentLevel) return;
    const ch = getTrackChallenge(selectedTrack, selectedLang, currentLevel);
    setChallenge(ch);

    // Initial code is the UN-SOLVED starter template so user must write code!
    const initialCode = ch.starterCode || ch.codeSnippet;
    setUserCode(initialCode);
    setShowSolution(false);
    setEvalResult(null);
    setShowVerdictModal(false);
    setIsFinalAccepted(false);
    setActiveTestCaseIndex(0);
    setActiveTab('problem');
  }, [selectedTrack, selectedLang, currentLevel]);

  // Tab key indentation support in code editor
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const spaces = '    ';
      const updated = userCode.substring(0, start) + spaces + userCode.substring(end);
      setUserCode(updated);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + spaces.length;
      }, 0);
    }
  };

  // Reset to starter code
  const handleResetCode = () => {
    if (!challenge) return;
    setUserCode(challenge.starterCode || challenge.codeSnippet);
    setEvalResult(null);
    setShowSolution(false);
  };

  // Load starter code skeleton into editor for Bug Hunter audit mode
  const handleLoadAiBuggyCode = () => {
    if (!challenge) return;
    setUserCode(challenge.starterCode || '');
    setEvalResult(null);
    setShowSolution(false);
  };

  // Switch Track or Language
  const handleSwitchSelection = (track: DomainTrack, lang: Language) => {
    setSelectedTrack(track);
    setSelectedLang(lang);
    setShowSwitcher(false);
    const lvl = progress?.languages[lang]?.currentLevel || 1;
    setCurrentLevel(lvl);
    router.replace(`/game?track=${track}&lang=${lang}&lvl=${lvl}`);
  };

  // Run Code against test cases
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

      if (res.passed) {
        playSound('correct');
      } else {
        playSound('wrong');
      }
    }, 350);
  };

  // Submit Solution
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

      if (res.passed) {
        playSound('correct');
        setIsFinalAccepted(true);
        setShowVerdictModal(true);

        const updated = applyInfiniteLevelResult(progress, {
          language: selectedLang,
          level: currentLevel,
          correct: true,
          userAnswer: userCode,
          xpEarned: challenge.xpReward,
          coinsEarned: challenge.coinReward,
          hintUsed: false,
          timeTakenSeconds: 30,
        });

        // Track-specific level progression unlocking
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
            ...(progress.trackProgress || {}),
            [trackKey]: {
              currentLevel: nextLevel,
              maxUnlockedLevel: newMaxLevel,
              completedLevels: newCompleted,
            },
          },
        };

        setXpEarned(challenge.xpReward);
        setCoinsEarned(challenge.coinReward);
        saveProgress(updatedWithTrack);
        setProgress(updatedWithTrack);

        // Background sync
        fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: updatedWithTrack }),
        }).catch(() => {});
      } else {
        playSound('wrong');
        setIsFinalAccepted(false);
        setShowVerdictModal(true);
      }
    }, 450);
  };

  // Safe Navigation with Level Lock Check
  const handleNavigateLevel = (targetLvl: number) => {
    if (targetLvl < 1) return;
    const trackKey = `${selectedTrack}_${selectedLang}`;
    const trackProg = progress?.trackProgress?.[trackKey] || {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      completedLevels: [],
    };
    if (targetLvl > trackProg.maxUnlockedLevel) {
      alert(`🔒 Level ${targetLvl} is locked! You must solve Level ${trackProg.maxUnlockedLevel} first.`);
      return;
    }
    setCurrentLevel(targetLvl);
    router.replace(`/game?track=${selectedTrack}&lang=${selectedLang}&lvl=${targetLvl}`);
  };

  // Next Level from Modal
  const handleNextLevel = () => {
    setShowVerdictModal(false);
    handleNavigateLevel(currentLevel + 1);
  };

  if (!progress || !challenge) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center font-mono text-cyan-400 gap-4">
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-cyan-500/50 shadow-xl shadow-cyan-950/60 animate-pulse">
          <Image src="/logo.jpg" alt="INVARIX" fill className="object-cover" priority />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs tracking-wider text-gray-300">Loading INVARIX Arena...</p>
        </div>
      </div>
    );
  }

  const langProg = progress.languages[selectedLang];
  const activeTrackMeta = IT_TRACKS[selectedTrack];
  const lineCount = userCode.split('\n').length;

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
      {/* ========================================================= */}
      {/* TOPBAR (CLEAN, MINIMAL, NO DISTRACTIONS) */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-[#090f1d]/95 backdrop-blur-md border-b border-gray-800/80 px-2 sm:px-4 h-14 flex items-center justify-between gap-1.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Logo size="sm" showTagline={false} />

          {/* Quick Track & Language Pill */}
          <div className="relative">
            <button
              onClick={() => setShowSwitcher(!showSwitcher)}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-xl bg-[#0e1628] hover:bg-[#142038] border border-gray-700/80 text-[11px] sm:text-xs font-mono text-gray-200 transition-all shadow-sm"
              title="Change Track or Language"
            >
              <span className="text-cyan-400 font-bold">{activeTrackMeta.shortName}</span>
              <span className="text-gray-500">/</span>
              <span className="flex items-center gap-1 text-purple-300">
                <span>{getLanguageIcon(selectedLang)}</span>
                <span className="hidden sm:inline">{getLanguageName(selectedLang)}</span>
              </span>
              <SlidersHorizontal size={11} className="text-gray-400 ml-0.5 sm:ml-1" />
            </button>

            {/* Quick Switcher Popover */}
            <AnimatePresence>
              {showSwitcher && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 mt-2 w-72 bg-[#0c1424] border border-purple-500/30 rounded-2xl p-3 shadow-2xl z-50 text-xs font-mono"
                >
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-2 font-bold">
                    Choose Field:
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
                    Choose Language:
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
        </div>

        {/* Center: Problem Navigation with Strict Level Lock */}
        {(() => {
          const trackKey = `${selectedTrack}_${selectedLang}`;
          const trackProg = progress?.trackProgress?.[trackKey] || {
            currentLevel: 1,
            maxUnlockedLevel: 1,
            completedLevels: [],
          };
          const isNextLocked = currentLevel >= trackProg.maxUnlockedLevel;

          return (
            <div className="flex items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-mono shrink-0">
              <button
                onClick={() => handleNavigateLevel(currentLevel - 1)}
                disabled={currentLevel <= 1}
                className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Previous Problem"
              >
                <ChevronLeft size={15} />
              </button>

              <span className="font-bold text-white whitespace-nowrap flex items-center gap-1">
                <span className="hidden sm:inline">Problem </span>
                <span className="sm:hidden">P</span>
                {currentLevel}
                {isNextLocked && (
                  <span className="text-[9px] px-1.5 py-0.2 bg-amber-950/80 text-amber-400 border border-amber-600/40 rounded font-bold">
                    Active
                  </span>
                )}
              </span>

              <button
                onClick={() => handleNavigateLevel(currentLevel + 1)}
                disabled={isNextLocked}
                className="p-1 rounded text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center gap-0.5"
                title={isNextLocked ? `🔒 Solve Level ${currentLevel} first to unlock Level ${currentLevel + 1}` : 'Next Problem'}
              >
                {isNextLocked ? <Lock size={12} className="text-gray-500" /> : <ChevronRight size={15} />}
              </button>
            </div>
          );
        })()}

        {/* Right Tools */}
        <div className="flex items-center gap-1 sm:gap-2 text-xs font-mono shrink-0">
          {/* Win Streak (Hidden on tiny screens to save space) */}
          <div className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
            langProg?.streak > 0
              ? 'bg-orange-950/40 border-orange-500/40 text-orange-400'
              : 'bg-gray-900 border-gray-800 text-gray-500'
          }`}>
            <Flame size={12} />
            <span>{langProg?.streak || 0}</span>
          </div>

          {/* XP */}
          <div className="flex items-center gap-1 text-yellow-400 font-bold text-[11px] sm:text-xs bg-yellow-950/20 px-1.5 sm:px-2 py-1 rounded-full border border-yellow-500/20">
            <Zap size={11} />
            <span>{langProg?.totalXP || 0}</span>
          </div>

          {/* Notebook Scratchpad */}
          <button
            onClick={() => setShowNotebook(true)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all text-[11px] sm:text-xs font-bold"
            title="Open Notebook & Pen Scratchpad"
          >
            <PenTool size={11} />
            <span className="hidden sm:inline">Notebook</span>
          </button>

          <Link href="/dashboard" className="p-1.5 sm:p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800/60 transition-colors">
            <Home size={14} />
          </Link>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2-COLUMN LEETCODE WORKSPACE (Mobile Switchable + Desktop Side-by-Side) */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-2.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 pb-20 lg:pb-4">
        {/* ========================================================= */}
        {/* MOBILE SEGMENTED VIEW SWITCHER (Visible ONLY on Mobile/Tablet) */}
        {/* ========================================================= */}
        <div className="lg:hidden col-span-1 flex items-center p-1 bg-[#090f1d] border border-gray-800 rounded-2xl font-mono text-xs shadow-md">
          <button
            onClick={() => setMobileTab('problem')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              mobileTab === 'problem'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/50 shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen size={14} />
            <span>Problem & Spec</span>
          </button>
          <button
            onClick={() => setMobileTab('editor')}
            className={`flex-1 py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all relative ${
              mobileTab === 'editor'
                ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code2 size={14} />
            <span>Code & Tests</span>
            {evalResult && (
              <span className={`w-2 h-2 rounded-full ${evalResult.passed ? 'bg-emerald-400' : 'bg-rose-400 animate-pulse'}`} />
            )}
          </button>
        </div>

        {/* ========================================================= */}
        {/* LEFT COLUMN: PROBLEM / SMART THINKING / AI BUG HUNTER (5 Cols) */}
        {/* ========================================================= */}
        <section className={`lg:col-span-5 flex flex-col bg-[#0b1120] border border-gray-800/80 rounded-2xl shadow-xl overflow-hidden min-h-[480px] ${
          mobileTab === 'editor' ? 'hidden lg:flex' : 'flex'
        }`}>
          {/* Sub Navigation Tabs (Horizontally Scrollable on Mobile) */}
          <div className="flex items-center justify-between px-2.5 sm:px-3 py-2 bg-[#080d1a] border-b border-gray-800/80 text-xs font-mono overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap w-full py-0.5">
              {/* TAB 1: Problem & Rules */}
              <button
                onClick={() => setActiveTab('problem')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'problem'
                    ? 'bg-[#131f38] text-cyan-300 border border-cyan-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <BookOpen size={13} />
                <span>1. Problem & Rules</span>
              </button>

              {/* TAB 2: Smart Thinking / System Blueprint */}
              <button
                onClick={() => setActiveTab('thinking')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'thinking'
                    ? 'bg-[#131f38] text-amber-300 border border-amber-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Brain size={13} />
                <span>2. {selectedTrack === 'systemdesign' ? 'System Blueprint (लॉजिक)' : 'Smart Thinking (लॉजिक)'}</span>
              </button>

              {/* TAB 3 for DSA & DataScience: Visual Pointer & Array Simulator */}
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
                  <span>3. Visual Simulator</span>
                  <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700/50 rounded font-bold">
                    Interactive
                  </span>
                </button>
              )}

              {/* TAB 3 for System Design: Scale & Low Cost Architecture (कमी खर्चात लाखो युजर्स) */}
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
                  <span>3. Scale & Cloud Cost (कमी खर्च)</span>
                  <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/50 rounded font-bold">
                    Real Users
                  </span>
                </button>
              )}

              {/* TAB 3 for AI Audit: Break the AI (Killer Input Hunter) */}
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
                  <span>3. Break the AI (बग तपासणी)</span>
                  <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.5 bg-purple-950 text-purple-300 border border-purple-700/50 rounded font-bold">
                    Killer Input
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Left Panel Body Content */}
          <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
            {/* TAB 1: PROBLEM STATEMENT & RULES */}
            {activeTab === 'problem' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase font-mono ${getDifficultyPill(challenge.difficulty)}`}>
                      {challenge.difficulty}
                    </span>
                    <span className="text-gray-400 text-xs font-mono">
                      Acceptance: <span className="text-white font-bold">{challenge.acceptanceRate}</span>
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

                {/* Problem Description */}
                <div className="text-gray-200 leading-relaxed whitespace-pre-line font-sans bg-[#080d1a] p-4 rounded-xl border border-gray-800 text-xs sm:text-[13px]">
                  {challenge.description}
                </div>

                {/* Examples */}
                <div className="space-y-3">
                  <h3 className="font-mono text-xs font-bold uppercase text-gray-400 tracking-wider">
                    Examples:
                  </h3>
                  {challenge.testCases.slice(0, 2).map((tc, idx) => (
                    <div
                      key={tc.id}
                      className="bg-[#060a14] p-3.5 rounded-xl border border-gray-800 font-mono text-xs space-y-1.5"
                    >
                      <div className="text-gray-400 font-bold text-[11px]">Example {idx + 1}:</div>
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

                {/* Rules & Constraints */}
                <div>
                  <h3 className="font-mono text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">
                    Rules & Constraints:
                  </h3>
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

            {/* TAB 2: SMART THINKING (लॉजिक विचार कसे करायचे) */}
            {activeTab === 'thinking' && (
              <div className="space-y-4">
                <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-mono text-xs font-bold">
                    <Brain size={16} />
                    <span>How a Senior Software Engineer Thinks (Intuition)</span>
                  </div>
                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    {challenge.smartThinking?.intuition || challenge.algorithmInvariant}
                  </p>
                </div>

                {challenge.smartThinking?.stepByStep && (
                  <div className="bg-[#080d1a] border border-gray-800 p-4 rounded-xl space-y-2.5">
                    <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                      Step-by-Step Logic Blueprint:
                    </h4>
                    <div className="space-y-2 text-xs font-sans text-gray-300">
                      {challenge.smartThinking.stepByStep.map((step, idx) => (
                        <div key={idx} className="p-2 rounded-lg bg-[#060a14] border border-gray-800/80">
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-purple-950/20 border border-purple-500/30 p-4 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-2 text-purple-300 font-mono text-xs font-bold">
                    <Sparkles size={15} />
                    <span>The Golden Invariant Rule</span>
                  </div>
                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    {challenge.smartThinking?.invariantRule || challenge.algorithmInvariant}
                  </p>
                </div>

                {challenge.smartThinking?.edgeCaseWarning && (
                  <div className="bg-rose-950/20 border border-rose-500/30 p-4 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-2 text-rose-300 font-mono text-xs font-bold">
                      <AlertTriangle size={15} />
                      <span>Boundary Edge-Case Trap</span>
                    </div>
                    <p className="text-xs text-gray-300 font-sans leading-relaxed">
                      {challenge.smartThinking.edgeCaseWarning}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: VISUAL MEMORY & POINTER SIMULATOR (PHASE 1) */}
            {activeTab === 'simulator' && (
              <div className="space-y-4">
                <VisualPointerSimulator
                  array={
                    selectedTrack === 'datascience'
                      ? [10, 20, 30, 40, 50, 60]
                      : [2, 4, 6, 8, 10, 16]
                  }
                  target={
                    selectedTrack === 'datascience'
                      ? 70
                      : 14
                  }
                />
              </div>
            )}

            {/* TAB 3 FOR AI AUDIT: BREAK THE AI / KILLER INPUT HUNTER */}
            {activeTab === 'ai-inspector' && challenge.aiBugHunter && (
              <BreakTheAiHunter
                aiBugHunter={challenge.aiBugHunter}
                onLoadCodeToFix={handleLoadAiBuggyCode}
                onAiDefeated={(xp) => {
                  playSound('correct');
                  setXpEarned((prev) => prev + xp);
                }}
              />
            )}

            {/* TAB 3 FOR SYSTEM DESIGN: SCALE & CLOUD COST OPTIMIZER (REAL USERS) */}
            {activeTab === 'cloud-cost' && (
              <CloudCostSimulator
                challengeTitle={challenge.title}
                timeComplexity={challenge.timeComplexity}
                spaceComplexity={challenge.spaceComplexity}
                language={selectedLang}
                track={selectedTrack}
              />
            )}

            {/* Mobile-Only CTA to Switch to Editor */}
            <div className="lg:hidden pt-3 pb-1">
              <button
                onClick={() => setMobileTab('editor')}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 text-white font-mono font-bold text-xs sm:text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
              >
                <Code2 size={15} />
                <span>Open Code Editor & Solve ➔</span>
              </button>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: EDITABLE CODE EDITOR & TEST RUNNER (7 Cols) */}
        {/* ========================================================= */}
        <section className={`lg:col-span-7 flex flex-col gap-3 sm:gap-4 ${
          mobileTab === 'problem' ? 'hidden lg:flex' : 'flex'
        }`}>
          {/* CODE EDITOR CONTAINER */}
          <div className="bg-[#0b1120] border border-gray-800/80 rounded-2xl shadow-xl overflow-hidden flex flex-col flex-1">
            {/* Editor Toolbar */}
            <div className="bg-[#080d1a] px-3 sm:px-4 py-2 sm:py-2.5 border-b border-gray-800/80 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <FileCode size={14} className="text-cyan-400" />
                <span className="font-bold text-white text-[11px] sm:text-xs">Editor</span>
                <span className="text-[10px] text-gray-500 font-normal">
                  ({getLanguageName(selectedLang)})
                </span>
                <span className="hidden sm:inline-block text-[10px] bg-cyan-950/60 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/30 font-bold">
                  Write Logic
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Mobile back to problem button */}
                <button
                  onClick={() => setMobileTab('problem')}
                  className="lg:hidden px-2 py-1 rounded-lg text-[10px] text-cyan-300 bg-cyan-950/50 border border-cyan-700/50 flex items-center gap-1 font-bold"
                >
                  <BookOpen size={11} />
                  <span>Spec</span>
                </button>

                <button
                  onClick={() => setShowSolution(!showSolution)}
                  className="px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] text-gray-400 hover:text-cyan-300 hover:bg-gray-800 transition-colors flex items-center gap-1"
                  title="View full solution"
                >
                  <Eye size={12} />
                  <span className="hidden sm:inline">{showSolution ? 'Hide Solution' : 'Solution'}</span>
                  <span className="sm:hidden">Sol</span>
                </button>

                <button
                  onClick={handleResetCode}
                  className="px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex items-center gap-1"
                  title="Reset to starter template"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Reference Solution Banner (If Toggled) */}
            {showSolution && (
              <div className="bg-purple-950/40 border-b border-purple-500/30 p-3 text-xs font-mono">
                <div className="flex items-center justify-between mb-1 text-purple-300 font-bold">
                  <span>Reference Working Solution:</span>
                  <button
                    onClick={() => {
                      setUserCode(challenge.codeSnippet);
                      setShowSolution(false);
                    }}
                    className="text-[11px] text-cyan-300 hover:underline"
                  >
                    Copy to Editor
                  </button>
                </div>
                <pre className="text-emerald-300 text-xs overflow-x-auto max-h-36 p-2 bg-[#050914] rounded-lg">
                  <code>{challenge.codeSnippet}</code>
                </pre>
              </div>
            )}

            {/* REAL EDITABLE CODE TEXTAREA WITH LINE NUMBERS */}
            <div className="relative flex-1 flex bg-[#060a14] min-h-[300px] max-h-[420px] overflow-hidden">
              {/* Line Numbers Column */}
              <div className="w-10 py-3 bg-[#050812] select-none text-right pr-2 text-gray-600 font-mono text-xs leading-6 border-r border-gray-800/80">
                {Array.from({ length: Math.max(12, lineCount) }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              {/* Editable Code Textarea */}
              <textarea
                ref={textareaRef}
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                placeholder="Write your code here..."
                className="flex-1 p-3 bg-transparent text-emerald-300 font-mono text-xs sm:text-sm leading-6 resize-none focus:outline-none selection:bg-cyan-500/30 overflow-y-auto whitespace-pre"
              />
            </div>
          </div>

          {/* ========================================================= */}
          {/* TEST CASES CONSOLE & RUNNER */}
          {/* ========================================================= */}
          <div className="bg-[#0b1120] border border-gray-800/80 rounded-2xl p-4 shadow-xl space-y-3">
            {/* Header with Run & Submit Buttons */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <Terminal size={14} className="text-cyan-400" />
                <span className="font-bold text-white">Test Cases & Evaluation</span>
              </div>

              <div className="flex items-center gap-2">
                {/* Run Code Button */}
                <button
                  onClick={handleRunCode}
                  disabled={isEvaluating}
                  className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-50 active:scale-95 shadow-sm"
                >
                  <Play size={12} className={isEvaluating ? 'animate-spin' : ''} />
                  <span>{isEvaluating ? 'Evaluating...' : 'Run Code'}</span>
                </button>

                {/* Submit Code Button */}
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

            {/* Test Case Selection Tabs */}
            <div className="flex items-center gap-1.5 font-mono text-xs border-b border-gray-800 pb-2">
              {challenge.testCases.map((tc, idx) => {
                const caseResult = evalResult?.caseResults?.[idx];
                return (
                  <button
                    key={tc.id}
                    onClick={() => setActiveTestCaseIndex(idx)}
                    className={`px-3 py-1 rounded-lg transition-colors font-bold flex items-center gap-1.5 ${
                      activeTestCaseIndex === idx
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-[#060a14] text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    <span>{tc.isEdgeCase ? 'Edge Case' : `Case ${idx + 1}`}</span>
                    {caseResult && (
                      <span className={caseResult.passed ? 'text-emerald-400' : 'text-rose-400'}>
                        {caseResult.passed ? '✓' : '✗'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Test Case Details */}
            {challenge.testCases[activeTestCaseIndex] && (
              <div className="bg-[#060a14] p-3.5 rounded-xl border border-gray-800 font-mono text-xs space-y-2">
                <div>
                  <span className="text-gray-500 text-[10px] uppercase block">Input:</span>
                  <span className="text-cyan-300 font-bold">{challenge.testCases[activeTestCaseIndex].input}</span>
                </div>

                <div>
                  <span className="text-gray-500 text-[10px] uppercase block">Expected Output:</span>
                  <span className="text-emerald-400 font-bold">{challenge.testCases[activeTestCaseIndex].expectedOutput}</span>
                </div>

                {/* If test was run, show actual user output! */}
                {evalResult && evalResult.caseResults[activeTestCaseIndex] && (
                  <div className="pt-2 border-t border-gray-800/80">
                    <span className="text-gray-500 text-[10px] uppercase block">Your Code Output:</span>
                    <span className={`font-bold ${evalResult.caseResults[activeTestCaseIndex].passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {evalResult.caseResults[activeTestCaseIndex].actual}
                    </span>
                    <span className={`ml-2 text-[11px] px-2 py-0.5 rounded ${
                      evalResult.caseResults[activeTestCaseIndex].passed
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-950/60 text-rose-300 border border-rose-500/30'
                    }`}>
                      {evalResult.caseResults[activeTestCaseIndex].passed ? 'Passed ✓' : 'Wrong Answer ✗'}
                    </span>
                    {evalResult.caseResults[activeTestCaseIndex].logs && (
                      <div className="mt-2 p-2 bg-black/50 rounded-lg border border-gray-800 text-[11px] font-mono text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {evalResult.caseResults[activeTestCaseIndex].logs}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Overall Run Result Status Bar */}
            {evalResult && (
              <div className={`p-3 rounded-xl border font-mono text-xs flex items-center justify-between ${
                evalResult.passed
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
              }`}>
                <div className="flex items-center gap-2">
                  {evalResult.passed ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span className="font-bold">
                    {evalResult.passed
                      ? `Passed all ${evalResult.totalCases} test cases! (Runtime: ${evalResult.runtimeMs}ms)`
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

      {/* ========================================================= */}
      {/* MOBILE STICKY BOTTOM ACTION BAR (Quick Run & Spec Switch) */}
      {/* ========================================================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080d1a]/95 backdrop-blur-lg border-t border-gray-800/90 px-3 py-2.5 flex items-center justify-between gap-2 shadow-2xl">
        <button
          onClick={() => setMobileTab(mobileTab === 'problem' ? 'editor' : 'problem')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-gray-200 font-mono text-xs font-bold border border-gray-700 transition-colors shrink-0"
        >
          {mobileTab === 'problem' ? (
            <>
              <Code2 size={13} className="text-purple-400" />
              <span>Editor</span>
            </>
          ) : (
            <>
              <BookOpen size={13} className="text-cyan-400" />
              <span>Problem</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunCode}
            disabled={isEvaluating}
            className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-750 text-white border border-gray-700 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-50 active:scale-95 shadow-sm"
          >
            <Play size={12} className={isEvaluating ? 'animate-spin' : ''} />
            <span>{isEvaluating ? 'Testing...' : 'Run'}</span>
          </button>

          <button
            onClick={handleSubmitCode}
            disabled={isEvaluating}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all disabled:opacity-50 active:scale-95 shadow-lg"
          >
            <Check size={13} />
            <span>Submit</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* LEETCODE VERDICT MODAL (Accepted / Wrong Answer) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showVerdictModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`max-w-md w-full rounded-3xl p-6 border shadow-2xl relative ${
                isFinalAccepted
                  ? 'bg-[#081824] border-emerald-500/50'
                  : 'bg-[#180a14] border-rose-500/50'
              }`}
            >
              {isFinalAccepted ? (
                <div>
                  <div className="w-12 h-12 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto mb-3 shadow-lg">
                    <Trophy size={26} />
                  </div>

                  <h3 className="text-xl font-black text-center text-white mb-1">
                    Accepted 🎉
                  </h3>
                  <p className="text-xs text-emerald-300 text-center font-mono mb-4">
                    Your code passed all test cases cleanly!
                  </p>

                  {/* LeetCode Runtime & Memory Stats */}
                  <div className="grid grid-cols-2 gap-2.5 mb-5 font-mono text-xs">
                    <div className="bg-[#040e16] p-2.5 rounded-xl border border-emerald-500/30 text-center">
                      <span className="text-gray-400 block text-[10px]">Runtime</span>
                      <span className="text-emerald-300 font-bold text-sm">{evalResult?.runtimeMs || 35} ms</span>
                      <span className="text-[10px] text-gray-500 block">Beats 95.4%</span>
                    </div>

                    <div className="bg-[#040e16] p-2.5 rounded-xl border border-emerald-500/30 text-center">
                      <span className="text-gray-400 block text-[10px]">Memory</span>
                      <span className="text-cyan-300 font-bold text-sm">16.2 MB</span>
                      <span className="text-[10px] text-gray-500 block">Beats 91.2%</span>
                    </div>
                  </div>

                  <div className="bg-[#05141e] p-2.5 rounded-xl border border-emerald-500/20 mb-5 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-1.5 text-yellow-400 font-bold">
                      <Zap size={13} />
                      <span>+{xpEarned} XP</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                      <Flame size={13} />
                      <span>Streak: {langProg?.streak || 1}</span>
                    </div>
                    <div className="text-emerald-300 font-bold">
                      Problem {currentLevel} Solved!
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setShowVerdictModal(false)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl text-xs font-mono transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleNextLevel}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-2.5 rounded-xl text-xs font-mono shadow-lg transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Unlock Level {currentLevel + 1}</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="w-12 h-12 bg-rose-500/20 border border-rose-500/40 rounded-2xl flex items-center justify-center text-rose-400 mx-auto mb-3 shadow-lg">
                    <XCircle size={26} />
                  </div>

                  <h3 className="text-xl font-black text-center text-white mb-1">
                    Wrong Answer ❌
                  </h3>
                  <p className="text-xs text-rose-300 text-center font-mono mb-4">
                    Your code output did not match the expected test case output.
                  </p>

                  <div className="bg-[#0e040c] p-3 rounded-xl border border-rose-500/30 text-xs font-mono space-y-1 mb-5">
                    <p className="text-gray-400">
                      Check your logic in the code editor, review the Smart Thinking tab, or view the reference solution to see how it works!
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        setShowVerdictModal(false);
                        setShowSolution(true);
                      }}
                      className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2.5 rounded-xl text-xs font-mono transition-colors"
                    >
                      View Solution
                    </button>
                    <button
                      onClick={() => setShowVerdictModal(false)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2.5 rounded-xl text-xs font-mono transition-colors"
                    >
                      Edit Code
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notebook Scratchpad Modal */}
      <NotebookScratchpad
        isOpen={showNotebook}
        onClose={() => setShowNotebook(false)}
      />

      {/* Bottom Ad */}
      <div className="max-w-[1600px] w-full mx-auto px-4 pb-4">
        <AdSlot slotId="game-arena-bottom" size="banner" />
      </div>

      {/* Global Cyberpunk Footer */}
      <Footer />
    </div>
  );
}

export default function InfiniteGamePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center text-cyan-400 font-mono gap-3">
        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-cyan-500/40 shadow-lg animate-pulse">
          <Image src="/logo.jpg" alt="INVARIX" fill className="object-cover" />
        </div>
        <span className="text-xs tracking-wider animate-pulse">Loading INVARIX Arena...</span>
      </div>
    }>
      <GameContent />
    </Suspense>
  );
}
