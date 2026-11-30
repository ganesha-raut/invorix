'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, Sparkles, Eye, Info } from 'lucide-react';

interface VisualPointerSimulatorProps {
  array?: number[];
  target?: number;
  isOpen?: boolean;
}

interface StepState {
  step: number;
  left: number;
  right: number;
  sum: number;
  decision: string;
  isMatch: boolean;
}

export default function VisualPointerSimulator({
  array = [2, 4, 6, 8, 10, 16],
  target = 14,
}: VisualPointerSimulatorProps) {
  // Compute simulation steps for Two Pointers
  const steps: StepState[] = [];
  let l = 0;
  let r = array.length - 1;
  let stepIdx = 1;

  while (l <= r) {
    const s = array[l] + array[r];
    const isMatch = s === target;
    let decision = '';

    if (isMatch) {
      decision = `Sum is ${s} == target (${target}). Target pair (${array[l]}, ${array[r]}) found! Product = ${array[l] * array[r]}.`;
      steps.push({ step: stepIdx++, left: l, right: r, sum: s, decision, isMatch: true });
      break;
    } else if (s < target) {
      decision = `Sum is ${s} < target (${target}). Since array is sorted, we MUST advance Left pointer (L++) to increase sum.`;
      steps.push({ step: stepIdx++, left: l, right: r, sum: s, decision, isMatch: false });
      l++;
    } else {
      decision = `Sum is ${s} > target (${target}). Since array is sorted, we MUST decrement Right pointer (R--) to decrease sum.`;
      steps.push({ step: stepIdx++, left: l, right: r, sum: s, decision, isMatch: false });
      r--;
    }
  }

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Auto-play timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 900);
    }
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const currentStep = steps[currentStepIndex] || steps[0];

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  return (
    <div className="bg-[#080d1a] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Eye size={15} />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 font-mono">
              <span>Live Visual Pointer & Memory Simulator</span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30">
                Phase 1
              </span>
            </h4>
            <p className="text-[11px] text-gray-400">
              Watch pointers L and R physically converge in memory step-by-step.
            </p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1 font-mono text-xs">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex <= 0}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-300 disabled:opacity-30 border border-gray-800 transition-colors"
            title="Previous Step"
          >
            <ChevronLeft size={14} />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center gap-1 text-[11px] shadow-md transition-all active:scale-95"
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            <span>{isPlaying ? 'Pause' : 'Auto Step'}</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentStepIndex >= steps.length - 1}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-300 disabled:opacity-30 border border-gray-800 transition-colors"
            title="Next Step"
          >
            <ChevronRight size={14} />
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-[#0e1628] hover:bg-[#15223c] text-gray-400 hover:text-white border border-gray-800 transition-colors ml-1"
            title="Reset Simulation"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Target & Step Stats */}
      <div className="flex items-center justify-between text-xs font-mono bg-[#050812] px-3 py-2 rounded-xl border border-gray-800/80">
        <span className="text-gray-400">
          Target Sum = <span className="text-yellow-400 font-bold">{target}</span>
        </span>
        <span className="text-gray-400">
          Step <span className="text-cyan-300 font-bold">{currentStepIndex + 1}</span> of {steps.length}
        </span>
        <span className="text-gray-400">
          Current Sum ={' '}
          <span className={`font-bold ${currentStep.isMatch ? 'text-emerald-400' : 'text-purple-300'}`}>
            {currentStep.sum}
          </span>
        </span>
      </div>

      {/* VISUAL ARRAY BOXES WITH GLOWING POINTERS */}
      <div className="py-4 overflow-x-auto">
        <div className="flex items-center justify-center gap-2 sm:gap-3 min-w-[340px] px-2">
          {array.map((val, idx) => {
            const isLeft = idx === currentStep.left;
            const isRight = idx === currentStep.right;
            const isBoth = isLeft && isRight;
            const isHighlighted = isLeft || isRight;

            return (
              <div key={idx} className="flex flex-col items-center">
                {/* Pointer Badge Top */}
                <div className="h-6 flex items-center justify-center mb-1 font-mono text-[10px] font-bold">
                  {isBoth ? (
                    <motion.span
                      layoutId="ptr-both"
                      className="px-2 py-0.5 rounded bg-yellow-500 text-black shadow-lg"
                    >
                      L & R
                    </motion.span>
                  ) : isLeft ? (
                    <motion.span
                      layoutId="ptr-left"
                      className="px-2 py-0.5 rounded bg-cyan-500 text-black shadow-lg animate-pulse"
                    >
                      L ▼
                    </motion.span>
                  ) : isRight ? (
                    <motion.span
                      layoutId="ptr-right"
                      className="px-2 py-0.5 rounded bg-purple-500 text-white shadow-lg animate-pulse"
                    >
                      R ▼
                    </motion.span>
                  ) : (
                    <span className="opacity-0">•</span>
                  )}
                </div>

                {/* Array Element Box */}
                <motion.div
                  animate={{
                    scale: isHighlighted ? 1.08 : 1,
                    borderColor: currentStep.isMatch && isHighlighted
                      ? '#10b981'
                      : isLeft
                      ? '#06b6d4'
                      : isRight
                      ? '#a855f7'
                      : '#374151',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className={`w-11 sm:w-14 h-12 sm:h-14 rounded-xl flex items-center justify-center font-mono font-bold text-sm sm:text-base border-2 shadow-inner transition-colors ${
                    currentStep.isMatch && isHighlighted
                      ? 'bg-emerald-950/80 text-emerald-300 ring-2 ring-emerald-400'
                      : isLeft
                      ? 'bg-cyan-950/70 text-cyan-200'
                      : isRight
                      ? 'bg-purple-950/70 text-purple-200'
                      : 'bg-[#050914] text-gray-400'
                  }`}
                >
                  {val}
                </motion.div>

                {/* Index Below */}
                <span className="text-[10px] font-mono text-gray-500 mt-1">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-Time Algorithmic Decision Banner */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          className={`p-3 rounded-xl border text-xs font-sans leading-relaxed ${
            currentStep.isMatch
              ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200'
              : 'bg-[#050814] border-gray-800 text-gray-300'
          }`}
        >
          <div className="flex items-start gap-2">
            <Sparkles size={14} className={currentStep.isMatch ? 'text-emerald-400 shrink-0 mt-0.5' : 'text-cyan-400 shrink-0 mt-0.5'} />
            <div>
              <span className="font-bold font-mono text-white mr-1.5">
                Step {currentStepIndex + 1} Decision:
              </span>
              <span>{currentStep.decision}</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
