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
  const [mounted, setMounted] = useState(false);

  // Google AdSense requires numeric 10-digit IDs for data-ad-slot (e.g. 1234567890).
  // Non-numeric string names cause Google's backend to return HTTP 400.
  const isNumericSlot = /^\d+$/.test(slotId.trim());

  useEffect(() => {
    setMounted(true);

    const isLocalhost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.endsWith('.local'));

    // Only fire push() if we have a valid numeric slot AND we are on a real domain
    if (!isLocalhost && isNumericSlot && adsenseClient) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        // Fallback for adblock or pending domain review
      }
    }
  }, [adsenseClient, isNumericSlot]);

  return (
    <div
      className={`overflow-hidden my-4 relative rounded-2xl border border-dashed border-cyan-500/30 bg-[#081020]/70 p-3 text-center transition-all shadow-inner ${className}`}
      style={{ minHeight: dim.height }}
    >
      {/* Live Google AdSense Container: rendered only if numeric slot is provided */}
      {isNumericSlot && (
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', minHeight: dim.height }}
          data-ad-client={adsenseClient}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      )}

      {/* AdSense Verification & Placement Box */}
      <div className="flex flex-col items-center justify-center py-2 font-mono text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-[10px] uppercase font-bold tracking-wider mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Google AdSense Slot · {adsenseClient}</span>
        </div>
        <p className="text-[11px] text-gray-400">
          Placement: <span className="text-purple-300 font-bold">{slotId}</span> ({dim.label})
        </p>
        <p className="text-[10px] text-gray-500 mt-0.5 max-w-md mx-auto">
          {isNumericSlot
            ? 'Live commercial ads populate once your domain review status is approved in Google AdSense.'
            : 'To serve live ads in production, create an Ad Unit in AdSense console and provide its 10-digit numeric ID.'}
        </p>
      </div>
    </div>
  );
}
