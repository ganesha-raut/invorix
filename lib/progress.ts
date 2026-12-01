import { PlayerProgress, Language, LevelResult, ActivityEvent } from '@/types/game';
import { getCurrentWeekKey, getTodayDateKey } from './storage';
import { evaluateAchievements } from '@/data/achievements';

export function getPlayerRank(xp: number): { title: string; badge: string; color: string; nextThreshold: number } {
  if (xp < 100) return { title: 'Code Initiate', badge: '🌱', color: 'text-emerald-400', nextThreshold: 100 };
  if (xp < 400) return { title: 'Byte Seeker', badge: '⚡', color: 'text-cyan-400', nextThreshold: 400 };
  if (xp < 1000) return { title: 'Syntax Auditor', badge: '⚔️', color: 'text-purple-400', nextThreshold: 1000 };
  if (xp < 2500) return { title: 'Logic Overlord', badge: '🧠', color: 'text-pink-400', nextThreshold: 2500 };
  if (xp < 6000) return { title: 'Invariant Grandmaster', badge: '🏆', color: 'text-amber-400', nextThreshold: 6000 };
  return { title: 'Quantum Legend ∞', badge: '👑', color: 'text-rose-400', nextThreshold: 10000 };
}

/**
 * Records a submission attempt (passed or failed) so Dashboard accuracy
 * and activity logs reflect 100% real data without duplicate XP farming.
 */
export function applyInfiniteLevelResult(
  progress: PlayerProgress,
  result: LevelResult
): PlayerProgress {
  const todayKey = getTodayDateKey();
  const weekKey = getCurrentWeekKey();
  const lang = result.language;
  const langProg = progress.languages[lang];
  const track = result.track || progress.selectedTrack || 'dsa';
  const challengeKey = result.challengeId || `${track}_${lang}_${result.level}`;

  const totalAttempts = (progress.totalAttempts || 0) + 1;
  const passedAttempts = (progress.passedAttempts || 0) + (result.correct ? 1 : 0);

  const prevDay = progress.dailyActivity?.[todayKey] || { solved: 0, attempts: 0, xp: 0 };

  if (!result.correct) {
    const failedEvent: ActivityEvent = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      challengeId: challengeKey,
      title: result.challengeTitle || `Level ${result.level}`,
      track,
      language: lang,
      level: result.level,
      passed: false,
      xpEarned: 0,
      timestamp: new Date().toISOString(),
      mode: result.mode || 'arena',
    };

    return {
      ...progress,
      lastPlayedDate: todayKey,
      totalAttempts,
      passedAttempts,
      dailyActivity: {
        ...(progress.dailyActivity || {}),
        [todayKey]: {
          ...prevDay,
          attempts: prevDay.attempts + 1,
        },
      },
      recentActivity: [failedEvent, ...(progress.recentActivity || [])].slice(0, 25),
    };
  }

  const solvedSet = new Set(progress.solvedChallengeIds || []);
  const isAlreadyCompleted =
    solvedSet.has(challengeKey) || langProg.completedLevels.includes(result.level);

  let xpEarned = result.xpEarned;
  let coinsEarned = result.coinsEarned;
  let newStreak = langProg.streak;

  if (result.hintUsed) {
    newStreak = 0;
    xpEarned = Math.max(5, Math.floor(xpEarned * 0.3));
  } else if (!isAlreadyCompleted) {
    newStreak = langProg.streak + 1;
  }

  // Prevent duplicate XP farming on already solved challenges
  if (isAlreadyCompleted) {
    xpEarned = 0;
    coinsEarned = 0;
  }

  // Daily challenge bonus (once per day)
  let dailyCompleted = progress.dailyChallengeCompleted && progress.dailyChallengeDate === todayKey;
  if (!dailyCompleted) {
    dailyCompleted = true;
    xpEarned += 50;
    coinsEarned += 10;
  }

  // Weekly challenge tracking (solve 5 unique challenges per week for +250 XP bonus)
  const existingWeekly =
    progress.weeklyChallengeProgress?.weekKey === weekKey
      ? progress.weeklyChallengeProgress
      : { weekKey, solvedCount: 0, target: 5, claimed: false };

  const newWeeklySolved = isAlreadyCompleted
    ? existingWeekly.solvedCount
    : existingWeekly.solvedCount + 1;
  let weeklyClaimed = existingWeekly.claimed;
  if (!weeklyClaimed && newWeeklySolved >= existingWeekly.target) {
    weeklyClaimed = true;
    xpEarned += 250;
    coinsEarned += 50;
  }

  const newBestStreak = Math.max(langProg.bestStreak, newStreak);
  const nextLevel = result.level + 1;
  const newMaxLevel = Math.max(langProg.maxUnlockedLevel, nextLevel);
  const newCompleted = langProg.completedLevels.includes(result.level)
    ? langProg.completedLevels
    : [...langProg.completedLevels, result.level];

  const updatedLangProg = {
    ...langProg,
    currentLevel: Math.max(langProg.currentLevel, nextLevel),
    maxUnlockedLevel: newMaxLevel,
    totalXP: langProg.totalXP + xpEarned,
    coins: langProg.coins + coinsEarned,
    streak: newStreak,
    bestStreak: newBestStreak,
    hintsUsed: langProg.hintsUsed + (result.hintUsed ? 1 : 0),
    completedLevels: newCompleted,
  };

  const updatedLanguages = {
    ...progress.languages,
    [lang]: updatedLangProg,
  };

  solvedSet.add(challengeKey);
  const topicSet = new Set(progress.completedTopics || []);
  (result.topics || []).forEach((t) => topicSet.add(t));

  const successEvent: ActivityEvent = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    challengeId: challengeKey,
    title: result.challengeTitle || `Level ${result.level}`,
    track,
    language: lang,
    level: result.level,
    passed: true,
    xpEarned,
    timestamp: new Date().toISOString(),
    mode: result.mode || 'arena',
  };

  const draftProgress: PlayerProgress = {
    ...progress,
    selectedLanguage: lang,
    selectedTrack: track,
    lastPlayedDate: todayKey,
    dailyChallengeCompleted: dailyCompleted,
    dailyChallengeDate: todayKey,
    totalAttempts,
    passedAttempts,
    totalXP: progress.totalXP + xpEarned,
    coins: progress.coins + coinsEarned,
    globalStreak: Math.max(
      ...Object.values(updatedLanguages).map((l) => l.streak),
      newStreak
    ),
    languages: updatedLanguages,
    solvedChallengeIds: Array.from(solvedSet),
    completedTopics: Array.from(topicSet),
    weeklyChallengeProgress: {
      weekKey,
      solvedCount: newWeeklySolved,
      target: existingWeekly.target,
      claimed: weeklyClaimed,
    },
    dailyActivity: {
      ...(progress.dailyActivity || {}),
      [todayKey]: {
        solved: prevDay.solved + (isAlreadyCompleted ? 0 : 1),
        attempts: prevDay.attempts + 1,
        xp: prevDay.xp + xpEarned,
      },
    },
    recentActivity: [successEvent, ...(progress.recentActivity || [])].slice(0, 25),
  };

  return {
    ...draftProgress,
    achievements: evaluateAchievements(draftProgress),
  };
}

