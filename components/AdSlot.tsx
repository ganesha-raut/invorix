'use client';
import { useEffect, useRef } from 'react';

interface AdSlotProps {
  slotId: string;
  size: 'banner' | 'rectangle' | 'leaderboard';
  className?: string;
}

const AD_DIMENSIONS = {
  banner: { height: '90px', label: '728×90 Responsive Banner' },
  rectangle: { height: '250px', label: '300×250 Medium Rectangle' },
  leaderboard: { height: '90px', label: '728×90 Leaderboard Ad' },
};

export default function AdSlot({ slotId, size, className = '' }: AdSlotProps) {
  const adRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
  const dim = AD_DIMENSIONS[size];

  // Google AdSense strictly requires 10-digit numeric IDs
  const isNumericSlot = /^\d{8,12}$/.test(slotId.trim());

  useEffect(() => {
    if (pushedRef.current) return;
    const isLocalhost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.endsWith('.local'));

    if (!isLocalhost && isNumericSlot && adsenseClient) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        pushedRef.current = true;
      } catch {
        // Ignore adblock / pending verification gracefully
      }
    }
  }, [adsenseClient, isNumericSlot]);

  return (
    <aside
      aria-label="Sponsored placement"
      className={`overflow-hidden my-3 rounded-2xl border border-gray-800/70 bg-[#070d1b]/60 px-3 py-2 text-center flex items-center justify-center ${className}`}
      style={{ minHeight: dim.height }}
    >
      {isNumericSlot && adsenseClient ? (
        <ins
          ref={adRef}
          className="adsbygoogle w-full"
          style={{ display: 'block', minHeight: dim.height }}
          data-ad-client={adsenseClient}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="font-mono text-center space-y-0.5">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-950/50 border border-cyan-500/30 text-cyan-300 text-[10px] uppercase font-bold tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>INVARIX Partner Slot · {dim.label}</span>
          </div>
          <p className="text-[10px] text-gray-500">
            Zero-layout-shift reserved slot ({slotId}) · Non-intrusive placement
          </p>
        </div>
      )}
    </aside>
  );
}
