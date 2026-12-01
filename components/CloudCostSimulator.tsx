'use client';
import { useState, useMemo } from 'react';
import {
  DollarSign,
  Flame,
  Sparkles,
  Award,
  Gauge,
  Activity,
  Sliders,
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
}: CloudCostSimulatorProps) {
  const [dailyUsers, setDailyUsers] = useState<number>(1000000);
  const [enableRateLimiting, setEnableRateLimiting] = useState<boolean>(true);
  const [enableCaching, setEnableCaching] = useState<boolean>(true);
  const [enableReadReplicas, setEnableReadReplicas] = useState<boolean>(true);
  const [enableCdnOffload, setEnableCdnOffload] = useState<boolean>(true);

  const metrics = useMemo(() => {
    const rps = Math.max(1, Math.round(dailyUsers / 86400));
    const peakRps = rps * 3;

    const naiveInstances = Math.min(64, Math.max(3, Math.ceil(peakRps / 40)));
    const naiveEc2Cost = naiveInstances * 248;
    const naiveDbCost = Math.min(4200, Math.max(350, Math.round((dailyUsers / 100000) * 120)));
    const naiveTotalMonthly = naiveEc2Cost + naiveDbCost;

    let effectiveTraffic = peakRps;
    let dbQueryRatio = 1.0;

    if (enableRateLimiting) effectiveTraffic *= 0.7;
    if (enableCdnOffload) effectiveTraffic *= 0.5;
    if (enableCaching) dbQueryRatio = 0.1;
    if (enableReadReplicas) dbQueryRatio *= 0.6;

    const optInstances = Math.min(12, Math.max(1, Math.ceil(effectiveTraffic / 150)));
    const optEc2Cost = optInstances * 15;
    const optRedisCost = enableCaching ? 35 : 0;
    const optDbCost = Math.max(45, Math.round(naiveDbCost * dbQueryRatio));
    const optCdnCost = enableCdnOffload ? 18 : 0;
    const optTotalMonthly = optEc2Cost + optRedisCost + optDbCost + optCdnCost;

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
      {/* 1. Executive ROI Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-cyan-950/30 to-[#0b1120] border border-emerald-500/40 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 font-bold shadow-md">
              <DollarSign size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-mono font-bold text-white text-xs sm:text-sm">
                  System Design &amp; Cloud Cost Simulator
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono font-bold">
                  High Scale · Low Cost
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                Architectural ROI modeling for {challengeTitle} at production traffic scale.
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[10px] text-gray-400 font-mono block">EST. ANNUAL SAVINGS</span>
            <span className="font-mono font-extrabold text-sm sm:text-lg text-emerald-400">
              ${metrics.annualSavings.toLocaleString()} / yr
            </span>
          </div>
        </div>

        <div className="bg-[#050812] p-2.5 rounded-xl border border-gray-800 flex items-center justify-between text-[11px] font-mono mt-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <Activity size={13} className="text-cyan-400" />
            <span>Target Capacity: {dailyUsers.toLocaleString()} Daily Active Users</span>
          </div>
          <span className="text-emerald-400 font-bold">
            Cost Cut: {metrics.efficiencyPct}%
          </span>
        </div>
      </div>

      {/* 2. Traffic Scale Selector */}
      <div className="bg-[#080d1a] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-cyan-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <Gauge size={14} className="text-cyan-400" />
            <span>1. Select Daily Active User Scale</span>
          </span>
          <span className="text-gray-400 text-[11px] font-mono">
            Peak Burst: {metrics.peakRps.toLocaleString()} req/s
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

      {/* 3. Architectural Optimization Levers */}
      <div className="bg-[#080d1a] border border-gray-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-amber-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
            <Sliders size={14} className="text-amber-400" />
            <span>2. Toggle Architectural Levers</span>
          </span>
          <span className="text-[10px] text-gray-400 font-mono">Interactive Trade-offs</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <button
            onClick={() => setEnableRateLimiting(!enableRateLimiting)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableRateLimiting
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold">Token Bucket Rate Limiter</div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Drops DDoS &amp; 30% abusive bursts at the API gateway
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableRateLimiting ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => setEnableCaching(!enableCaching)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableCaching
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold">LRU / Redis Memory Cache</div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                90% cache hit ratio eliminates redundant SQL reads
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableCaching ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => setEnableReadReplicas(!enableReadReplicas)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableReadReplicas
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold">Quorum Read Replicas (R+W &gt; N)</div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Scales read traffic horizontally off primary DB nodes
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableReadReplicas ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => setEnableCdnOffload(!enableCdnOffload)}
            className={`p-2.5 rounded-xl border text-left flex items-start justify-between transition-all ${
              enableCdnOffload
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                : 'bg-[#060a14] border-gray-800 text-gray-500'
            }`}
          >
            <div>
              <div className="font-mono font-bold">Edge CDN Caching</div>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Serves 50% static payloads from regional Edge PoPs
              </p>
            </div>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40">
              {enableCdnOffload ? 'ACTIVE' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* 4. Cost Breakdown Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-[#090d18] border border-rose-500/30 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Flame size={14} className="text-rose-500" />
              <span>Unoptimized Monolith</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-500/40 font-mono font-bold">
              UNSCALED
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Compute:</span>
              <span className="text-gray-200">{metrics.naiveInstances}x c6i.2xlarge (${metrics.naiveEc2Cost}/mo)</span>
            </div>
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">Primary DB IOPS:</span>
              <span className="text-rose-400">${metrics.naiveDbCost.toLocaleString()} / mo</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-gray-300">Monthly Spend:</span>
              <span className="text-rose-400 font-extrabold">
                ${metrics.naiveTotalMonthly.toLocaleString()} / mo
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#07131a] border border-emerald-500/40 rounded-2xl p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Sparkles size={14} className="text-emerald-400" />
              <span>Invarix Lean Architecture</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/50 font-mono font-bold">
              OPTIMIZED
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">ARM Compute:</span>
              <span className="text-emerald-300">{metrics.optInstances}x t4g.small (${metrics.optEc2Cost}/mo)</span>
            </div>
            <div className="flex justify-between pb-1 border-b border-gray-800">
              <span className="text-gray-400">DB + Cache + CDN:</span>
              <span className="text-emerald-300">
                ${(metrics.optDbCost + metrics.optRedisCost + metrics.optCdnCost).toLocaleString()} / mo
              </span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span className="text-gray-300">Monthly Spend:</span>
              <span className="text-emerald-400 font-extrabold">
                ${metrics.optTotalMonthly.toLocaleString()} / mo
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Engineering Blueprint Summary */}
      <div className="bg-[#080d1a] border border-cyan-500/30 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
          <Award size={15} className="text-cyan-400" />
          <span>Production Scaling Blueprint</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-emerald-400 font-mono font-bold block">1. Token Bucket Gateway</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Rejects bursts and abusive clients in O(1) memory before application workers or databases are touched.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-cyan-400 font-mono font-bold block">2. In-Memory Cache Tier</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Serves hot lookups from RAM via LRU/Redis, cutting expensive RDS disk IOPS by up to 90%.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-purple-400 font-mono font-bold block">3. Quorum Replicas</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Distributes read throughput across replica nodes while maintaining strong read-your-writes consistency (R + W &gt; N).
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-[#050812] border border-gray-800 space-y-1">
            <span className="text-amber-400 font-mono font-bold block">4. Edge CDN Offload</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Caches immutable assets and public responses geographically close to users, reducing origin egress.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
