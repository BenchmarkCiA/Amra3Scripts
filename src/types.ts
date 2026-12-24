export type Category =
  | 'math'
  | 'english'
  | 'knowledge'
  | 'discovery'
  | 'reading'
  | 'physical'
  | 'home'
  | 'kindness'
  | 'sibling'
  | 'family'
  | 'creative'
  | 'memory'
  | 'logic'
  | 'explorer'
  | 'lifeskills'
  | 'adventure';

export type ChallengeKind = 'quiz' | 'draw' | 'selfreport' | 'discovery' | 'memory' | 'bigger' | 'missing';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type Recurrence = 'once' | 'daily' | 'weekly';

export type Language = 'en' | 'he';

export interface QuizQuestion {
  question: string;
  choices: string[];
  correctIndex: number;
  exampleSentence?: string; // English quizzes: a sentence using the correct word
  key?: string; // stable id from the quiz engine, used to avoid repeats
}

// A drawing prompt's "guide" is a few simple pre-drawn shapes (in a 256x180
// canvas coordinate space) sketching part of a picture — a house missing
// windows, one half of a flower — that the child completes by drawing on
// top. No image assets needed since these are plain vector primitives.
export type DrawGuideShape =
  | { type: 'line'; x1: number; y1: number; x2: number; y2: number; dashed?: boolean }
  | { type: 'circle'; x: number; y: number; r: number }
  | { type: 'rect'; x: number; y: number; w: number; h: number }
  | { type: 'triangle'; x1: number; y1: number; x2: number; y2: number; x3: number; y3: number };

export interface DrawPrompt {
  text: string;
  textHe: string;
  guide: DrawGuideShape[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: Category;
  kind: ChallengeKind;
  difficulty: Difficulty;
  requiresApproval: boolean;
  recurrence: Recurrence;
  assignedTo: string[]; // child ids
  createdBy: 'system' | 'parent';
  quiz?: QuizQuestion[]; // for kind: 'quiz'
  memorySymbols?: string[]; // for kind: 'memory' — emoji pool; difficulty picks how many pairs
  drawPrompts?: DrawPrompt[]; // for kind: 'draw' — one is picked per day; empty/absent falls back to free draw
  comparisonIcons?: string[]; // for kind: 'bigger' — icon pool; 2 are shown per round at different sizes
  missingIcons?: string[]; // for kind: 'missing' — icon pool; 5 shown per round, one hidden
  dueDate?: string; // ISO date, for 'once' challenges
  weekday?: number; // 0-6, for 'weekly' challenges; absent = any day, once per week
  active: boolean;
  createdAt: string;
}

export type CompletionStatus =
  | 'in_progress'
  | 'completed'
  | 'awaiting_approval'
  | 'approved'
  | 'rejected';

export interface QuizAnswerDetail {
  question: string;
  correctAnswer: string;
  correct: boolean; // true if answered correctly on the first attempt
  key?: string; // QuizQuestion.key, when the quiz engine made the question
}

export interface ChallengeCompletion {
  id: string;
  challengeId: string;
  childId: string;
  date: string; // YYYY-MM-DD, the day this instance belongs to
  status: CompletionStatus;
  starsEarned: number;
  xpEarned: number;
  score?: { correct: number; total: number; details?: QuizAnswerDetail[]; level?: number };
  note?: string; // what-I-did text (helping-others) or the discovery fact learned
  completedAt?: string;
  resolvedAt?: string;
}

export type ReadingLevel = 'non-reader' | 'emerging' | 'fluent';

// Subjects whose difficulty adapts per child.
export type QuizSubject = 'math' | 'english' | 'creative';

export interface Child {
  id: string;
  name: string;
  age: number;
  avatarTheme: 'mia' | 'sam' | 'alex';
  accentColor: string;
  readingLevel: ReadingLevel;
  stars: number;
  xp: number;
  equippedFamily: string | null; // DigitalItem.familyId currently shown as this child's avatar
  quizLevels?: Partial<Record<QuizSubject, { level: number; since: string }>>; // a parent's manual level choice
}

export interface StarTransaction {
  id: string;
  childId: string;
  amount: number;
  source: string;
  referenceId?: string;
  createdAt: string;
}

export interface XPTransaction {
  id: string;
  childId: string;
  amount: number;
  source: string;
  referenceId?: string;
  createdAt: string;
}

export interface Reward {
  id: string;
  name: string;
  cost: number;
  active: boolean;
  assignedTo: string[]; // empty = available to every child (default); non-empty = only these children
}

export interface RewardRedemption {
  id: string;
  childId: string;
  rewardId: string;
  rewardName: string;
  cost: number;
  status: 'pending' | 'approved' | 'rejected' | 'delivered';
  createdAt: string;
  resolvedAt?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  category?: Category;
  rule?: 'quizzes' | 'perfect' | 'streak' | 'level'; // default: count completions
  icon: string;
  threshold: number;
}

export interface StreakInfo {
  childId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  freezeTokensAvailable: number;
  freezeTokensUsed: number;
}

export interface ScoringConfig {
  table: Record<Difficulty, { stars: number; xp: number }>;
  helpingOthersBonusPct: number; // applied to kindness/sibling/family categories
  minChallengesForStreak: number;
  monthlyFreezeTokens: number;
  eggUnlockThreshold: number; // lifetime XP needed before the egg-selection screen opens
}

// ---- XP Shop: characters, growth, eggs -------------------------------
// XP is never spent here — "unlock" just permanently records that the child
// has reached the threshold. See README for the full design rationale.

export type UnlockType = 'xp' | 'egg'; // 'egg' items can only be obtained by hatching, never bought directly

export interface DigitalItem {
  id: string;
  key: string; // stable slug, e.g. "astronaut", "dragon-baby"
  name: string;
  nameHe: string;
  emoji: string;
  familyId: string; // groups an item with its growth stages (and itself, if it has none)
  stageOrder: number; // 0 = base stage; higher stages are grown into automatically
  xpRequirement: number; // lifetime XP needed to reach this stage
  minAge: number;
  maxAge: number;
  unlockType: UnlockType;
  active: boolean;
}

export interface ChildUnlock {
  id: string;
  childId: string;
  itemId: string; // always a stageOrder:0 DigitalItem id — later stages are derived, not stored
  unlockedAt: string;
}

export interface EggDef {
  id: string;
  key: string;
  name: string;
  nameHe: string;
  emoji: string;
  familyId: string; // which character family hatches out of this egg
  requiredXp: number; // XP needed after selecting the egg, before it can hatch
  minAge: number;
  maxAge: number;
  active: boolean;
}

export type ChildEggStatus = 'selected' | 'hatched';

export interface ChildEgg {
  id: string;
  childId: string;
  eggId: string;
  selectedAt: string;
  startingXp: number; // lifetime XP snapshot at selection — progress = current XP - this
  requiredXp: number;
  status: ChildEggStatus;
  hatchedAt?: string;
}
