import { PlayerProgress, Language, LanguageProgress } from '@/types/game';

const STORAGE_KEY = 'invarix_player_prog_v1';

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
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return defaultProgress;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultProgress };
    const parsed = JSON.parse(raw);

    // Build merged language map with all supported languages
    const languagesMap: Record<Language, LanguageProgress> = { ...defaultProgress.languages };
    ALL_LANGUAGES.forEach((lang) => {
      languagesMap[lang] = {
        ...defaultLangProgress,
        ...(parsed.languages?.[lang] || {}),
      };
    });

    return {
      ...defaultProgress,
      ...parsed,
      languages: languagesMap,
    };
  } catch {
    return { ...defaultProgress };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));

    // If logged in, mirror to user bucket for persistence across sessions
    if (progress.userId) {
      localStorage.setItem(`codeverse_user_data_${progress.userId}`, JSON.stringify(progress));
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
        localStorage.removeItem(`codeverse_user_data_${parsed.userId}`);
      }
    } catch {}
  }
  localStorage.removeItem(STORAGE_KEY);
}
