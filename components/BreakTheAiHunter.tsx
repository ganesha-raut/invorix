'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bug,
  Flame,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  Bot,
  Skull,
  Swords,
  Lock,
  Search,
  Code2,
} from 'lucide-react';
import { AiBugHunter, AttackScenario, TestCase } from '@/types/game';

interface BreakTheAiHunterProps {
  aiBugHunter: AiBugHunter;
  solutionCode?: string;
  additionalTestCases?: TestCase[];
  challengeId?: string;
  alreadyAudited?: boolean;
  onLoadCodeToFix?: () => void;
  onAiDefeated?: (xpReward: number) => void;
}

function evaluateCustomKillerInput(rawInput: string, hunter: AiBugHunter): boolean {
  const input = rawInput.trim().toLowerCase();
  if (!input) return false;

  const cat = hunter.bugCategory.toLowerCase();

  if (cat.includes('mutable default')) {
    return (
      input.includes('register_session') ||
      input.includes('twice') ||
      input.includes('2 call') ||
      input.includes('multiple') ||
      input.includes('consecutive') ||
      input.includes('user_2') ||
      input.includes('without')
    );
  }

  if (cat.includes('late binding') || cat.includes('closure')) {
    return (
      input.includes('[0]') ||
      input.includes('[1]') ||
      input.includes('funcs') ||
      input.includes('create_multipliers') ||
      input.includes('i=0') ||
      input.includes('loop')
    );
  }

  if (cat.includes('identity') || cat.includes('equality')) {
    const nums = input.match(/\d+/g)?.map(Number) || [];
    return (
      nums.some((n) => n >= 257 || n < -5) ||
      input.includes('257') ||
      input.includes('1000') ||
      input.includes('heap')
    );
  }

  if (cat.includes('coercion') || cat.includes('concatenation')) {
    return (
      input.includes('"') ||
      input.includes("'") ||
      input.includes('string') ||
      input.includes('rawinput') ||
      input.includes('105')
    );
  }

  if (cat.includes('sql') || cat.includes('three-valued') || cat.includes('null')) {
    return (
      input.includes('null') ||
      input.includes('unknown') ||
      input.includes('unverified') ||
      input.includes('is null')
    );
  }

  if (cat.includes('zerodivision') || cat.includes('zero denominator')) {
    return (
      input.includes('[0') ||
      input.includes('[]') ||
      input.includes('0, 0') ||
      input.includes('0,0') ||
      input.includes('negative') ||
      input.includes('empty') ||
      input.includes('zero')
    );
  }

  if (cat.includes('race condition') || cat.includes('synchronization')) {
    return (
      input.includes('concurrent') ||
      input.includes('thread') ||
      input.includes('parallel') ||
      input.includes('async') ||
      input.includes('race') ||
      input.includes('clock') ||
      input.includes('skew') ||
      input.includes('100')
    );
  }

  if (cat.includes('missing unmatched') || cat.includes('none')) {
    return (
      input.includes('[]') ||
      input.includes('999') ||
      input.includes('empty') ||
      input.includes('no pair') ||
      input.includes('not found') ||
      input.includes('[5]') ||
      input.includes('single')
    );
  }

  // Match against any pre-defined deadly scenario input substring
  if (hunter.attackScenarios) {
    return hunter.attackScenarios.some(
      (sc) => sc.breaksAi && input.includes(sc.input.toLowerCase().slice(0, 10))
    );
  }

  return false;
}

