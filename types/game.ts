export type Language =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'java'
  | 'cpp'
  | 'rust'
  | 'go'
  | 'sql';

export type DomainTrack =
  | 'dsa'
  | 'datascience'
  | 'systemdesign'
  | 'ai-audit';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface TestCase {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  explanation: string;
  isEdgeCase?: boolean;
}

export interface SmartThinking {
  intuition: string;
  stepByStep: string[];
  invariantRule: string;
  edgeCaseWarning: string;
}

export interface LearningModule {
  beginnerExplanation: string;
  realWorldExample: string;
  commonMistakes: string[];
  knowledgeCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface AttackScenario {
  id: string;
  label: string;
  input: string;
  breaksAi: boolean;
  resultOutput: string;
  reason: string;
}

export interface AiBugHunter {
  aiModelName: string;
  aiPrompt: string;
  aiClaim: string;
  buggyCode: string;
  bugCategory: string;
  bugExplanation: string;
  killerInput: string;
  suggestedKillerInputs?: string[];
  attackScenarios?: AttackScenario[];
  identificationOptions?: string[];
  correctOptionIndex?: number;
}

export interface LeetCodeChallenge {
  id: string;
  level: number;
  track: DomainTrack;
  language: Language;
  title: string;
  difficulty: DifficultyLevel;
  acceptanceRate: string;
  topicTags: string[];
  description: string;
  constraints: string[];
  smartThinking?: SmartThinking;
  learningModule?: LearningModule;
  aiBugHunter?: AiBugHunter;
  starterCode?: string;
  codeSnippet: string;
  testCases: TestCase[];
  timeComplexity: string;
  spaceComplexity: string;
  algorithmInvariant: string;
  killerInput: string;
  correctAnswer: string;
  acceptableAnswers: string[];
  hint: string;
  xpReward: number;
  coinReward: number;
  traceSteps: {
    step: number;
    title: string;
    description: string;
    state?: string;
  }[];
}

export type PuzzleCategory =
  | 'variable-trace'
  | 'exact-output'
  | 'call-stack'
  | 'bitwise-ninja'
  | 'loop-invariant'
  | 'memory-matrix'
  | 'type-coercion-trap'
  | 'ai-hallucination-audit';

export interface LogicStep {
  step: number;
  description: string;
  stateSnapshot?: string;
}

export interface InfinitePuzzle {
  id: string;
  level: number;
  language: Language;
  category: PuzzleCategory;
  difficultyTitle: string;
  difficultyColor: string;
  title: string;
  instruction: string;
  code: string;
  inputPlaceholder: string;
  inputType: 'text' | 'number';
  correctAnswer: string;
  acceptableAnswers: string[];
  hint: string;
  xpReward: number;
  coinReward: number;
  logicSteps: LogicStep[];
  verificationNote: string;
  aiAuditContext?: {
    promptUsed: string;
    aiClaim: string;
    subtleBugType: string;
  };
}

export interface Puzzle {
  id: number;
  level: number;
  language: Language;
  difficulty: string;
  type: string;
  title: string;
  question: string;
  code?: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  xpReward: number;
  coinReward: number;
  hint: string;
}

export interface LanguageProgress {
  currentLevel: number;
  maxUnlockedLevel: number;
  totalXP: number;
  coins: number;
  streak: number;
  bestStreak: number;
  hintsUsed: number;
  completedLevels: number[];
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar: string;
  createdAt: string;
  lastLogin: string;
}

export interface TrackLevelProgress {
  currentLevel: number;
  maxUnlockedLevel: number;
  completedLevels: number[];
}

export interface ActivityEvent {
  id: string;
  challengeId: string;
  title: string;
  track: DomainTrack;
  language: Language;
  level: number;
  passed: boolean;
  xpEarned: number;
  timestamp: string;
  mode: 'arena' | 'ai-audit' | 'daily';
}

export interface DailyActivityStats {
  solved: number;
  attempts: number;
  xp: number;
}

export interface WeeklyChallengeProgress {
  weekKey: string;
  solvedCount: number;
  target: number;
  claimed: boolean;
}

export interface PlayerProgress {
  userId?: string;
  selectedLanguage: Language;
  selectedTrack?: DomainTrack;
  languages: Record<Language, LanguageProgress>;
  trackProgress?: Record<string, TrackLevelProgress>;
  soundEnabled: boolean;
  totalXP: number;
  coins: number;
  globalStreak: number;
  lastPlayedDate: string;
  dailyChallengeCompleted: boolean;
  dailyChallengeDate: string;
  achievements: string[];
  totalAttempts?: number;
  passedAttempts?: number;
  recentActivity?: ActivityEvent[];
  dailyActivity?: Record<string, DailyActivityStats>;
  weeklyChallengeProgress?: WeeklyChallengeProgress;
  solvedChallengeIds?: string[];
  auditedChallengeIds?: string[];
  completedTopics?: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: (progress: PlayerProgress) => boolean;
}

export interface LevelResult {
  language: Language;
  track?: DomainTrack;
  challengeId?: string;
  challengeTitle?: string;
  topics?: string[];
  mode?: 'arena' | 'ai-audit' | 'daily';
  level: number;
  correct: boolean;
  userAnswer: string;
  xpEarned: number;
  coinsEarned: number;
  hintUsed: boolean;
  timeTakenSeconds: number;
}
