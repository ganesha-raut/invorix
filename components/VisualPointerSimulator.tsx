'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Eye,
  History,
  Cpu,
} from 'lucide-react';
import { LeetCodeChallenge } from '@/types/game';

interface VisualPointerSimulatorProps {
  challenge?: LeetCodeChallenge;
  array?: number[];
  target?: number;
}

interface SimStep {
  step: number;
  array: number[];
  pointers: Record<string, number>;
  highlightRange?: [number, number];
  variables: Record<string, string | number>;
  decision: string;
  isMatch: boolean;
}

function buildSimulationSteps(
  challenge?: LeetCodeChallenge,
  fallbackArray = [2, 4, 6, 8, 10, 16],
  fallbackTarget = 14
): { modeLabel: string; subtitle: string; steps: SimStep[] } {
  const titleLower = challenge?.title.toLowerCase() || '';

  // 1. Sliding Window mode
  if (titleLower.includes('sliding window')) {
    const arr = [5, 2, 10, 8, 6, 3];
    const k = 3;
    const steps: SimStep[] = [];
    let winSum = arr[0] + arr[1] + arr[2];
    let maxSum = winSum;
    steps.push({
      step: 1,
      array: arr,
      pointers: { Start: 0, End: k - 1 },
      highlightRange: [0, k - 1],
      variables: { k, windowSum: winSum, maxSum, incoming: '-', outgoing: '-' },
      decision: `Initial window [0..2] = ${arr[0]} + ${arr[1]} + ${arr[2]} = ${winSum}. maxSum = ${maxSum}.`,
      isMatch: false,
    });
    for (let i = k; i < arr.length; i++) {
      const incoming = arr[i];
      const outgoing = arr[i - k];
      winSum = winSum + incoming - outgoing;
      maxSum = Math.max(maxSum, winSum);
      const isLast = i === arr.length - 1;
      steps.push({
        step: steps.length + 1,
        array: arr,
        pointers: { Start: i - k + 1, End: i },
        highlightRange: [i - k + 1, i],
        variables: { k, windowSum: winSum, maxSum, incoming, outgoing },
        decision: `Slide window right: +nums[${i}] (${incoming}) - nums[${i - k}] (${outgoing}) => windowSum = ${winSum}, maxSum = ${maxSum}.`,
        isMatch: isLast,
      });
    }
    return {
      modeLabel: 'Sliding Window Trace',
      subtitle: 'Watch the fixed k=3 window slide in O(1) per shift without re-summing.',
      steps,
    };
  }

  // 2. Binary Search mode
  if (titleLower.includes('binary search')) {
    const arr = [12, 24, 35, 42, 58, 70, 92];
    const target = 42;
    const steps: SimStep[] = [];
    let low = 0;
    let high = arr.length - 1;
    while (low <= high) {
      const mid = low + ((high - low) >> 1);
      const isMatch = arr[mid] === target;
      steps.push({
        step: steps.length + 1,
        array: arr,
        pointers: { low, mid, high },
        highlightRange: [low, high],
        variables: { low, mid, high, 'arr[mid]': arr[mid], target },
        decision: isMatch
          ? `arr[${mid}] == ${target}. Exact target matched at index ${mid}!`
          : arr[mid] < target
          ? `arr[${mid}] (${arr[mid]}) < ${target}. Narrow interval to [${mid + 1}, ${high}].`
          : `arr[${mid}] (${arr[mid]}) > ${target}. Narrow interval to [${low}, ${mid - 1}].`,
        isMatch,
      });
      if (isMatch) break;
      if (arr[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return {
      modeLabel: 'Binary Search Trace',
      subtitle: 'Observe logarithmic [low, high] halving with overflow-safe midpoint.',
      steps,
    };
  }

  // 3. Climbing Stairs DP Table mode
  if (titleLower.includes('climbing stairs')) {
    const dp = [1, 1, 2, 3, 5, 8];
    const steps: SimStep[] = [];
    for (let i = 2; i < dp.length; i++) {
      steps.push({
        step: i - 1,
        array: dp.slice(0, i + 1),
        pointers: { 'dp[i-2]': i - 2, 'dp[i-1]': i - 1, 'dp[i]': i },
        variables: { stepIndex: i, prev2: dp[i - 2], prev1: dp[i - 1], 'dp[i]': dp[i] },
        decision: `dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]} ways.`,
        isMatch: i === dp.length - 1,
      });
    }
    return {
      modeLabel: 'DP State Transition Table',
      subtitle: 'Step through rolling memoization dp[i] = dp[i-1] + dp[i-2].',
      steps,
    };
  }

  // 4. Generic traceSteps if non-Two-Pointers track (Data Science / System Design / AI Audit)
  if (challenge && !titleLower.includes('two sum') && challenge.traceSteps.length > 0) {
    const steps: SimStep[] = challenge.traceSteps.map((ts, idx) => ({
      step: ts.step || idx + 1,
      array: [],
      pointers: {},
      variables: {
        Phase: ts.title,
        Complexity: challenge.timeComplexity,
        Space: challenge.spaceComplexity,
      },
      decision: ts.description,
      isMatch: idx === challenge.traceSteps.length - 1,
    }));
    return {
      modeLabel: 'Execution Trace Inspector',
      subtitle: `Step-by-step state evolution for ${challenge.title}`,
      steps,
    };
  }

  // 5. Default: Two Pointers Inward Squeeze
  const arr = fallbackArray;
  const target = fallbackTarget;
  const steps: SimStep[] = [];
  let l = 0;
  let r = arr.length - 1;
  while (l < r) {
    const s = arr[l] + arr[r];
    const isMatch = s === target;
    let decision = '';
    if (isMatch) {
      decision = `nums[${l}] + nums[${r}] = ${s} == target (${target}). Pair (${arr[l]}, ${arr[r]}) found! Product = ${arr[l] * arr[r]}.`;
    } else if (s < target) {
      decision = `Sum ${s} < target (${target}). Sorted invariant guarantees nums[${l}] cannot pair -> increment L++.`;
    } else {
      decision = `Sum ${s} > target (${target}). Sorted invariant guarantees nums[${r}] is too large -> decrement R--.`;
    }
    steps.push({
      step: steps.length + 1,
      array: arr,
      pointers: { L: l, R: r },
      variables: { L: l, R: r, 'nums[L]': arr[l], 'nums[R]': arr[r], sum: s, target },
      decision,
      isMatch,
    });
    if (isMatch) break;
    if (s < target) l++;
    else r--;
  }

  return {
    modeLabel: 'Two Pointers Memory Simulator',
    subtitle: 'Watch pointers L and R physically converge in memory step-by-step.',
    steps,
  };
}

export default function VisualPointerSimulator({
  challenge,
  array = [2, 4, 6, 8, 10, 16],
  target = 14,
}: VisualPointerSimulatorProps) {
  const sim = useMemo(
    () => buildSimulationSteps(challenge, array, target),
    [challenge, array, target]
  );

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(850);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, [challenge?.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= sim.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, sim.steps.length, speedMs]);

  const currentStep = sim.steps[currentStepIndex] || sim.steps[0];
  const pointerEntries = Object.entries(currentStep.pointers);

  const handleReplay = () => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  return (
    <div className="bg-[#080d1a] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Eye size={15} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white font-mono">
              {sim.modeLabel}
            </h4>
            <p className="text-[11px] text-gray-400">{sim.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 font-mono text-xs">
          <button
            onClick={() => setCurrentStepIndex((p) => Math.max(0, p - 1))}
            disabled={currentStepIndex <= 0}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-300 disabled:opacity-30 border border-gray-800 transition-colors"
            aria-label="Previous simulation step"
            title="Previous Step"
          >
            <ChevronLeft size={14} />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1 text-[11px] shadow-md transition-all active:scale-95"
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            onClick={() => setCurrentStepIndex((p) => Math.min(sim.steps.length - 1, p + 1))}
            disabled={currentStepIndex >= sim.steps.length - 1}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-300 disabled:opacity-30 border border-gray-800 transition-colors"
            aria-label="Next simulation step"
            title="Next Step"
          >
            <ChevronRight size={14} />
          </button>

          <button
            onClick={handleReplay}
            className="px-2 py-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-cyan-300 border border-gray-800 text-[10px] transition-colors ml-1"
            title="Replay from Step 1"
          >
            Replay
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-400 hover:text-white border border-gray-800 transition-colors"
            aria-label="Reset simulation"
            title="Reset"
          >
            <RotateCcw size={13} />
          </button>

          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            aria-label="Playback speed"
            className="bg-[#0e1628] border border-gray-800 text-gray-300 rounded-lg px-1.5 py-1 text-[10px] outline-none"
          >
            <option value={1300}>0.7x</option>
            <option value={850}>1x</option>
            <option value={450}>2x</option>
          </select>
        </div>
      </div>

      {/* Live Variable Tracking Registers */}
      <div className="bg-[#050812] p-3 rounded-xl border border-gray-800/80 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wider">
          <span className="flex items-center gap-1 text-cyan-300 font-bold">
            <Cpu size={12} /> Variable Register Snapshot
          </span>
          <span>
            Iteration <strong className="text-white">{currentStepIndex + 1}</strong> / {sim.steps.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          {Object.entries(currentStep.variables).map(([k, v]) => (
            <div
              key={k}
              className="px-2.5 py-1 rounded-lg bg-[#0b1120] border border-gray-800 flex items-center gap-1.5"
            >
              <span className="text-gray-400 text-[11px]">{k}:</span>
              <span className={`font-bold ${currentStep.isMatch ? 'text-emerald-400' : 'text-cyan-300'}`}>
                {String(v)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Memory Cells (when array is present) */}
      {currentStep.array.length > 0 && (
        <div className="py-3 overflow-x-auto">
          <div className="flex items-center justify-center gap-2 sm:gap-3 min-w-[320px] px-2">
            {currentStep.array.map((val, idx) => {
              const matchingPointers = pointerEntries
                .filter(([, ptrIdx]) => ptrIdx === idx)
                .map(([label]) => label);
              const inWindow =
                currentStep.highlightRange &&
                idx >= currentStep.highlightRange[0] &&
                idx <= currentStep.highlightRange[1];
              const isHighlighted = matchingPointers.length > 0 || inWindow;

              return (
                <div key={idx} className="flex flex-col items-center">
                  <div className="h-6 flex items-center justify-center mb-1 font-mono text-[10px] font-bold">
                    {matchingPointers.length > 0 ? (
                      <span
                        className={`px-1.5 py-0.5 rounded shadow ${
                          currentStep.isMatch
                            ? 'bg-emerald-500 text-black'
                            : 'bg-cyan-500 text-black'
                        }`}
                      >
                        {matchingPointers.join(' & ')} ▼
                      </span>
                    ) : (
                      <span className="opacity-0">•</span>
                    )}
                  </div>

                  <motion.div
                    animate={{ scale: isHighlighted ? 1.06 : 1 }}
                    transition={{ duration: 0.2 }}
                    className={`w-11 sm:w-13 h-11 sm:h-13 rounded-xl flex items-center justify-center font-mono font-bold text-sm border-2 transition-colors ${
                      currentStep.isMatch && matchingPointers.length > 0
                        ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                        : matchingPointers.length > 0
                        ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200'
                        : inWindow
                        ? 'bg-purple-950/40 border-purple-500/60 text-purple-200'
                        : 'bg-[#050914] border-gray-700 text-gray-400'
                    }`}
                  >
                    {val}
                  </motion.div>
                  <span className="text-[10px] font-mono text-gray-500 mt-1">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Decision Callout */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className={`p-3 rounded-xl border text-xs leading-relaxed ${
            currentStep.isMatch
              ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
              : 'bg-[#050814] border-gray-800 text-gray-300'
          }`}
        >
          <div className="flex items-start gap-2">
            <Sparkles
              size={14}
              className={currentStep.isMatch ? 'text-emerald-400 shrink-0 mt-0.5' : 'text-cyan-400 shrink-0 mt-0.5'}
            />
            <div>
              <span className="font-bold font-mono text-white mr-1.5">
                Step {currentStepIndex + 1}:
              </span>
              <span>{currentStep.decision}</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Execution History Timeline */}
      <div className="border-t border-gray-800/80 pt-3">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-gray-400 uppercase mb-2">
          <History size={12} className="text-purple-400" />
          <span>Execution History (Click any iteration to inspect)</span>
        </div>
        <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
          {sim.steps.map((s, idx) => (
            <button
              key={idx}
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIndex(idx);
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg font-mono text-[11px] flex items-center justify-between transition-colors border ${
                idx === currentStepIndex
                  ? 'bg-cyan-950/50 border-cyan-500/50 text-cyan-200'
                  : 'bg-[#050812] border-gray-800/70 text-gray-400 hover:text-gray-200'
              }`}
            >
              <span className="truncate pr-2">
                <strong className="text-gray-300">#{idx + 1}</strong> · {s.decision}
              </span>
              {s.isMatch && <span className="text-emerald-400 text-[10px] shrink-0">MATCH</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
