'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Brain, ShieldCheck, Terminal, AlertTriangle, CheckCircle2,
  Bug, Eye, ArrowRight, Zap, Sparkles, BookOpen, Search,
  Cpu, Award, HelpCircle
} from 'lucide-react';
import AdSlot from '@/components/AdSlot';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import GoogleLoginButton from '@/components/GoogleLoginButton';

const AUDIT_STEPS = [
  {
    step: '01',
    title: 'Never Trust, Always Trace',
    tagline: 'Treat AI as a junior developer who writes fast but hallucinates edge cases.',
    details: 'AI code often looks syntactically pristine and well-formatted, which fools the human eye. Manually trace the variable state transitions with extreme inputs (null, 0, -1, empty arrays, unicode strings).',
    icon: Eye,
  },
  {
    step: '02',
    title: 'Spot Operator Precedence & Coercion Traps',
    tagline: 'AI frequently assumes mathematical intuition instead of language-specific language specifications.',
    details: 'In Java, + has higher precedence than << bit-shift. In JavaScript, + "5" turns into a number, while "5" + 5 turns into a string. In Python, mutable default lists persist across calls. Watch out for these subtle traps.',
    icon: Bug,
  },
  {
    step: '03',
    title: 'Audit Three-Valued Logic & Concurrency',
    tagline: 'Database and async concurrency errors are where AI fails most critically.',
    details: 'In SQL, WHERE status != "INACTIVE" drops all NULL values silently! In Go, named return values are mutated by defer LIFO unwinding. Always write manual test assertions for state mutation.',
    icon: Terminal,
  },
  {
    step: '04',
    title: 'The AI Verification Checklist',
    tagline: 'Before shipping any AI-generated snippet into production, run this 5-point audit.',
    details: '1. Are default arguments mutable? 2. Is there an off-by-one boundary condition in loops? 3. Are pointer dereferences safe? 4. Does it handle empty collections? 5. What happens under concurrent thread access?',
    icon: ShieldCheck,
  },
];

const COMPARISONS = [
  {
    concept: 'Typical AI Mistake',
    example: 'def cache(x, items=[]):\n    items.append(x)\n    return items',
    flaw: 'AI assumes items is fresh each time. In reality, the list accumulates values across every function call across the entire process lifetime!',
  },
  {
    concept: 'SQL Silent Data Loss',
    example: 'SELECT * FROM users WHERE status != "BANNED";',
    flaw: 'AI assumes users with status = NULL are selected. SQL 3-valued logic evaluates NULL != "BANNED" as UNKNOWN, excluding them completely!',
  },
  {
    concept: 'Memory Order / Race Condition',
    example: 'defer cleanup(); return res;',
    flaw: 'AI assumes return happens after defer or independent of named variables. In languages like Go, defers can mutate the named return variable.',
  },
];

export default function AiGuidePage() {
  return (
    <div className="min-h-screen bg-[#050d1a] cyber-grid text-gray-100">
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050d1a]/85 backdrop-blur-md border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo size="md" showTagline={true} />
          <div className="flex items-center gap-2.5 sm:gap-3 text-xs font-mono">
            <Link href="/dashboard" className="hidden sm:inline text-gray-400 hover:text-white transition-colors">
              Dashboard
            </Link>
            <ThemeToggle />
            <GoogleLoginButton compact={true} ctaLabel="Save Levels" />
            <Link
              href="/game"
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white px-3 sm:px-4 py-2 rounded-lg font-bold transition-all"
            >
              Arena
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 px-4 py-1.5 rounded-full text-xs font-mono mb-6"
          >
            <Sparkles size={14} />
            <span>Developer Playbook · AI Era Coding & Verification</span>
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">
            How to Code, Audit & Verify in the <span className="gradient-text">AI Era</span>
          </h1>

          <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-3xl mx-auto">
            Writing syntax is no longer a developer’s bottleneck—AI generates boilerplate in seconds.
            The true competitive advantage of top software engineers is <span className="text-cyan-400 font-bold">Critical Code Auditing</span>,
            <span className="text-purple-400 font-bold"> Spotting AI Hallucinations</span>, and <span className="text-emerald-400 font-bold">Manual Deterministic Verification</span>.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/game">
              <button className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-mono font-bold px-8 py-3.5 rounded-xl shadow-lg active:scale-95 transition-all">
                <span>Practice Manual Verification Arena</span>
                <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Ad placement */}
      <div className="max-w-4xl mx-auto px-4 mb-10">
        <AdSlot slotId="ai-guide-banner" size="banner" />
      </div>

      {/* 4 Pillars of Manual Code Verification */}
      <section className="py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-white mb-2">
              The 4 Pillars of Manual Code Verification
            </h2>
            <p className="text-xs font-mono text-gray-400">
              Transform from an AI copy-paster into a Senior Code Auditor.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {AUDIT_STEPS.map((step) => (
              <div
                key={step.step}
                className="bg-[#0a1628]/80 border border-purple-500/20 rounded-2xl p-6 shadow-xl relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-500/30 text-cyan-400 flex items-center justify-center font-mono font-bold">
                    <step.icon size={20} />
                  </div>
                  <span className="font-mono text-2xl font-black text-gray-700">{step.step}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{step.title}</h3>
                <p className="text-xs text-cyan-400 font-mono mb-3">{step.tagline}</p>
                <p className="text-xs text-gray-400 leading-relaxed">{step.details}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Common AI Traps in the Wild */}
      <section className="py-12 px-4 bg-[#050a14]/60 border-y border-purple-500/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-white mb-2">
              Common AI Code Hallucinations in the Wild
            </h2>
            <p className="text-xs font-mono text-gray-400">
              Why manual testing and line-by-line tracing is indispensable.
            </p>
          </div>

          <div className="space-y-4">
            {COMPARISONS.map((c, i) => (
              <div key={i} className="bg-[#0a1628]/90 border border-purple-500/30 rounded-2xl p-6 shadow-md">
                <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold uppercase mb-2">
                  <AlertTriangle size={15} />
                  <span>{c.concept}</span>
                </div>
                <div className="code-dark-surface bg-[#050a14] p-3 rounded-xl border border-gray-800 font-mono text-xs text-emerald-300 mb-3 overflow-x-auto">
                  <pre>{c.example}</pre>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed font-mono">
                  <span className="text-amber-400 font-bold">The Flaw: </span>
                  {c.flaw}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-purple-900/40 to-cyan-900/30 border border-purple-500/40 rounded-3xl p-8 text-center shadow-2xl">
          <Cpu size={40} className="text-cyan-400 mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
            Ready to Test Your Human Logic Against AI Traps?
          </h2>
          <p className="text-xs md:text-sm text-gray-300 mb-6 max-w-xl mx-auto leading-relaxed">
            INVARIX generates infinite procedurally computed challenges across Python, JavaScript, TypeScript, Java, C++, Rust, Go, and SQL. No copy-pasting allowed.
          </p>
          <Link href="/game">
            <button className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-mono font-bold px-8 py-3.5 rounded-xl shadow-lg active:scale-95 transition-all">
              Enter Infinite Game Arena
            </button>
          </Link>
        </div>
      </section>

      {/* Global Attractive Cyberpunk Footer */}
      <Footer />
    </div>
  );
}
