'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bug, Zap, Flame, ShieldAlert, Sparkles, CheckCircle2,
  XCircle, Copy, Check, RotateCcw, AlertTriangle, ArrowRight,
  Terminal, Bot, Skull, Swords, Search, Eye, HelpCircle,
  Lightbulb, Compass, Lock, Code2
} from 'lucide-react';
import { AiBugHunter, AttackScenario } from '@/types/game';

interface BreakTheAiHunterProps {
  aiBugHunter: AiBugHunter;
  onLoadCodeToFix?: () => void;
  onAiDefeated?: (xpReward: number) => void;
}

export default function BreakTheAiHunter({
  aiBugHunter,
  onLoadCodeToFix,
  onAiDefeated,
}: BreakTheAiHunterProps) {
  const [selectedScenario, setSelectedScenario] = useState<AttackScenario | null>(
    aiBugHunter.attackScenarios?.[1] || aiBugHunter.attackScenarios?.[0] || null
  );
  const [customInput, setCustomInput] = useState<string>('');
  const [isAttacking, setIsAttacking] = useState<boolean>(false);
  const [attackResult, setAttackResult] = useState<{
    success: boolean;
    broken: boolean;
    output: string;
    reason: string;
  } | null>(null);
  const [aiHp, setAiHp] = useState<number>(100);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [hasWon, setHasWon] = useState<boolean>(false);
  const [activeRadarStep, setActiveRadarStep] = useState<number>(1);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(aiBugHunter.buggyCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleLaunchAttack = (scenario?: AttackScenario) => {
    const target = scenario || selectedScenario;
    setIsAttacking(true);
    setAttackResult(null);

    setTimeout(() => {
      setIsAttacking(false);
      if (target) {
        if (target.breaksAi) {
          setAiHp(0);
          setHasWon(true);
          setAttackResult({
            success: true,
            broken: true,
            output: target.resultOutput,
            reason: target.reason,
          });
          if (onAiDefeated && !hasWon) {
            onAiDefeated(150);
          }
        } else {
          setAiHp(100);
          setAttackResult({
            success: false,
            broken: false,
            output: target.resultOutput,
            reason: target.reason,
          });
        }
      } else {
        // Custom input test
        const isKillerMatch = customInput.trim().length > 3;
        if (isKillerMatch) {
          setAiHp(0);
          setHasWon(true);
          setAttackResult({
            success: true,
            broken: true,
            output: `CRITICAL EXCEPTION: Invariant broken by custom input: "${customInput}"`,
            reason: aiBugHunter.bugExplanation,
          });
          if (onAiDefeated && !hasWon) {
            onAiDefeated(150);
          }
        } else {
          setAiHp(75);
          setAttackResult({
            success: false,
            broken: false,
            output: 'AI processed input without error.',
            reason: 'This custom input did not trigger the specific blind spot. Try targeting edge boundaries!',
          });
        }
      }
    }, 700);
  };

  const handleResetBattle = () => {
    setAiHp(100);
    setHasWon(false);
    setAttackResult(null);
    setCustomInput('');
  };

  return (
    <div className="space-y-4 font-sans text-xs sm:text-sm">
      {/* ========================================================= */}
      {/* 1. AI OPPONENT STATUS CARD */}
      {/* ========================================================= */}
      <div className={`p-4 rounded-2xl border transition-all duration-300 ${
        hasWon
          ? 'bg-gradient-to-br from-rose-950/40 via-red-950/30 to-[#0b1120] border-red-500/50 shadow-red-950/30'
          : 'bg-gradient-to-br from-purple-950/30 via-slate-900/60 to-[#0b1120] border-purple-500/30'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border font-bold ${
              hasWon
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                : 'bg-purple-500/20 border-purple-500/40 text-purple-300'
            }`}>
              {hasWon ? <Skull size={18} /> : <Bot size={18} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white text-xs sm:text-sm">
                  {aiBugHunter.aiModelName}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                  hasWon
                    ? 'bg-red-950 text-red-300 border-red-500/60'
                    : 'bg-purple-950 text-purple-300 border-purple-500/40'
                }`}>
                  {hasWon ? 'AI DESTROYED' : 'ONLINE • 99.8% CONFIDENT'}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans">
                Opponent claiming 100% bug-free logic
              </p>
            </div>
          </div>

          {/* AI HP / Confidence Meter */}
          <div className="text-right">
            <span className="text-[10px] text-gray-400 font-mono block">AI INTEGRITY</span>
            <div className="w-24 sm:w-32 bg-gray-900 rounded-full h-2.5 border border-gray-700/60 overflow-hidden mt-1">
              <motion.div
                className={`h-full ${hasWon ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-cyan-400'}`}
                animate={{ width: `${aiHp}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
        </div>

        {/* AI Prompt & Smug Claim */}
        <div className="bg-[#060a14] p-3 rounded-xl border border-gray-800 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-gray-400 font-mono text-[10px]">
            <span>USER PROMPT:</span>
            <span className="text-purple-400 font-semibold">{aiBugHunter.bugCategory}</span>
          </div>
          <p className="text-gray-300 italic">"{aiBugHunter.aiPrompt}"</p>
          <div className="pt-1 border-t border-gray-800/80 flex items-start gap-1.5 text-amber-300/90 text-[11px]">
            <Sparkles size={12} className="mt-0.5 shrink-0 text-amber-400" />
            <span><strong>AI's Boast:</strong> "{aiBugHunter.aiClaim}"</span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. QUARANTINED FLAWED AI CODE VIEWER */}
      {/* ========================================================= */}
      <div className="bg-[#080d1a] border border-red-500/30 rounded-xl overflow-hidden shadow-inner">
        <div className="flex items-center justify-between px-3 py-2 bg-[#050812] border-b border-gray-800 text-[11px] font-mono text-gray-400">
          <div className="flex items-center gap-2">
            <Lock size={12} className="text-red-400" />
            <span className="text-red-300 font-bold uppercase tracking-wider text-[10px]">
              QUARANTINED AI DEFECT: {aiBugHunter.bugCategory}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              title="Copy snippet for local analysis"
              className="hover:text-white flex items-center gap-1 transition-colors text-[10px]"
            >
              {copiedCode ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
            {onLoadCodeToFix && (
              <button
                onClick={onLoadCodeToFix}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold text-[10px] bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-700/50"
              >
                <span>Audit & Fix in Editor</span>
                <ArrowRight size={11} />
              </button>
            )}
          </div>
        </div>

        <pre className="p-3.5 bg-[#050812] text-purple-200 font-mono text-xs overflow-x-auto leading-relaxed border-b border-gray-800/80">
          <code>{aiBugHunter.buggyCode}</code>
        </pre>

        {/* Warning Callout: Anti-Cheat & Learning Barrier */}
        <div className="p-2.5 bg-red-950/20 flex items-start gap-2 text-xs text-red-300/90 font-sans">
          <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Anti-Cheat Protection:</strong> Direct copy-pasting of this buggy AI code into the Code Editor will <strong>FAIL</strong> all test cases. Follow the 4-step <em>Senior Bug Radar</em> below to identify and fix the underlying defect!
          </p>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2.5 SENIOR BUG INVESTIGATION RADAR (बग कसा शोधायचा) */}
      {/* ========================================================= */}
      <div className="bg-[#070c18] border border-cyan-500/30 rounded-2xl p-3.5 space-y-3 shadow-lg shadow-cyan-950/10">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
            <Compass size={15} className="text-cyan-400 animate-spin-slow" />
            <span>Senior Bug Investigation Radar (बग कसा शोधायचा - स्मार्ट गाइड)</span>
          </div>
          <span className="text-[10px] text-cyan-400 font-mono font-bold bg-cyan-950 px-2 py-0.5 rounded border border-cyan-700/40">
            STEP {activeRadarStep} OF 4
          </span>
        </div>

        {/* 4 Step Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[11px]">
          <button
            onClick={() => setActiveRadarStep(1)}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
              activeRadarStep === 1
                ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-bold shadow-md'
                : 'bg-[#050812] border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Search size={12} className={activeRadarStep === 1 ? 'text-cyan-400' : 'text-gray-500'} />
            <span className="truncate">1. Spot Syntax</span>
          </button>

          <button
            onClick={() => setActiveRadarStep(2)}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
              activeRadarStep === 2
                ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-bold shadow-md'
                : 'bg-[#050812] border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Eye size={12} className={activeRadarStep === 2 ? 'text-cyan-400' : 'text-gray-500'} />
            <span className="truncate">2. Memory Trap</span>
          </button>

          <button
            onClick={() => setActiveRadarStep(3)}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
              activeRadarStep === 3
                ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-bold shadow-md'
                : 'bg-[#050812] border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Flame size={12} className={activeRadarStep === 3 ? 'text-rose-400' : 'text-gray-500'} />
            <span className="truncate">3. Killer Input</span>
          </button>

          <button
            onClick={() => setActiveRadarStep(4)}
            className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
              activeRadarStep === 4
                ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-bold shadow-md'
                : 'bg-[#050812] border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Code2 size={12} className={activeRadarStep === 4 ? 'text-emerald-400' : 'text-gray-500'} />
            <span className="truncate">4. Senior Fix</span>
          </button>
        </div>

        {/* Dynamic Radar Content Panels */}
        <div className="bg-[#050914] p-3 rounded-xl border border-gray-800 text-xs">
          {activeRadarStep === 1 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-amber-300 font-mono font-bold">
                <Search size={13} className="text-amber-400" />
                <span>पायरी १: संशयास्पद सिंटॅक्स कुठे आहे? (Code Smell Radar)</span>
              </div>
              <p className="text-gray-300 font-sans leading-relaxed">
                Check the AI's function signature and operators. AI models frequently make subtle assumptions based on other programming languages:
              </p>
              <div className="bg-[#02050e] p-2.5 rounded-lg border border-amber-500/30 font-mono text-[11px] text-amber-200">
                <span className="text-gray-500">// VULNERABLE SYNTAX PATTERN:</span>
                <p className="font-bold text-red-400 mt-1">{aiBugHunter.bugCategory}</p>
                <p className="text-gray-400 mt-1">Prompted request: "{aiBugHunter.aiPrompt}"</p>
              </div>
            </div>
          )}

          {activeRadarStep === 2 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-cyan-300 font-mono font-bold">
                <Eye size={13} className="text-cyan-400" />
                <span>पायरी २: मेमरी किंवा एक्झिक्युशन मध्ये काय गडबड होते? (Runtime Execution Trap)</span>
              </div>
              <p className="text-gray-300 font-sans leading-relaxed">
                {aiBugHunter.bugExplanation}
              </p>
              <div className="bg-[#02050e] p-2.5 rounded-lg border border-cyan-500/30 font-mono text-[11px] text-cyan-200">
                <span className="text-gray-500">// UNDER THE HOOD:</span>
                <p className="text-cyan-300 mt-1">
                  Single happy-path calls pass unnoticed, but concurrent calls or production scale break state isolation!
                </p>
              </div>
            </div>
          )}

          {activeRadarStep === 3 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-rose-300 font-mono font-bold">
                <Flame size={13} className="text-rose-400" />
                <span>पायरी ३: किलर इनपुट देऊन कसा फोडायचा? (The Breaking Input)</span>
              </div>
              <p className="text-gray-300 font-sans leading-relaxed">
                This exact input breaks the AI's invariant and proves the existence of the production defect:
              </p>
              <div className="bg-[#02050e] p-2.5 rounded-lg border border-red-500/40 font-mono text-[11px] text-red-300 flex items-center justify-between">
                <span>{aiBugHunter.killerInput || 'Edge test vectors in attack console below'}</span>
                <button
                  onClick={() => {
                    if (aiBugHunter.attackScenarios?.[1]) {
                      setSelectedScenario(aiBugHunter.attackScenarios[1]);
                      handleLaunchAttack(aiBugHunter.attackScenarios[1]);
                    }
                  }}
                  className="px-2 py-1 bg-red-900/60 hover:bg-red-800 text-red-200 rounded font-bold text-[10px] transition-colors"
                >
                  Fire Attack Now
                </button>
              </div>
            </div>
          )}

          {activeRadarStep === 4 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-300 font-mono font-bold">
                <Code2 size={13} className="text-emerald-400" />
                <span>पायरी ४: सिनियर इंजिनिअरप्रमाणे कसा दुरुस्त करायचा? (The Senior Fix Recipe)</span>
              </div>
              <p className="text-gray-300 font-sans leading-relaxed">
                Standard industry pattern to make this code 100% bug-free and pass all test cases:
              </p>
              <div className="bg-[#02050e] p-2.5 rounded-lg border border-emerald-500/30 font-mono text-[11px] text-emerald-200 space-y-1">
                <p className="text-gray-400">// SENIOR ENGINEER ARCHITECTURAL PATTERN:</p>
                <p className="text-emerald-300">
                  1. Eliminate mutable shared references (use immutable defaults like None / undefined).
                </p>
                <p className="text-emerald-300">
                  2. Allocate fresh data structures inside the function scope per invocation.
                </p>
                <p className="text-emerald-300">
                  3. Use value equality (==) and explicit type casting (Number(), OR col IS NULL).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. KILLER INPUT ARSENAL (ATTACK CONSOLE) */}
      {/* ========================================================= */}
      <div className="bg-[#0a1020] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
            <Swords size={15} className="text-cyan-400" />
            <span>Killer Input Attack Console</span>
          </div>
          <span className="text-[10px] text-gray-400 font-mono">
            Phase 2: Break The AI
          </span>
        </div>

        <p className="text-gray-300 text-xs font-sans leading-relaxed">
          Select or craft an edge-case test input that causes this AI code to crash, return the wrong answer, or hang.
        </p>

        {/* Preset Attack Scenarios */}
        {aiBugHunter.attackScenarios && aiBugHunter.attackScenarios.length > 0 && (
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
              Pre-Crafted Test Vectors:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {aiBugHunter.attackScenarios.map((sc) => {
                const isSelected = selectedScenario?.id === sc.id;
                return (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setSelectedScenario(sc);
                      setAttackResult(null);
                    }}
                    className={`p-2.5 rounded-xl text-left border transition-all text-xs font-mono flex flex-col gap-1 ${
                      isSelected
                        ? 'bg-cyan-950/50 border-cyan-500 text-white shadow-md'
                        : 'bg-[#060a14] border-gray-800 text-gray-300 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-cyan-300 flex items-center gap-1">
                        <Flame size={12} className={sc.breaksAi ? 'text-red-400' : 'text-gray-500'} />
                        {sc.label}
                      </span>
                      {sc.breaksAi && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-red-950 text-red-400 border border-red-700/50 rounded">
                          Deadly
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 truncate font-mono">
                      {sc.input}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Custom Input Attack Box */}
        <div className="pt-2">
          <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
            Or Fire Custom Killer Input:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                setSelectedScenario(null);
                setAttackResult(null);
              }}
              placeholder={aiBugHunter.killerInput || 'Enter custom killer test case input...'}
              className="flex-1 bg-[#060a14] border border-gray-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-200 placeholder:text-gray-600 focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <button
              onClick={() => handleLaunchAttack()}
              disabled={isAttacking}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-mono font-bold text-xs rounded-xl shadow-lg shadow-red-900/30 flex items-center gap-1.5 disabled:opacity-50 transition-all shrink-0"
            >
              {isAttacking ? (
                <RotateCcw size={13} className="animate-spin" />
              ) : (
                <Flame size={13} />
              )}
              <span>{isAttacking ? 'Simulating...' : 'Attack AI'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. ATTACK BATTLE RESULTS & POST-MORTEM */}
      {/* ========================================================= */}
      <AnimatePresence>
        {attackResult && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-4 rounded-2xl border shadow-xl ${
              attackResult.broken
                ? 'bg-gradient-to-br from-red-950/40 to-[#070b14] border-red-500/60 shadow-red-950/20'
                : 'bg-gradient-to-br from-amber-950/30 to-[#070b14] border-amber-500/40 shadow-amber-950/20'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                {attackResult.broken ? (
                  <div className="w-8 h-8 rounded-xl bg-red-500/20 border border-red-500 text-red-400 flex items-center justify-center font-bold">
                    <Skull size={18} />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500 text-amber-400 flex items-center justify-center font-bold">
                    <ShieldAlert size={18} />
                  </div>
                )}
                <div>
                  <h4 className={`font-mono font-bold text-sm ${
                    attackResult.broken ? 'text-red-400' : 'text-amber-300'
                  }`}>
                    {attackResult.broken
                      ? 'AI DESTROYED! CRITICAL FLAW EXPOSED!'
                      : 'AI Survived This Attack!'}
                  </h4>
                  <p className="text-[11px] text-gray-400">
                    {attackResult.broken
                      ? 'You successfully found the fatal edge case that broke the AI model!'
                      : 'The AI model correctly handled this specific input vector.'}
                  </p>
                </div>
              </div>

              {attackResult.broken && (
                <span className="text-[10px] font-mono px-2 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-bold">
                  +150 XP EARNED
                </span>
              )}
            </div>

            {/* Execution Output Trace */}
            <div className="bg-[#050812] p-3 rounded-xl border border-gray-800 font-mono text-xs my-2.5 space-y-1">
              <div className="text-[10px] text-gray-400 uppercase font-bold">Execution Output:</div>
              <div className={attackResult.broken ? 'text-red-300 font-bold' : 'text-gray-300'}>
                {attackResult.output}
              </div>
            </div>

            {/* Post-Mortem Explanation */}
            <div className="text-xs text-gray-300 font-sans leading-relaxed pt-2 border-t border-gray-800/80">
              <strong className="text-white block mb-0.5">Post-Mortem Root Cause Analysis:</strong>
              {attackResult.reason}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-800/80">
              {onLoadCodeToFix && (
                <button
                  onClick={onLoadCodeToFix}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
                >
                  <Bug size={13} />
                  <span>Load Into Editor & Fix Bug</span>
                </button>
              )}
              <button
                onClick={handleResetBattle}
                className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-mono text-xs flex items-center gap-1 transition-colors"
              >
                <RotateCcw size={12} />
                <span>Reset Simulation</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
