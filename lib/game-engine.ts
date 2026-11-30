import { Language } from '@/types/game';

export function getLanguageIcon(language: Language): string {
  switch (language) {
    case 'python':
      return '🐍';
    case 'javascript':
      return '⚡';
    case 'typescript':
      return '🔷';
    case 'java':
      return '☕';
    case 'cpp':
      return '🚀';
    case 'rust':
      return '🦀';
    case 'go':
      return '🐹';
    case 'sql':
      return '🗄️';
    default:
      return '💻';
  }
}

export function getLanguageName(language: Language): string {
  switch (language) {
    case 'python':
      return 'Python';
    case 'javascript':
      return 'JavaScript';
    case 'typescript':
      return 'TypeScript';
    case 'java':
      return 'Java';
    case 'cpp':
      return 'C++';
    case 'rust':
      return 'Rust';
    case 'go':
      return 'Go';
    case 'sql':
      return 'SQL';
    default:
      return language;
  }
}

export function getLanguageAccentColor(language: Language): string {
  switch (language) {
    case 'python':
      return 'from-blue-500 to-indigo-600 text-blue-400 border-blue-500/30';
    case 'javascript':
      return 'from-amber-400 to-yellow-500 text-yellow-300 border-amber-500/30';
    case 'typescript':
      return 'from-blue-400 to-cyan-500 text-cyan-300 border-cyan-500/30';
    case 'java':
      return 'from-orange-500 to-red-500 text-orange-400 border-orange-500/30';
    case 'cpp':
      return 'from-sky-500 to-blue-600 text-sky-400 border-sky-500/30';
    case 'rust':
      return 'from-orange-600 to-amber-700 text-amber-500 border-orange-600/30';
    case 'go':
      return 'from-teal-400 to-cyan-600 text-teal-300 border-teal-500/30';
    case 'sql':
      return 'from-purple-500 to-pink-600 text-pink-400 border-purple-500/30';
    default:
      return 'from-purple-500 to-cyan-500 text-purple-400 border-purple-500/30';
  }
}

export function normalizeAnswer(ans: string): string {
  return ans.trim().toLowerCase().replace(/\s+/g, '').replace(/['"]/g, '').replace(/;$/, '');
}

export function checkPuzzleAnswer(userAnswer: string, correctAnswer: string, acceptable: string[] = []): boolean {
  const normUser = normalizeAnswer(userAnswer);
  if (normUser === normalizeAnswer(correctAnswer)) return true;
  return acceptable.some(acc => normalizeAnswer(acc) === normUser);
}
