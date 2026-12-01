import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Coding & AI Verification Arena',
  description:
    'Solve algorithmic invariants, debug AI-generated code hallucinations, trace memory pointers step-by-step, and optimize system architectures.',
  alternates: { canonical: '/game' },
  openGraph: {
    title: 'INVARIX Arena – Algorithmic Invariants & AI Bug Auditing',
    description:
      'Think Beyond Code. Verify Every Logic. Interactive Python, JavaScript, SQL, and Systems execution arena.',
    url: '/game',
  },
};

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
