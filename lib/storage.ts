import { PlayerProgress, Language, LanguageProgress } from '@/types/game';

const STORAGE_KEY = 'invarix_player_prog_v1';

export function getCurrentWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getTodayDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

const defaultLangProgress: LanguageProgress = {
  currentLevel: 1,
  maxUnlockedLevel: 1,
  totalXP: 0,
  coins: 0,
  streak: 0,
  bestStreak: 0,
  hintsUsed: 0,
  completedLevels: [],
};

export const ALL_LANGUAGES: Language[] = [
  'python',
  'javascript',
  'typescript',
  'java',
  'cpp',
  'rust',
  'go',
  'sql',
];

export const defaultProgress: PlayerProgress = {
  selectedLanguage: 'python',
  selectedTrack: 'dsa',
  languages: {
    python: { ...defaultLangProgress },
    javascript: { ...defaultLangProgress },
    typescript: { ...defaultLangProgress },
    java: { ...defaultLangProgress },
    cpp: { ...defaultLangProgress },
    rust: { ...defaultLangProgress },
    go: { ...defaultLangProgress },
    sql: { ...defaultLangProgress },
  },
  trackProgress: {},
  soundEnabled: true,
  totalXP: 0,
  coins: 0,
  globalStreak: 0,
  lastPlayedDate: '',
  dailyChallengeCompleted: false,
  dailyChallengeDate: '',
  achievements: [],
  totalAttempts: 0,
  passedAttempts: 0,
  recentActivity: [],
  dailyActivity: {},
  weeklyChallengeProgress: {
    weekKey: getCurrentWeekKey(),
    solvedCount: 0,
    target: 5,
    claimed: false,
  },
  solvedChallengeIds: [],
  auditedChallengeIds: [],
  completedTopics: [],
};

export function normalizeProgress(parsed: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  if (!parsed) return { ...defaultProgress };

  const languagesMap: Record<Language, LanguageProgress> = { ...defaultProgress.languages };
  ALL_LANGUAGES.forEach((lang) => {
    languagesMap[lang] = {
      ...defaultLangProgress,
      ...(parsed.languages?.[lang] || {}),
    };
  });

  const currentWeek = getCurrentWeekKey();
  const weeklyProg =
    parsed.weeklyChallengeProgress && parsed.weeklyChallengeProgress.weekKey === currentWeek
      ? parsed.weeklyChallengeProgress
      : { weekKey: currentWeek, solvedCount: 0, target: 5, claimed: false };

  return {
    ...defaultProgress,
    ...parsed,
    languages: languagesMap,
    trackProgress: parsed.trackProgress || {},
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity : [],
    dailyActivity: parsed.dailyActivity || {},
    weeklyChallengeProgress: weeklyProg,
    solvedChallengeIds: Array.isArray(parsed.solvedChallengeIds) ? parsed.solvedChallengeIds : [],
    auditedChallengeIds: Array.isArray(parsed.auditedChallengeIds) ? parsed.auditedChallengeIds : [],
    completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
    totalAttempts: parsed.totalAttempts ?? 0,
    passedAttempts: parsed.passedAttempts ?? 0,
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return normalizeProgress(defaultProgress);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeProgress(defaultProgress);
    const parsed = JSON.parse(raw);
    return normalizeProgress(parsed);
  } catch {
    return normalizeProgress(defaultProgress);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    if (progress.userId) {
      localStorage.setItem(`invarix_user_data_${progress.userId}`, JSON.stringify(progress));
    }
  } catch {
    // Storage quota or private browsing
  }
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.userId) {
        localStorage.removeItem(`invarix_user_data_${parsed.userId}`);
        localStorage.removeItem(`codeverse_user_data_${parsed.userId}`);
      }
    } catch {}
  }
  localStorage.removeItem(STORAGE_KEY);
}
