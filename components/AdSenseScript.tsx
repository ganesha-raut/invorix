'use client';
import { useEffect } from 'react';

export default function AdSenseScript({ clientId }: { clientId: string }) {
  useEffect(() => {
    if (!clientId || typeof document === 'undefined') return;
    const existing = document.getElementById('invarix-adsense-loader');
    if (existing) return;

    const script = document.createElement('script');
    script.id = 'invarix-adsense-loader';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
    document.head.appendChild(script);
  }, [clientId]);

  return null;
}
