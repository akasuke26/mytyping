import type { CourseId, GameModeId, GameResult, StoredData, UserPreferences } from './types';

const STORAGE_KEY = 'daken-typing-records-v1';
const MAX_HISTORY = 24;

export const DEFAULT_PREFERENCES: UserPreferences = {
  soundEnabled: true,
  showGuide: true,
  showKeyboard: true,
  selectedMode: 'time60',
  selectedCourse: 'daily',
};

export function createEmptyStoredData(): StoredData {
  return {
    preferences: { ...DEFAULT_PREFERENCES },
    bests: {},
    history: [],
    totals: {
      sessions: 0,
      correctKeys: 0,
      missKeys: 0,
      wordsCleared: 0,
    },
  };
}

export function getRecordKey(mode: GameModeId, course: CourseId): string {
  return `${mode}:${course}`;
}

export function loadStoredData(): StoredData {
  if (typeof window === 'undefined') return createEmptyStoredData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStoredData();
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    return {
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      bests: parsed.bests ?? {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY) : [],
      totals: {
        sessions: parsed.totals?.sessions ?? 0,
        correctKeys: parsed.totals?.correctKeys ?? 0,
        missKeys: parsed.totals?.missKeys ?? 0,
        wordsCleared: parsed.totals?.wordsCleared ?? 0,
      },
    };
  } catch {
    return createEmptyStoredData();
  }
}

export function saveStoredData(data: StoredData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function recordGameResult(
  current: StoredData,
  result: Omit<GameResult, 'isNewBest'>
): { data: StoredData; savedResult: GameResult } {
  const key = getRecordKey(result.mode, result.course);
  const prevBest = current.bests[key];
  const isNewBest = !prevBest || result.score > prevBest.score;

  const savedResult: GameResult = {
    ...result,
    isNewBest,
  };

  const nextBests = { ...current.bests };
  if (isNewBest) {
    nextBests[key] = {
      score: result.score,
      kpm: result.kpm,
      accuracy: result.accuracy,
      rank: result.rank.grade,
      timestamp: result.timestamp,
    };
  }

  const nextData: StoredData = {
    preferences: current.preferences,
    bests: nextBests,
    history: [savedResult, ...current.history].slice(0, MAX_HISTORY),
    totals: {
      sessions: current.totals.sessions + 1,
      correctKeys: current.totals.correctKeys + result.correctKeys,
      missKeys: current.totals.missKeys + result.missKeys,
      wordsCleared: current.totals.wordsCleared + result.wordsCleared,
    },
  };

  saveStoredData(nextData);
  return { data: nextData, savedResult };
}

export function updatePreferences(
  current: StoredData,
  patch: Partial<UserPreferences>
): StoredData {
  const nextData: StoredData = {
    ...current,
    preferences: {
      ...current.preferences,
      ...patch,
    },
  };
  saveStoredData(nextData);
  return nextData;
}

export function clearHistoryAndBests(current: StoredData): StoredData {
  const nextData: StoredData = {
    preferences: current.preferences,
    bests: {},
    history: [],
    totals: {
      sessions: 0,
      correctKeys: 0,
      missKeys: 0,
      wordsCleared: 0,
    },
  };
  saveStoredData(nextData);
  return nextData;
}
