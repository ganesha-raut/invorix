import { PlayerProgress, Language, LevelResult } from '@/types/game';

export function getPlayerRank(xp: number): { title: string; badge: string; color: string } {
  if (xp < 100) return { title: 'Code Initiate', badge: '🌱', color: 'text-emerald-400' };
  if (xp < 400) return { title: 'Byte Seeker', badge: '⚡', color: 'text-cyan-400' };
  if (xp < 1000) return { title: 'Syntax Hacker', badge: '⚔️', color: 'text-purple-400' };
  if (xp < 2500) return { title: 'Logic Overlord', badge: '🧠', color: 'text-pink-400' };
  if (xp < 6000) return { title: 'Cyber Grandmaster', badge: '🏆', color: 'text-amber-400' };
  return { title: 'Quantum Legend ∞', badge: '👑', color: 'text-rose-400' };
}

/**
 * Applies level completion results.
 * If hint was used:
 * - Streak is BROKEN (streak resets to 0)!
 * - XP reward is penalized (cut by 70%).
 * If solved without hint:
 * - Streak increments by +1!
 * - Full XP and coins awarded.
 */
export function applyInfiniteLevelResult(
  progress: PlayerProgress,
  result: LevelResult
): PlayerProgress {
  if (!result.correct) return progress;

  const lang = result.language;
  const langProg = progress.languages[lang];
  const isAlreadyCompleted = langProg.completedLevels.includes(result.level);

  let xpEarned = result.xpEarned;
  let coinsEarned = result.coinsEarned;

  let newStreak = langProg.streak;

  if (result.hintUsed) {
    // Hint penalty: STREAK IS BROKEN!
    newStreak = 0;
    xpEarned = Math.max(5, Math.floor(xpEarned * 0.3)); // 70% penalty
  } else {
    // Clean solve: Increment streak!
    newStreak = langProg.streak + 1;
  }

  // Diminishing returns if repeating an already cleared level
  if (isAlreadyCompleted) {
    xpEarned = Math.max(3, Math.floor(xpEarned * 0.15));
    coinsEarned = 0;
  }

  const newBestStreak = Math.max(langProg.bestStreak, newStreak);
  const nextLevel = result.level + 1;
  const newMaxLevel = Math.max(langProg.maxUnlockedLevel, nextLevel);
  const newCompleted = isAlreadyCompleted
    ? langProg.completedLevels
    : [...langProg.completedLevels, result.level];

  const updatedLangProg = {
    ...langProg,
    currentLevel: nextLevel,
    maxUnlockedLevel: newMaxLevel,
    totalXP: langProg.totalXP + xpEarned,
    coins: langProg.coins + coinsEarned,
    streak: newStreak,
    bestStreak: newBestStreak,
    hintsUsed: langProg.hintsUsed + (result.hintUsed ? 1 : 0),
    completedLevels: newCompleted,
  };

  return {
    ...progress,
    totalXP: progress.totalXP + xpEarned,
    coins: progress.coins + coinsEarned,
    globalStreak: Math.max(...Object.values(progress.languages).map(l => l.streak)),
    languages: {
      ...progress.languages,
      [lang]: updatedLangProg,
    },
  };
}

/**
 * Dedicated function called when user unlocks a hint during puzzle play.
 * Immediately breaks the streak ("strick tutel")!
 */
export function breakStreakForHint(progress: PlayerProgress, lang: Language): PlayerProgress {
  const currentLang = progress.languages[lang];
  return {
    ...progress,
    languages: {
      ...progress.languages,
      [lang]: {
        ...currentLang,
        streak: 0, // Streak broken!
        hintsUsed: currentLang.hintsUsed + 1,
      },
    },
  };
}
