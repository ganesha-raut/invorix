'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Server, DollarSign, Zap, TrendingDown, Cpu,
  HardDrive, AlertTriangle, ShieldCheck, Flame,
  Sparkles, Award, ArrowRight, Gauge, Activity,
  CheckCircle2, Layers, Database, ShieldAlert,
  Globe, Sliders, ToggleLeft, ToggleRight
} from 'lucide-react';
import { Language, DomainTrack } from '@/types/game';

interface CloudCostSimulatorProps {
  challengeTitle?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  language?: Language;
  track?: DomainTrack;
}

export default function CloudCostSimulator({
  challengeTitle = 'High-Scale System Architecture',
  timeComplexity = 'O(1)',
  spaceComplexity = 'O(N)',
  language = 'python',
  track = 'systemdesign',
}: CloudCostSimulatorProps) {
  // Real User Traffic Scale (Daily Active Users / Requests)
  const [dailyUsers, setDailyUsers] = useState<number>(1000000); // Default 1M DAU / reqs
  
  // System Design Architectural Levers
  const [enableRateLimiting, setEnableRateLimiting] = useState<boolean>(true);
  const [enableCaching, setEnableCaching] = useState<boolean>(true);
  const [enableReadReplicas, setEnableReadReplicas] = useState<boolean>(true);
  const [enableCdnOffload, setEnableCdnOffload] = useState<boolean>(true);

  // Dynamic cost & scale modeling
  const metrics = useMemo(() => {
    const rps = Math.max(1, Math.round(dailyUsers / 86400));
    const peakRps = rps * 3; // 3x peak burst factor

    // UNOPTIMIZED / BLOATED ARCHITECTURE
    // Direct unindexed DB queries, no caching, no rate limit
    // Every request hits heavy backend monolith and SQL database
    const naiveInstances = Math.min(64, Math.max(3, Math.ceil(peakRps / 40)));
    const naiveEc2Cost = naiveInstances * 248; // c6i.2xlarge @ $248/mo each
    const naiveDbCost = Math.min(4200, Math.max(350, Math.round((dailyUsers / 100000) * 120))); // Heavy RDS IOPS
    const naiveTotalMonthly = naiveEc2Cost + naiveDbCost;

    // OPTIMIZED SYSTEM DESIGN ARCHITECTURE
    // Calculate reductions from architectural levers
    let effectiveTraffic = peakRps;
    let dbQueryRatio = 1.0;

    // 1. Rate limiter stops 30% bot/duplicate bursts
    if (enableRateLimiting) {
      effectiveTraffic *= 0.70;
    }
    // 2. CDN offloads 50% static/read queries at the edge
    if (enableCdnOffload) {
      effectiveTraffic *= 0.50;
    }
    // 3. In-memory LRU/Redis cache intercepts 90% of remaining database hits
    if (enableCaching) {
      dbQueryRatio = 0.10;
    }
    // 4. Read replicas spread remaining read query burden
    if (enableReadReplicas) {
      dbQueryRatio *= 0.60;
    }

    // Optimized EC2 count (lightweight t4g.small / ECS Fargate)
    const optInstances = Math.min(12, Math.max(1, Math.ceil(effectiveTraffic / 150)));
    const optEc2Cost = optInstances * 15; // t4g.small ARM node @ ~$15/mo
    const optRedisCost = enableCaching ? 35 : 0; // Small Redis ElastiCache node
    const optDbCost = Math.max(45, Math.round(naiveDbCost * dbQueryRatio));
    const optCdnCost = enableCdnOffload ? 18 : 0; // CloudFront / Cloudflare edge
    const optTotalMonthly = optEc2Cost + optRedisCost + optDbCost + optCdnCost;

    // Financial ROI
    const monthlySavings = Math.max(0, naiveTotalMonthly - optTotalMonthly);
    const annualSavings = monthlySavings * 12;
    const efficiencyPct = Math.round(((naiveTotalMonthly - optTotalMonthly) / naiveTotalMonthly) * 100);

    return {
      rps,
      peakRps,
      naiveInstances,
      naiveEc2Cost,
      naiveDbCost,
      naiveTotalMonthly,
      optInstances,
      optEc2Cost,
      optRedisCost,
      optDbCost,
      optCdnCost,
      optTotalMonthly,
      monthlySavings,
      annualSavings,
      efficiencyPct,
    };
  }, [dailyUsers, enableRateLimiting, enableCaching, enableReadReplicas, enableCdnOffload]);

  return (
    <div className="space-y-4 font-sans text-xs sm:text-sm">
      {/* ========================================================= */}
      {/* 1. EXECUTIVE IMPACT CARD */}
      {/* ========================================================= */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-cyan-950/30 to-[#0b1120] border border-emerald-500/40 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 font-bold shadow-md">
              <DollarSign size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono font-bold text-white text-xs sm:text-sm">
                  System Design & Cloud Cost Optimizer
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono font-bold">
                  High Scale • Low Cost
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans">
                कमी खर्चात लाखो युजर्स (Real Users) कसे हँडल करायचे — Architecture ROI
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-gray-400 font-mono block">ANNUAL AWS SAVINGS</span>
            <span className="font-mono font-extrabold text-sm sm:text-lg text-emerald-400">
              ${metrics.annualSavings.toLocaleString()} / yr
            </span>
          </div>
        </div>

        {/* Efficiency banner */}
        <div className="bg-[#050812] p-2.5 rounded-xl border border-gray-800 flex items-center justify-between text-[11px] font-mono mt-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <Activity size={13} className="text-cyan-400" />
            <span>Target Capacity: {dailyUsers.toLocaleString()} Real Users / Day</span>
          </div>
          <span className="text-emerald-400 font-bold">
            Cost Cut: {metrics.efficiencyPct}% Reduction!
          </span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. REAL USER TRAFFIC SLIDER */}
      {/* ========================================================= */}
      <div className="bg-[#080d1a] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-cyan-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <Gauge size={14} className="text-cyan-400" />
            <span>1. Select Real User Traffic Scale (DAU)</span>
          </span>
          <span className="text-gray-400 text-[11px] font-mono">
            Peak: {metrics.peakRps.toLocaleString()} req/sec
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { label: '50K Users', value: 50000, desc: 'Early MVP' },
            { label: '500K Users', value: 500000, desc: 'Fast Growth' },
            { label: '2M Users', value: 2000000, desc: 'Viral Scale' },
            { label: '10M Users', value: 10000000, desc: 'Enterprise' },
          ].map((t) => {
            const isSelected = dailyUsers === t.value;
            return (
              <button
                key={t.value}
                onClick={() => setDailyUsers(t.value)}
                className={`p-2 rounded-xl text-left border transition-all text-xs font-mono ${
                  isSelected
                    ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200 shadow-md font-bold'
                    : 'bg-[#060a14] border-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                <div className="text-[11px]">{t.label}</div>
                <div className="text-[9px] text-gray-500">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. ARCHITECTURAL LEVERS (कमी खर्चात कसे चालवायचे) */}
      {/* ========================================================= */}
      <div className="bg-[#080d1a] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-amber-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <Sliders size={14} className="text-amber-400" />
            <span>2. Architectural Levers (खर्च कमी करण्याचे घटक)</span>
          </span>
          <span className="text-[10px] text-gray-400 font-mono">Toggle components</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {/* Lever 1: Rate Limiter */}
          <button
            onClick={() => setEnableRateLimiting(!enableRateLimiting)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableRateLimiting
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold flex items-center gap-1">
                <span>🛡️ Token Bucket Rate Limiting</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Stops DDoS & 30% malicious bots before backend
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableRateLimiting ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          {/* Lever 2: In-Memory Cache */}
          <button
            onClick={() => setEnableCaching(!enableCaching)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableCaching
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold flex items-center gap-1">
                <span>⚡ LRU / Redis In-Memory Cache</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                90% cache hit rate; avoids expensive SQL queries
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableCaching ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          {/* Lever 3: Read Replicas & Quorum */}
          <button
            onClick={() => setEnableReadReplicas(!enableReadReplicas)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableReadReplicas
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold flex items-center gap-1">
                <span>🗄️ Quorum Read Replicas (R + W &gt; N)</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Distributes read bursts without expensive master lock
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableReadReplicas ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          {/* Lever 4: Edge CDN */}
          <button
            onClick={() => setEnableCdnOffload(!enableCdnOffload)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableCdnOffload
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold flex items-center gap-1">
                <span>🌐 Edge CDN Caching (CloudFront)</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Serves 50% static payload directly from Edge PoPs
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableCdnOffload ? 'ACTIVE' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. FINANCIAL COMPARISON: MONOLITH VS SCALED DESIGN */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* BLOATED UNOPTIMIZED MONOLITH */}
        <div className="bg-[#090d18] border border-rose-500/30 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Flame size={14} className="text-rose-500" />
              <span>Unoptimized Monolith</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-500/40 font-mono font-bold">
              EXPENSIVE 🔥
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Compute (EC2):</span>
              <span className="text-gray-200">{metrics.naiveInstances}x c6i.2xlarge (${metrics.naiveEc2Cost}/mo)</span>
            </div>
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Database IOPS:</span>
              <span className="text-rose-400">${metrics.naiveDbCost.toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-gray-300">Total Monthly Cost:</span>
              <span className="text-rose-400 font-extrabold">
                ${metrics.naiveTotalMonthly.toLocaleString()} / mo
              </span>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 font-sans p-2 rounded-lg bg-rose-950/20 border border-rose-500/20 leading-relaxed">
            Direct database calls and no rate limiting trigger server crashes at high traffic spikes.
          </p>
        </div>

        {/* OPTIMIZED SYSTEM DESIGN */}
        <div className="bg-[#07131a] border border-emerald-500/40 rounded-2xl p-4 space-y-3 shadow-emerald-950/20 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Sparkles size={14} className="text-emerald-400" />
              <span>Low-Cost High-Scale Design</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono font-bold">
              OPTIMIZED ⚡
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Compute (EC2/ARM):</span>
              <span className="text-emerald-300">{metrics.optInstances}x t4g.small (${metrics.optEc2Cost}/mo)</span>
            </div>
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Database + Cache:</span>
              <span className="text-emerald-300">${(metrics.optDbCost + metrics.optRedisCost).toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-gray-300">Total Monthly Cost:</span>
              <span className="text-emerald-400 font-extrabold">
                ${metrics.optTotalMonthly.toLocaleString()} / mo
              </span>
            </div>
          </div>

          <p className="text-[11px] text-gray-300 font-sans p-2 rounded-lg bg-emerald-950/20 border border-emerald-500/30 leading-relaxed">
            Handles millions of real users effortlessly with 99.99% uptime and sub-10ms response times!
          </p>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. ARCHITECTURAL SUMMARY: REAL USERS KASE HANDLE KARAYCHE */}
      {/* ========================================================= */}
      <div className="bg-[#080d1a] border border-cyan-500/30 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
          <Award size={15} className="text-cyan-400" />
          <span>Real Users कमी खर्चात कसे हँडल करायचे? (Architecture Blueprint)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-emerald-400 font-mono font-bold block">१. रेट लिमिटिंग (Token Bucket):</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              बॉट रिक्वेस्ट्स आणि वारंवार होणारे रिफ्रेशेस गेटवेवरच रोखले जातात, ज्यामुळे सर्व्हरवर फुकटचा भार पडत नाही.
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-cyan-400 font-mono font-bold block">२. इन-मेमरी कॅशिंग (LRU / Redis):</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              वारंवार लागणारा डेटा RAM मध्ये असतो. डेटाबेसवर ९०% कमी लोड येतो आणि लाखो रुपयांची DB IOPS बचत होते.
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-purple-400 font-mono font-bold block">३. Quorum Read Replicas (R + W &gt; N):</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              वाचण्याचे काम अनेक स्वस्त रीड-रेप्लिकांवर विभागले जाते. मुख्य डेटाबेस कधीही हँग किंवा ब्लॉक होत नाही.
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-amber-400 font-mono font-bold block">४. CDN Edge Caching:</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              युजरच्या जवळ असणाऱ्या एज सर्व्हर्सवरून डेटा पुरवला जातो, ज्यामुळे बँडविड्थ आणि लेटन्सी दोन्ही कमी होतात.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