/**
 * Grants a one-time AI Audit bug hunt reward per challenge (prevents duplicate farming).
 */
export function applyAiAuditReward(
  progress: PlayerProgress,
  challengeId: string,
  title: string,
  track: PlayerProgress['selectedTrack'],
  language: Language,
  level: number,
  xpBonus = 150
): { updated: PlayerProgress; grantedXP: number } {
  const auditedSet = new Set(progress.auditedChallengeIds || []);
  if (auditedSet.has(challengeId)) {
    return { updated: progress, grantedXP: 0 };
  }

  auditedSet.add(challengeId);
  const todayKey = getTodayDateKey();
  const prevDay = progress.dailyActivity?.[todayKey] || { solved: 0, attempts: 0, xp: 0 };

  const auditEvent: ActivityEvent = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    challengeId,
    title: `AI Audit: ${title}`,
    track: track || 'ai-audit',
    language,
    level,
    passed: true,
    xpEarned: xpBonus,
    timestamp: new Date().toISOString(),
    mode: 'ai-audit',
  };

  const draft: PlayerProgress = {
    ...progress,
    totalXP: progress.totalXP + xpBonus,
    coins: progress.coins + 20,
    lastPlayedDate: todayKey,
    auditedChallengeIds: Array.from(auditedSet),
    dailyActivity: {
      ...(progress.dailyActivity || {}),
      [todayKey]: {
        ...prevDay,
        xp: prevDay.xp + xpBonus,
      },
    },
    recentActivity: [auditEvent, ...(progress.recentActivity || [])].slice(0, 25),
  };

  return {
    updated: {
      ...draft,
      achievements: evaluateAchievements(draft),
    },
    grantedXP: xpBonus,
  };
}

/**
 * Dedicated function called when user unlocks a hint during puzzle play.
 * Immediately breaks the streak!
 */
export function breakStreakForHint(progress: PlayerProgress, lang: Language): PlayerProgress {
  const currentLang = progress.languages[lang];
  const updatedLanguages = {
    ...progress.languages,
    [lang]: {
      ...currentLang,
      streak: 0,
      hintsUsed: currentLang.hintsUsed + 1,
    },
  };
  return {
    ...progress,
    globalStreak: Math.max(...Object.values(updatedLanguages).map((l) => l.streak)),
    languages: updatedLanguages,
  };
}
