'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Code2, Play, Target, Flame, Terminal, Sparkles,
  Brain, ShieldCheck, ArrowRight, PenTool, Binary,
  LineChart, Server, ShieldAlert, Check, Layers, Cpu
} from 'lucide-react';
import { DomainTrack, Language } from '@/types/game';
import { IT_TRACKS } from '@/lib/track-engine';
import { getLanguageIcon, getLanguageName } from '@/lib/game-engine';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import AdSlot from '@/components/AdSlot';
import ThemeToggle from '@/components/ThemeToggle';
import GoogleLoginButton from '@/components/GoogleLoginButton';

export default function HomePage() {
  const [selectedTrack, setSelectedTrack] = useState<DomainTrack>('dsa');
  const [selectedLang, setSelectedLang] = useState<Language>('python');

  const activeTrackMeta = IT_TRACKS[selectedTrack];
  const trackLangs = activeTrackMeta.languages;

  const handleSelectTrack = (track: DomainTrack) => {
    setSelectedTrack(track);
    const validLangs = IT_TRACKS[track]?.languages || ['python'];
    if (!validLangs.includes(selectedLang)) {
      setSelectedLang(validLangs[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#060a14] text-gray-100 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#060a14]/90 backdrop-blur-md border-b border-gray-800/80 px-4 h-16 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <Logo size="md" showTagline={true} />

          <div className="flex items-center gap-2.5 sm:gap-4 text-xs font-mono">
            <Link href="/ai-guide" className="hidden md:flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors">
              <Brain size={14} />
              <span>AI Guide</span>
            </Link>
            <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">
              Dashboard
            </Link>
            <ThemeToggle />
            <GoogleLoginButton compact={true} ctaLabel="Save Levels" />

            <Link
              href={`/game?track=${selectedTrack}&lang=${selectedLang}`}
              className="hidden sm:inline-flex bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white px-3.5 sm:px-4 py-2 rounded-xl font-bold font-mono text-xs transition-all shadow-md active:scale-95"
            >
              Enter Arena
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-12 px-4 relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* INVARIX 3D Company Emblem Badge */}
            <div className="flex justify-center mb-5">
              <div className="relative group inline-flex items-center gap-3 bg-[#0a1224]/85 hover:bg-[#0d1730] border border-cyan-500/40 hover:border-cyan-400 rounded-2xl px-4 py-2 backdrop-blur-md shadow-xl transition-all duration-300">
                <div className="relative w-8 h-8 rounded-xl overflow-hidden border border-cyan-400/50 shadow-md shrink-0">
                  <Image src="/logo.jpg" alt="INVARIX" width={32} height={32} className="w-full h-full object-cover" priority />
                </div>
                <div className="text-left font-mono">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 tracking-wider">
                    <span>INVARIX ARENA</span>
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  </div>
                  <div className="text-[10px] text-cyan-400/80">INVARIANT LOGIC & AI AUDIT</div>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-950/60 to-cyan-950/60 border border-cyan-500/30 rounded-full px-4 py-1.5 mb-5 text-xs font-mono text-cyan-300 shadow-sm">
              <Sparkles size={14} className="text-cyan-400" />
              <span>Think Beyond Code. Verify Every Logic.</span>
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-4 tracking-tight">
              Think Beyond Code. <span className="gradient-text">Verify Every Logic.</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-300 font-semibold mb-3 max-w-2xl mx-auto">
              In the AI era, code generation is cheap. True software engineers stand out by proving invariants, tracing pointers, and catching edge cases.
            </p>

            <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto mb-8 leading-relaxed">
              Select your IT field and programming language below to dive straight into LeetCode-style test cases, scratchpad tracing, and verified logic challenges!
            </p>
          </motion.div>

          {/* ========================================================= */}
          {/* INTERACTIVE TRACK & LANGUAGE LAUNCHPAD (USER SELECTS FIRST) */}
          {/* ========================================================= */}
          <div className="bg-[#0b1120]/95 border border-cyan-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl max-w-3xl mx-auto text-left backdrop-blur-md">
            {/* Step 1: Track Selector */}
            <div className="mb-5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 font-bold block mb-2.5 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs">1</span>
                <span>Select Your IT Field Track:</span>
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(IT_TRACKS) as DomainTrack[]).map((tKey) => {
                  const t = IT_TRACKS[tKey];
                  const isSelected = selectedTrack === tKey;
                  return (
                    <button
                      key={tKey}
                      onClick={() => handleSelectTrack(tKey)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? 'bg-cyan-950/60 border-cyan-400 ring-1 ring-cyan-400 text-white shadow-lg'
                          : 'bg-[#060a14] border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
                      }`}
                    >
                      <div className="font-bold text-xs font-mono mb-1">{t.shortName}</div>
                      <div className="text-[10px] text-gray-400 line-clamp-1">{t.topics[0]}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Language Selector */}
            <div className="mb-6">
              <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 font-bold block mb-2.5 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs">2</span>
                <span>Choose Programming Language for {activeTrackMeta.shortName}:</span>
              </span>

              <div className="flex flex-wrap gap-2">
                {trackLangs.map((lang) => {
                  const isSelected = selectedLang === lang;
                  return (
                    <button
                      key={lang}
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono border transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'bg-purple-600 text-white border-purple-400 font-bold shadow-md'
                          : 'bg-[#060a14] border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
                      }`}
                    >
                      <span>{getLanguageIcon(lang)}</span>
                      <span>{getLanguageName(lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Launch Button */}
            <Link href={`/game?track=${selectedTrack}&lang=${selectedLang}&lvl=1`}>
              <button className="w-full bg-gradient-to-r from-cyan-600 via-purple-600 to-cyan-600 hover:from-cyan-500 hover:to-purple-500 text-white py-3.5 rounded-2xl font-mono font-bold text-sm shadow-xl active:scale-[0.99] transition-all flex items-center justify-center gap-2">
                <Play size={16} />
                <span>Enter Arena as {getLanguageName(selectedLang)} ({activeTrackMeta.shortName})</span>
                <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Top Banner Ad */}
      <div className="max-w-5xl mx-auto px-4 mb-8">
        <AdSlot slotId="home-top-banner" size="banner" />
      </div>

      {/* ========================================================= */}
      {/* INSPIRATIONAL NOTEBOOK & PEN LOGIC JOURNEY CARD */}
      {/* ========================================================= */}
      <section className="py-8 px-4">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-amber-950/40 via-[#0b1120] to-purple-950/40 border border-amber-500/30 p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg">
                <PenTool size={24} />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-300 px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-amber-500/30 mb-1.5">
                  <Sparkles size={11} />
                  <span>The Human Logic Journey</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Grab Your Notebook & Pen: Build Your Pure Logic Model
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-sans max-w-2xl">
                  Before running code or copying solutions, elite engineers write out arrays on paper and manually trace pointer transitions. INVARIX provides an integrated interactive scratchpad with trace tables so you can dry-run every loop invariant with crystal-clear human logic!
                </p>
              </div>
            </div>

            <Link href={`/game?track=${selectedTrack}&lang=${selectedLang}`}>
              <button className="shrink-0 flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold px-5 py-3 rounded-xl text-xs shadow-lg active:scale-95 transition-all">
                <PenTool size={14} />
                <span>Open Scratchpad & Solve</span>
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4 IT FIELDS SHOWCASE */}
      {/* ========================================================= */}
      <section className="py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-black gradient-text mb-2">
              Explore All 4 Specialized IT Domains
            </h2>
            <p className="text-xs font-mono text-gray-400">
              Infinite procedural problems and real test suites tailored to your engineering career path.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/game?track=dsa&lang=python"
              className="bg-[#0b1120] border border-cyan-500/30 hover:border-cyan-400 rounded-3xl p-5 flex flex-col justify-between shadow-xl hover:scale-[1.02] transition-all group"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 border border-cyan-500/30">
                  <Binary size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  Data Structures & Algorithms
                </h3>
                <p className="text-[11px] text-cyan-300 font-mono mb-2">Two Pointers · Sliding Window · DP</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Invariants, Big-O bounds, and test cases across Python, C++, Java, Rust, and Go.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono text-cyan-400">
                <span>Start DSA</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              href="/game?track=datascience&lang=python"
              className="bg-[#0b1120] border border-emerald-500/30 hover:border-emerald-400 rounded-3xl p-5 flex flex-col justify-between shadow-xl hover:scale-[1.02] transition-all group"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/30">
                  <LineChart size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  Data Science & Machine Learning
                </h3>
                <p className="text-[11px] text-emerald-300 font-mono mb-2">NumPy · Precision/Recall · SQL</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Array broadcasting, confusion matrix metrics, loss functions, and window aggregations.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono text-emerald-400">
                <span>Start Data Science</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              href="/game?track=systemdesign&lang=python"
              className="bg-[#0b1120] border border-amber-500/30 hover:border-amber-400 rounded-3xl p-5 flex flex-col justify-between shadow-xl hover:scale-[1.02] transition-all group"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3 border border-amber-500/30">
                  <Server size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  System Design & Backend
                </h3>
                <p className="text-[11px] text-amber-300 font-mono mb-2">Token Bucket · LRU · Quorum CAP</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Rate limiters, cache eviction, database index scans, and distributed consensus.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono text-amber-400">
                <span>Start Systems</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              href="/game?track=ai-audit&lang=python"
              className="bg-[#0b1120] border border-purple-500/30 hover:border-purple-400 rounded-3xl p-5 flex flex-col justify-between shadow-xl hover:scale-[1.02] transition-all group"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-3 border border-purple-500/30">
                  <ShieldAlert size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">
                  AI Code Verification
                </h3>
                <p className="text-[11px] text-purple-300 font-mono mb-2">Hallucinations · Mutable Defaults</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Spot silent AI hallucinations, SQL 3-valued logic traps, and race conditions.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono text-purple-400">
                <span>Start AI Audit</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Global Cyberpunk Footer */}
      <Footer />
    </div>
  );
}
