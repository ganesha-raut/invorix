import { Achievement, PlayerProgress } from '@/types/game';

function getTotalSolved(p: PlayerProgress): number {
  const fromIds = p.solvedChallengeIds?.length || 0;
  const fromLangs = p.languages
    ? Object.values(p.languages).reduce((sum, l) => sum + (l.completedLevels?.length || 0), 0)
    : 0;
  return Math.max(fromIds, fromLangs);
}

function getMaxStreak(p: PlayerProgress): number {
  if (!p.languages) return p.globalStreak || 0;
  return Math.max(
    ...Object.values(p.languages).map((l) => l.bestStreak || l.streak || 0),
    p.globalStreak || 0
  );
}

function getTotalHints(p: PlayerProgress): number {
  if (!p.languages) return 0;
  return Object.values(p.languages).reduce((sum, l) => sum + (l.hintsUsed || 0), 0);
}

export const achievements: Achievement[] = [
  {
    id: 'first_solve',
    title: 'First Invariant',
    description: 'Solve your first logic or verification challenge',
    icon: '🎯',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 1,
  },
  {
    id: 'ai_hunter',
    title: 'AI Bug Hunter',
    description: 'Catch your first LLM hallucination or edge-case bug',
    icon: '🐛',
    condition: (p: PlayerProgress) => (p.auditedChallengeIds?.length || 0) >= 1,
  },
  {
    id: 'polyglot_3',
    title: 'Polyglot Engineer',
    description: 'Solve challenges in 2 or more tracks/languages',
    icon: '🌐',
    condition: (p: PlayerProgress) => Object.keys(p.trackProgress || {}).length >= 2,
  },
  {
    id: 'ten_levels',
    title: 'Getting Started',
    description: 'Complete 10 challenges across tracks',
    icon: '🚀',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 10,
  },
  {
    id: 'twenty_five_levels',
    title: 'Quarter Century',
    description: 'Complete 25 challenges',
    icon: '⭐',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 25,
  },
  {
    id: 'streak_3',
    title: 'On a Roll',
    description: 'Maintain a 3-challenge clean streak without hints',
    icon: '🔥',
    condition: (p: PlayerProgress) => getMaxStreak(p) >= 3,
  },
  {
    id: 'streak_7',
    title: 'Logic Warrior',
    description: 'Maintain a 7-challenge clean streak without hints',
    icon: '💫',
    condition: (p: PlayerProgress) => getMaxStreak(p) >= 7,
  },
  {
    id: 'xp_500',
    title: 'XP Grinder',
    description: 'Earn 500 XP',
    icon: '⚡',
    condition: (p: PlayerProgress) => p.totalXP >= 500,
  },
  {
    id: 'xp_1000',
    title: 'XP Legend',
    description: 'Earn 1,000 XP',
    icon: '💎',
    condition: (p: PlayerProgress) => p.totalXP >= 1000,
  },
  {
    id: 'no_hints_10',
    title: 'Pure Intellect',
    description: 'Complete 10 levels with 0 hints used',
    icon: '🧠',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 10 && getTotalHints(p) === 0,
  },
];

export function evaluateAchievements(progress: PlayerProgress): string[] {
  const existing = new Set(progress.achievements || []);
  for (const ach of achievements) {
    if (ach.condition(progress)) {
      existing.add(ach.id);
    }
  }
  return Array.from(existing);
}
