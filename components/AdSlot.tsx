'use client';
import { useEffect, useRef, useState } from 'react';

interface AdSlotProps {
  slotId: string;
  size: 'banner' | 'rectangle' | 'leaderboard';
  className?: string;
}

const AD_DIMENSIONS = {
  banner: { width: '100%', height: '90px', label: '728×90 Responsive Banner' },
  rectangle: { width: '100%', height: '250px', label: '300×250 Medium Rectangle' },
  leaderboard: { width: '100%', height: '90px', label: '728×90 Leaderboard Ad' },
};

export default function AdSlot({ slotId, size, className = '' }: AdSlotProps) {
  const adRef = useRef<HTMLModElement | null>(null);
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-2083887593712915';
  const dim = AD_DIMENSIONS[size];
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && adsenseClient) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        setAdLoaded(true);
      } catch (e) {
        // Fallback for adblock or pending approval
      }
    }
  }, [adsenseClient]);

  return (
    <div className={`overflow-hidden my-4 relative rounded-2xl border border-dashed border-purple-500/30 bg-[#081020]/70 p-2 text-center transition-all shadow-inner ${className}`} style={{ minHeight: dim.height }}>
      {/* Live Google AdSense Container */}
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', minHeight: dim.height }}
        data-ad-client={adsenseClient}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />

      {/* AdSense Verification & Status Overlay (Displays during local/pending review so slot is visible) */}
      <div className="flex flex-col items-center justify-center py-2 font-mono text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-[10px] uppercase font-bold tracking-wider mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Google AdSense Active · {adsenseClient}</span>
        </div>
        <p className="text-[11px] text-gray-400">
          Ad Slot: <span className="text-purple-300 font-bold">{slotId}</span> ({dim.label})
        </p>
        <p className="text-[10px] text-gray-600 mt-0.5">
          Live commercial ads populate once your domain review status is marked &quot;Ready&quot; in Google AdSense.
        </p>
      </div>
    </div>
  );
}
