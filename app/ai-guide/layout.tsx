import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Code Verification Playbook',
  description:
    'Learn how senior engineers spot LLM hallucinations, Python mutable defaults, SQL 3-valued logic traps, and concurrency defects.',
  alternates: { canonical: '/ai-guide' },
  openGraph: {
    title: 'INVARIX AI Code Verification Playbook',
    description:
      'Master deterministic reasoning and spot subtle AI-generated code bugs before production.',
    url: '/ai-guide',
  },
};

export default function AiGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
