import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Developer Dashboard & Analytics',
  description:
    'Track real-time problems solved, accuracy rate, learning streak, topic mastery, weekly challenges, achievements, and global leaderboard.',
  alternates: { canonical: '/dashboard' },
  openGraph: {
    title: 'INVARIX Developer Dashboard',
    description: 'Track accuracy, XP, topic completion, and engineering achievements.',
    url: '/dashboard',
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
