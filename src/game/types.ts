export type AppView = 'play' | 'records' | 'guide';

export type GameState = 'TITLE_MENU' | 'COUNTDOWN' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameModeId = 'time60' | 'sprint15' | 'endless';

export type CourseId = 'daily' | 'nature' | 'food' | 'proverbs' | 'tech';

export interface GameModeMeta {
  id: GameModeId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CourseMeta {
  id: CourseId;
  label: string;
  description: string;
  difficulty: 'やさしい' | 'ふつう' | '歯ごたえあり';
}

export interface WordItem {
  display: string;
  yomi: string;
}

export interface RankInfo {
  grade: 'S+' | 'S' | 'A+' | 'A' | 'B' | 'C' | 'D';
  title: string;
  minScore: number;
}

export interface WeakKeyEntry {
  key: string;
  misses: number;
}

export interface GameResult {
  id: string;
  timestamp: number;
  mode: GameModeId;
  course: CourseId;
  score: number;
  rank: RankInfo;
  kpm: number;
  wpm: number;
  accuracy: number;
  maxCombo: number;
  correctKeys: number;
  missKeys: number;
  wordsCleared: number;
  elapsedSeconds: number;
  weakKeys: WeakKeyEntry[];
  isNewBest: boolean;
}

export interface BestRecord {
  score: number;
  kpm: number;
  accuracy: number;
  rank: RankInfo['grade'];
  timestamp: number;
}

export interface UserPreferences {
  soundEnabled: boolean;
  showGuide: boolean;
  showKeyboard: boolean;
  selectedMode: GameModeId;
  selectedCourse: CourseId;
}

export interface StoredData {
  preferences: UserPreferences;
  bests: Record<string, BestRecord>;
  history: GameResult[];
  totals: {
    sessions: number;
    correctKeys: number;
    missKeys: number;
    wordsCleared: number;
  };
}