export default function BreakTheAiHunter({
  aiBugHunter,
  solutionCode,
  additionalTestCases = [],
  challengeId,
  alreadyAudited = false,
  onLoadCodeToFix,
  onAiDefeated,
}: BreakTheAiHunterProps) {
  const [selectedHypothesis, setSelectedHypothesis] = useState<number | null>(null);
  const [hypothesisResult, setHypothesisResult] = useState<'correct' | 'wrong' | null>(null);

  const [selectedScenario, setSelectedScenario] = useState<AttackScenario | null>(
    aiBugHunter.attackScenarios?.[0] || null
  );
  const [customInput, setCustomInput] = useState<string>('');
  const [isAttacking, setIsAttacking] = useState<boolean>(false);
  const [attackResult, setAttackResult] = useState<{
    success: boolean;
    broken: boolean;
    output: string;
    reason: string;
  } | null>(null);

  const [aiHp, setAiHp] = useState<number>(alreadyAudited ? 0 : 100);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [hasWon, setHasWon] = useState<boolean>(alreadyAudited);

  useEffect(() => {
    setSelectedHypothesis(null);
    setHypothesisResult(null);
    setSelectedScenario(aiBugHunter.attackScenarios?.[0] || null);
    setCustomInput('');
    setAttackResult(null);
    setAiHp(alreadyAudited ? 0 : 100);
    setHasWon(alreadyAudited);
  }, [challengeId, aiBugHunter, alreadyAudited]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(aiBugHunter.buggyCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleCheckHypothesis = () => {
    if (selectedHypothesis === null) return;
    const correctIdx = aiBugHunter.correctOptionIndex ?? 0;
    if (selectedHypothesis === correctIdx) {
      setHypothesisResult('correct');
    } else {
      setHypothesisResult('wrong');
    }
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
        const isKillerMatch = evaluateCustomKillerInput(customInput, aiBugHunter);
        if (isKillerMatch) {
          setAiHp(0);
          setHasWon(true);
          setAttackResult({
            success: true,
            broken: true,
            output: `CRITICAL EXCEPTION TRIGGERED by input: "${customInput.trim()}"`,
            reason: aiBugHunter.bugExplanation,
          });
          if (onAiDefeated && !hasWon) {
            onAiDefeated(150);
          }
        } else {
          setAiHp((prev) => Math.max(50, prev));
          setAttackResult({
            success: false,
            broken: false,
            output: 'AI handled this input without triggering an invariant failure.',
            reason:
              'This test vector did not hit the AI’s blind spot. Inspect null/empty values, consecutive calls, concurrency, or boundary limits.',
          });
        }
      }
    }, 500);
  };

  const handleResetBattle = () => {
    setAiHp(100);
    setHasWon(false);
    setAttackResult(null);
    setCustomInput('');
    setSelectedHypothesis(null);
    setHypothesisResult(null);
  };

  return (
    <div className="space-y-4 font-sans text-xs sm:text-sm">
      {/* 1. AI Opponent Header Card */}
      <div
        className={`p-4 rounded-2xl border transition-all duration-300 ${
          hasWon
            ? 'bg-gradient-to-br from-rose-950/40 via-red-950/30 to-[#0b1120] border-red-500/50'
            : 'bg-gradient-to-br from-purple-950/30 via-slate-900/60 to-[#0b1120] border-purple-500/30'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border font-bold ${
                hasWon
                  ? 'bg-red-500/20 border-red-500 text-red-400'
                  : 'bg-purple-500/20 border-purple-500/40 text-purple-300'
              }`}
            >
              {hasWon ? <Skull size={18} /> : <Bot size={18} />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-white text-xs sm:text-sm">
                  {aiBugHunter.aiModelName}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                    hasWon
                      ? 'bg-red-950 text-red-300 border-red-500/60'
                      : 'bg-purple-950 text-purple-300 border-purple-500/40'
                  }`}
                >
                  {hasWon ? 'FLAW EXPOSED' : '99.8% CONFIDENT'}
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Audit the AI snippet below and prove its hidden flaw without trusting happy-path tests.
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[10px] text-gray-400 font-mono block">AI INTEGRITY</span>
            <div className="w-24 sm:w-28 bg-gray-900 rounded-full h-2.5 border border-gray-700/60 overflow-hidden mt-1">
              <motion.div
                className={`h-full ${hasWon ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-cyan-400'}`}
                animate={{ width: `${aiHp}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>
        </div>

        <div className="bg-[#060a14] p-3 rounded-xl border border-gray-800 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-gray-400 font-mono text-[10px]">
            <span>ORIGINAL PROMPT</span>
            <span className="text-purple-400 font-semibold">AUDIT MODE</span>
          </div>
          <p className="text-gray-300 italic">&ldquo;{aiBugHunter.aiPrompt}&rdquo;</p>
          <div className="pt-1 border-t border-gray-800/80 flex items-start gap-1.5 text-amber-300/90 text-[11px]">
            <Sparkles size={12} className="mt-0.5 shrink-0 text-amber-400" />
            <span>
              <strong>AI&apos;s Claim:</strong> &ldquo;{aiBugHunter.aiClaim}&rdquo;
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quarantined AI Code Snippet */}
      <div className="bg-[#080d1a] border border-red-500/30 rounded-xl overflow-hidden shadow-inner">
        <div className="flex items-center justify-between px-3 py-2 bg-[#050812] border-b border-gray-800 text-[11px] font-mono text-gray-400">
          <div className="flex items-center gap-2">
            <Lock size={12} className="text-red-400" />
            <span className="text-red-300 font-bold uppercase tracking-wider text-[10px]">
              QUARANTINED AI IMPLEMENTATION
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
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
                <span>Open Fix Starter</span>
                <ArrowRight size={11} />
              </button>
            )}
          </div>
        </div>

        <pre className="code-dark-surface p-3.5 bg-[#050812] text-purple-200 font-mono text-xs overflow-x-auto leading-relaxed border-b border-gray-800/80">
          <code>{aiBugHunter.buggyCode}</code>
        </pre>

        <div className="p-2.5 bg-red-950/20 flex items-start gap-2 text-xs text-red-300/90">
          <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Audit Guard:</strong> Submitting this unmodified AI snippet fails hidden edge-case checks. Diagnose the defect below before fixing it in the Editor.
          </p>
        </div>
      </div>

      {/* 3. Step 1: Learner Defect Classification (Does NOT spoil the answer!) */}
      {aiBugHunter.identificationOptions && aiBugHunter.identificationOptions.length > 0 && (
        <div className="bg-[#070c18] border border-cyan-500/30 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
              <Search size={14} className="text-cyan-400" />
              <span>Step 1: Identify the Hidden Defect Hypothesis</span>
            </div>
            {hypothesisResult === 'correct' && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                VERIFIED ✓
              </span>
            )}
          </div>

          <div className="space-y-2">
            {aiBugHunter.identificationOptions.map((opt, idx) => {
              const isSelected = selectedHypothesis === idx;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedHypothesis(idx);
                    setHypothesisResult(null);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs font-mono transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-cyan-950/60 border-cyan-400 text-white'
                      : 'bg-[#050812] border-gray-800 text-gray-300 hover:border-gray-700'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold border ${
                      isSelected
                        ? 'bg-cyan-500 text-black border-cyan-400'
                        : 'bg-gray-900 text-gray-400 border-gray-700'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              onClick={handleCheckHypothesis}
              disabled={selectedHypothesis === null}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-mono font-bold text-xs transition-colors"
            >
              Verify Diagnosis
            </button>
            {hypothesisResult === 'wrong' && (
              <span className="text-xs text-rose-400 font-mono flex items-center gap-1">
                <XCircle size={13} /> Incorrect hypothesis — inspect lines carefully and try again.
              </span>
            )}
            {hypothesisResult === 'correct' && (
              <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 size={13} /> Exact match! Now prove it with a Killer Input below.
              </span>
            )}
          </div>
        </div>
      )}

      {/* 4. Step 2: Killer Input Attack Console */}
      <div className="bg-[#0a1020] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
            <Swords size={15} className="text-cyan-400" />
            <span>Step 2: Break the AI with a Killer Input</span>
          </div>
          <span className="text-[10px] text-gray-400 font-mono">Falsification Test</span>
        </div>

        <p className="text-gray-300 text-xs leading-relaxed">
          Choose a test vector or craft your own input that causes the AI code above to crash or return the wrong result.
        </p>

        {aiBugHunter.attackScenarios && aiBugHunter.attackScenarios.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {aiBugHunter.attackScenarios.map((sc) => {
              const isSelected = selectedScenario?.id === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => {
                    setSelectedScenario(sc);
                    setCustomInput('');
                    setAttackResult(null);
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all text-xs font-mono flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-cyan-950/50 border-cyan-500 text-white shadow-md'
                      : 'bg-[#060a14] border-gray-800 text-gray-300 hover:border-gray-700'
                  }`}
                >
                  <span className="font-bold text-[11px] text-cyan-300 flex items-center gap-1">
                    <Flame size={12} className="text-amber-400" />
                    {sc.label}
                  </span>
                  <span className="text-[10px] text-gray-400 truncate">{sc.input}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="pt-1">
          <label className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
            Or Test Custom Adversarial Input:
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
              placeholder="e.g. [], target = 999, token_id = 1000, status = NULL..."
              className="flex-1 bg-[#060a14] border border-gray-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-200 placeholder:text-gray-600 focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={() => handleLaunchAttack()}
              disabled={isAttacking || (!selectedScenario && !customInput.trim())}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-mono font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 disabled:opacity-50 transition-all shrink-0"
            >
              {isAttacking ? <RotateCcw size={13} className="animate-spin" /> : <Flame size={13} />}
              <span>{isAttacking ? 'Testing...' : 'Attack AI'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. Evaluation Output & Post-Audit Reveal (Only shown AFTER attempting/breaking) */}
      <AnimatePresence>
        {(attackResult || hasWon) && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl border shadow-xl space-y-3 ${
              hasWon || attackResult?.broken
                ? 'bg-gradient-to-br from-red-950/40 to-[#070b14] border-emerald-500/50'
                : 'bg-gradient-to-br from-amber-950/30 to-[#070b14] border-amber-500/40'
            }`}
          >
            {attackResult && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                        attackResult.broken
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-amber-500/20 border-amber-500 text-amber-400'
                      }`}
                    >
                      {attackResult.broken ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
                    </div>
                    <div>
                      <h4
                        className={`font-mono font-bold text-sm ${
                          attackResult.broken ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {attackResult.broken
                          ? 'AI Invariant Broken! Flaw Confirmed.'
                          : 'AI Passed That Input — Keep Hunting!'}
                      </h4>
                      <p className="text-[11px] text-gray-400">
                        {attackResult.broken
                          ? 'You proved the AI snippet fails under edge conditions.'
                          : 'Try targeting another boundary vector to expose the bug.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#050812] p-3 rounded-xl border border-gray-800 font-mono text-xs space-y-1">
                  <div className="text-[10px] text-gray-400 uppercase font-bold">Execution Output:</div>
                  <div className={attackResult.broken ? 'text-rose-300 font-bold' : 'text-gray-300'}>
                    {attackResult.output}
                  </div>
                </div>
              </>
            )}

            {/* Revealed ONLY after the AI is broken */}
            {hasWon && (
              <div className="space-y-3 pt-2 border-t border-gray-800">
                <div>
                  <h5 className="font-mono text-xs font-bold text-cyan-300 uppercase mb-1">
                    Verified Root Cause Reasoning:
                  </h5>
                  <p className="text-xs text-gray-200 leading-relaxed">{aiBugHunter.bugExplanation}</p>
                </div>

                {solutionCode && (
                  <div>
                    <h5 className="font-mono text-xs font-bold text-emerald-400 uppercase mb-1 flex items-center gap-1.5">
                      <Code2 size={13} />
                      <span>Corrected Production Implementation:</span>
                    </h5>
                    <pre className="code-dark-surface p-3 bg-[#050812] rounded-xl border border-emerald-500/30 font-mono text-xs text-emerald-300 overflow-x-auto">
                      <code>{solutionCode}</code>
                    </pre>
                  </div>
                )}

                {additionalTestCases.length > 0 && (
                  <div>
                    <h5 className="font-mono text-xs font-bold text-purple-300 uppercase mb-1">
                      Regression Test Cases:
                    </h5>
                    <div className="space-y-1.5">
                      {additionalTestCases.map((tc) => (
                        <div
                          key={tc.id}
                          className="p-2 bg-[#050812] rounded-lg border border-gray-800 font-mono text-[11px] text-gray-300"
                        >
                          <span className="text-cyan-300 font-bold">{tc.name}:</span> {tc.input} ➔{' '}
                          <span className="text-emerald-400 font-bold">{tc.expectedOutput}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {onLoadCodeToFix && (
                <button
                  onClick={onLoadCodeToFix}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
                >
                  <Bug size={13} />
                  <span>Fix in Code Editor</span>
                </button>
              )}
              <button
                onClick={handleResetBattle}
                className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-mono text-xs flex items-center gap-1 transition-colors"
              >
                <RotateCcw size={12} />
                <span>Reset Audit</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
