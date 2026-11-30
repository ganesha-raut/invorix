import { Achievement, PlayerProgress } from '@/types/game';

function getTotalSolved(p: PlayerProgress): number {
  if (!p.languages) return 0;
  return Object.values(p.languages).reduce((sum, l) => sum + (l.completedLevels?.length || 0), 0);
}

function getMaxStreak(p: PlayerProgress): number {
  if (!p.languages) return 0;
  return Math.max(...Object.values(p.languages).map(l => l.streak || 0), p.globalStreak || 0);
}

function getTotalHints(p: PlayerProgress): number {
  if (!p.languages) return 0;
  return Object.values(p.languages).reduce((sum, l) => sum + (l.hintsUsed || 0), 0);
}

export const achievements: Achievement[] = [
  {
    id: 'first_solve',
    title: 'First Blood',
    description: 'Solve your first infinite puzzle',
    icon: '🎯',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 1,
  },
  {
    id: 'ten_levels',
    title: 'Getting Started',
    description: 'Complete 10 levels across languages',
    icon: '🚀',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 10,
  },
  {
    id: 'twenty_five_levels',
    title: 'Quarter Century',
    description: 'Complete 25 levels',
    icon: '⭐',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 25,
  },
  {
    id: 'fifty_levels',
    title: 'Halfway Hero',
    description: 'Complete 50 levels',
    icon: '🏆',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 50,
  },
  {
    id: 'streak_3',
    title: 'On a Roll',
    description: 'Maintain a 3-puzzle clean streak without hints',
    icon: '🔥',
    condition: (p: PlayerProgress) => getMaxStreak(p) >= 3,
  },
  {
    id: 'streak_7',
    title: 'Logic Warrior',
    description: 'Maintain a 7-puzzle clean streak without hints',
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
    description: 'Earn 1000 XP',
    icon: '💎',
    condition: (p: PlayerProgress) => p.totalXP >= 1000,
  },
  {
    id: 'coins_50',
    title: 'Coin Collector',
    description: 'Collect 50 coins',
    icon: '🪙',
    condition: (p: PlayerProgress) => p.coins >= 50,
  },
  {
    id: 'no_hints_10',
    title: 'Pure Intellect',
    description: 'Complete 10 levels with 0 hints used',
    icon: '🧠',
    condition: (p: PlayerProgress) => getTotalSolved(p) >= 10 && getTotalHints(p) === 0,
  },
];
