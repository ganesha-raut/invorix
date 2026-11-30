'use client';
import Link from 'next/link';
import {
  Brain, Database, ShieldCheck, Zap,
  ExternalLink, Sparkles, Terminal, Heart, Code2, Globe
} from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-purple-500/20 bg-[#040812]/90 backdrop-blur-md text-gray-400 font-mono text-xs relative overflow-hidden">
      {/* Subtle Top Ambient Glow Line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Logo size="md" showTagline={true} />
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm font-sans">
              The premier LeetCode-style algorithmic and AI verification arena. Master invariants, manual testing, and mental execution tracing to build true human software engineering mastery.
            </p>

            {/* Powered by Ganesha Highlight Box */}
            <div className="pt-2">
              <a
                href="https://ganesharaut.in"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-purple-950/60 via-purple-900/30 to-cyan-950/60 border border-purple-500/40 hover:border-cyan-400 transition-all duration-300 shadow-lg hover:shadow-cyan-500/20"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white text-[11px] font-bold shadow-sm group-hover:scale-110 transition-transform">
                  G
                </div>
                <div className="text-left font-sans">
                  <span className="text-[10px] text-gray-400 block leading-tight">Architect & Creator</span>
                  <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                    <span>Powered by Ganesha</span>
                    <span className="text-[10px] text-cyan-400 font-mono">(ganesharaut.in)</span>
                    <ExternalLink size={11} className="text-gray-400 group-hover:text-cyan-300" />
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="text-white font-bold uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5 text-cyan-300">
              <Terminal size={13} />
              <span>Navigation</span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-cyan-300 transition-colors">
                  Home Arena
                </Link>
              </li>
              <li>
                <Link href="/game?track=dsa&lang=python" className="hover:text-cyan-300 transition-colors">
                  DSA Problem Arena
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-cyan-300 transition-colors">
                  Developer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/ai-guide" className="hover:text-cyan-300 transition-colors">
                  AI Verification Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Specialized Tracks Column */}
          <div>
            <h4 className="text-white font-bold uppercase text-[11px] tracking-wider mb-3 flex items-center gap-1.5 text-purple-300">
              <Code2 size={13} />
              <span>IT Tracks</span>
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/game?track=dsa&lang=python" className="hover:text-purple-300 transition-colors">
                  Data Structures & Algorithms
                </Link>
              </li>
              <li>
                <Link href="/game?track=datascience&lang=python" className="hover:text-purple-300 transition-colors">
                  Data Science & ML
                </Link>
              </li>
              <li>
                <Link href="/game?track=systemdesign&lang=python" className="hover:text-purple-300 transition-colors">
                  System Design & Backend
                </Link>
              </li>
              <li>
                <Link href="/game?track=ai-audit&lang=python" className="hover:text-purple-300 transition-colors">
                  AI Code Verification
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Attribution Bar with Ganesha's Link */}
        <div className="pt-8 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <div className="flex items-center gap-2 text-gray-500 font-sans">
            <span>&copy; 2026 INVARIX. All rights reserved.</span>
          </div>

          {/* Central Creator Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/50 border border-purple-500/30 text-purple-200">
            <span>Crafted with passion & logic ·</span>
            <a
              href="https://ganesharaut.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-cyan-300 hover:text-white underline inline-flex items-center gap-1 transition-colors"
            >
              <span>Powered by Ganesha</span>
              <ExternalLink size={10} />
            </a>
          </div>

          <div className="flex items-center gap-3 text-gray-500">
            <span>Play. Solve. Level Up.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
