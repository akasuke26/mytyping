import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { TitleScreen } from './components/TitleScreen';
import { TypingArena } from './components/TypingArena';
import { ResultView } from './components/ResultView';
import { RecordsView } from './components/RecordsView';
import { GuideView } from './components/GuideView';
import { typingAudio } from './game/audio';
import { createRomajiState, processRomajiKey, type RomajiProgress } from './game/romaji';
import { computeAccuracy, computeKpm, computeRank, computeWpm, getComboMultiplier } from './game/scoring';
import {
  clearHistoryAndBests,
  loadStoredData,
  recordGameResult,
  updatePreferences,
} from './game/storage';
import { shuffleWords } from './game/words';
import type {
  AppView,
  GameModeId,
  GameResult,
  GameState,
  StoredData,
  UserPreferences,
  WeakKeyEntry,
  WordItem,
} from './game/types';

const TIME_ATTACK_SECONDS = 60;
const SPRINT_WORD_COUNT = 15;
const BASE_KEY_SCORE = 12;
const WORD_CLEAR_BONUS = 40;

export default function App() {
  const [stored, setStored] = useState<StoredData>(() => loadStoredData());
  const [view, setView] = useState<AppView>('play');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');

  const [countdown, setCountdown] = useState(3);
  const [wordList, setWordList] = useState<WordItem[]>(() => shuffleWords(stored.preferences.selectedCourse));
  const [wordIndex, setWordIndex] = useState(0);
  const [romaji, setRomaji] = useState<RomajiProgress>(() =>
    createRomajiState(wordList[0]?.yomi ?? 'こんにちは')
  );

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctKeys, setCorrectKeys] = useState(0);
  const [missKeys, setMissKeys] = useState(0);
  const [wordsCleared, setWordsCleared] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [missFlashTick, setMissFlashTick] = useState(0);
  const [wordTick, setWordTick] = useState(0);
  const [lastHitKey, setLastHitKey] = useState<string | null>(null);
  const [lastMissKey, setLastMissKey] = useState<string | null>(null);
  const [feedbackTick, setFeedbackTick] = useState(0);
  const [imeWarning, setImeWarning] = useState(false);

  const [lastResult, setLastResult] = useState<GameResult | null>(null);

  // Refs for accurate timers & avoiding stale closures inside keydown handlers
  const activeModeRef = useRef<GameModeId>(stored.preferences.selectedMode);
  const activeCourseRef = useRef(stored.preferences.selectedCourse);
  const missMapRef = useRef<Record<string, number>>({});
  const runStartRef = useRef<number>(0);
  const pausedAtRef = useRef<number>(0);
  const accumulatedPausedMsRef = useRef<number>(0);
  const finishedRef = useRef(false);
  const keyFlashTimerRef = useRef<number | null>(null);

  const stateSnapshotRef = useRef({
    gameState,
    view,
    romaji,
    wordList,
    wordIndex,
    score,
    combo,
    maxCombo,
    correctKeys,
    missKeys,
    wordsCleared,
    elapsedSeconds,
  });

  stateSnapshotRef.current = {
    gameState,
    view,
    romaji,
    wordList,
    wordIndex,
    score,
    combo,
    maxCombo,
    correctKeys,
    missKeys,
    wordsCleared,
    elapsedSeconds,
  };

  // Sync audio enabled flag with preferences
  useEffect(() => {
    typingAudio.setEnabled(stored.preferences.soundEnabled);
  }, [stored.preferences.soundEnabled]);

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setStored((prev) => updatePreferences(prev, patch));
  }, []);

  const clearKeyFlash = useCallback(() => {
    if (keyFlashTimerRef.current !== null) {
      window.clearTimeout(keyFlashTimerRef.current);
      keyFlashTimerRef.current = null;
    }
  }, []);

  const triggerKeyFlash = useCallback(
    (type: 'hit' | 'miss', key: string) => {
      clearKeyFlash();
      const lower = key.toLowerCase();
      if (type === 'hit') {
        setLastHitKey(lower);
        setLastMissKey(null);
      } else {
        setLastMissKey(lower);
        setLastHitKey(null);
      }
      setFeedbackTick((t) => t + 1);
      keyFlashTimerRef.current = window.setTimeout(() => {
        setLastHitKey(null);
        setLastMissKey(null);
      }, 240);
    },
    [clearKeyFlash]
  );

  const finishGame = useCallback(
    (finalOverrides?: {
      score?: number;
      correctKeys?: number;
      missKeys?: number;
      maxCombo?: number;
      wordsCleared?: number;
      elapsedSeconds?: number;
    }) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearKeyFlash();

      const snap = stateSnapshotRef.current;
      const mode = activeModeRef.current;
      const course = activeCourseRef.current;
      const fScore = finalOverrides?.score ?? snap.score;
      const fCorrect = finalOverrides?.correctKeys ?? snap.correctKeys;
      const fMiss = finalOverrides?.missKeys ?? snap.missKeys;
      const fMaxCombo = finalOverrides?.maxCombo ?? snap.maxCombo;
      const fWords = finalOverrides?.wordsCleared ?? snap.wordsCleared;
      const fElapsed =
        finalOverrides?.elapsedSeconds ??
        (mode === 'time60'
          ? TIME_ATTACK_SECONDS
          : Math.max(0.1, (performance.now() - runStartRef.current - accumulatedPausedMsRef.current) / 1000));

      const accuracy = computeAccuracy(fCorrect, fMiss);
      const kpm = computeKpm(fCorrect, fElapsed);
      const wpm = computeWpm(kpm);
      const rank = computeRank(fScore, kpm, accuracy, mode === 'time60');

      const weakKeys: WeakKeyEntry[] = Object.entries(missMapRef.current)
        .map(([key, misses]) => ({ key, misses }))
        .sort((a, b) => b.misses - a.misses)
        .slice(0, 5);

      const baseResult: Omit<GameResult, 'isNewBest'> = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        mode,
        course,
        score: fScore,
        rank,
        kpm,
        wpm,
        accuracy,
        maxCombo: fMaxCombo,
        correctKeys: fCorrect,
        missKeys: fMiss,
        wordsCleared: fWords,
        elapsedSeconds: fElapsed,
        weakKeys,
      };

      setStored((prev) => {
        const { data, savedResult } = recordGameResult(prev, baseResult);
        setLastResult(savedResult);
        return data;
      });

      setElapsedSeconds(fElapsed);
      setGameState('GAME_OVER');
      typingAudio.playFinish();
    },
    [clearKeyFlash]
  );

  const beginActivePlay = useCallback(() => {
    runStartRef.current = performance.now();
    pausedAtRef.current = 0;
    accumulatedPausedMsRef.current = 0;
    finishedRef.current = false;
    setGameState('PLAYING');
    typingAudio.playCountdownTick(true);
  }, []);

  const startGame = useCallback(
    (overrideMode?: GameModeId, overrideCourse?: UserPreferences['selectedCourse']) => {
      const mode = overrideMode ?? stored.preferences.selectedMode;
      const course = overrideCourse ?? stored.preferences.selectedCourse;
      activeModeRef.current = mode;
      activeCourseRef.current = course;

      const list = shuffleWords(course);
      missMapRef.current = {};
      finishedRef.current = false;
      accumulatedPausedMsRef.current = 0;
      pausedAtRef.current = 0;
      clearKeyFlash();

      setWordList(list);
      setWordIndex(0);
      setRomaji(createRomajiState(list[0].yomi));
      setScore(0);
      setCombo(0);
      setMaxCombo(0);
      setCorrectKeys(0);
      setMissKeys(0);
      setWordsCleared(0);
      setElapsedSeconds(0);
      setMissFlashTick(0);
      setWordTick((t) => t + 1);
      setLastHitKey(null);
      setLastMissKey(null);
      setImeWarning(false);
      setLastResult(null);

      setView('play');
      setCountdown(3);
      setGameState('COUNTDOWN');
      typingAudio.playCountdownTick(false);
    },
    [clearKeyFlash, stored.preferences.selectedCourse, stored.preferences.selectedMode]
  );

  const backToTitle = useCallback(() => {
    clearKeyFlash();
    finishedRef.current = true;
    setImeWarning(false);
    setGameState('TITLE_MENU');
    setView('play');
  }, [clearKeyFlash]);

  const togglePause = useCallback(() => {
    if (gameState === 'PLAYING') {
      pausedAtRef.current = performance.now();
      setGameState('PAUSED');
    } else if (gameState === 'PAUSED') {
      if (pausedAtRef.current > 0) {
        accumulatedPausedMsRef.current += performance.now() - pausedAtRef.current;
        pausedAtRef.current = 0;
      }
      setGameState('PLAYING');
    }
  }, [gameState]);

  // Countdown timer (snappy 650ms per beat)
  useEffect(() => {
    if (gameState !== 'COUNTDOWN' || view !== 'play') return;
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        beginActivePlay();
      } else {
        setCountdown(countdown - 1);
        typingAudio.playCountdownTick(false);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [gameState, view, countdown, beginActivePlay]);

  // Main game loop timer
  useEffect(() => {
    if (gameState !== 'PLAYING' || view !== 'play') return;
    const id = window.setInterval(() => {
      if (finishedRef.current) return;
      const elapsed = (performance.now() - runStartRef.current - accumulatedPausedMsRef.current) / 1000;
      if (activeModeRef.current === 'time60' && elapsed >= TIME_ATTACK_SECONDS) {
        setElapsedSeconds(TIME_ATTACK_SECONDS);
        finishGame({ elapsedSeconds: TIME_ATTACK_SECONDS });
      } else {
        setElapsedSeconds(elapsed);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [gameState, view, finishGame]);

  // Global keyboard handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const snap = stateSnapshotRef.current;

      // Ignore browser shortcut combos
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Detect IME composition while playing
      if (e.isComposing || e.key === 'Process' || e.keyCode === 229) {
        if (snap.view === 'play' && snap.gameState === 'PLAYING') {
          setImeWarning(true);
        }
        return;
      }

      // Escape toggles pause during active play
      if (e.key === 'Escape' && snap.view === 'play') {
        if (snap.gameState === 'PLAYING' || snap.gameState === 'PAUSED') {
          e.preventDefault();
          togglePause();
        } else if (snap.gameState === 'COUNTDOWN') {
          e.preventDefault();
          backToTitle();
        }
        return;
      }

      // Space / Enter quick actions outside typing
      if (snap.view === 'play' && (e.key === ' ' || e.key === 'Enter')) {
        if (snap.gameState === 'TITLE_MENU' || snap.gameState === 'GAME_OVER') {
          const target = e.target as HTMLElement | null;
          if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
            return;
          }
          e.preventDefault();
          startGame();
          return;
        }
        if (snap.gameState === 'COUNTDOWN') {
          e.preventDefault();
          beginActivePlay();
          return;
        }
      }

      if (snap.view !== 'play' || snap.gameState !== 'PLAYING') return;

      // Ignore non-character keys (Shift, Tab, Arrows, Function keys, etc.)
      if (e.key.length !== 1) return;

      e.preventDefault();
      setImeWarning(false);

      const res = processRomajiKey(snap.romaji, e.key);

      if (res.matched) {
        const nextCombo = snap.combo + 1;
        const nextMaxCombo = Math.max(snap.maxCombo, nextCombo);
        const nextCorrect = snap.correctKeys + 1;
        const mult = getComboMultiplier(nextCombo);
        const added = Math.round(BASE_KEY_SCORE * mult);
        let nextScore = snap.score + added;
        let nextWordsCleared = snap.wordsCleared;

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setCorrectKeys(nextCorrect);
        triggerKeyFlash('hit', e.key);

        if (res.wordCompleted) {
          nextWordsCleared += 1;
          nextScore += Math.round(WORD_CLEAR_BONUS * mult);
          setScore(nextScore);
          setWordsCleared(nextWordsCleared);
          typingAudio.playWordClear();

          if (activeModeRef.current === 'sprint15' && nextWordsCleared >= SPRINT_WORD_COUNT) {
            const elapsed = Math.max(
              0.1,
              (performance.now() - runStartRef.current - accumulatedPausedMsRef.current) / 1000
            );
            finishGame({
              score: nextScore,
              correctKeys: nextCorrect,
              missKeys: snap.missKeys,
              maxCombo: nextMaxCombo,
              wordsCleared: nextWordsCleared,
              elapsedSeconds: elapsed,
            });
            return;
          }

          let nextList = snap.wordList;
          let nextIdx = snap.wordIndex + 1;
          if (nextIdx >= nextList.length) {
            nextList = shuffleWords(activeCourseRef.current, nextList[nextList.length - 1]?.display);
            nextIdx = 0;
            setWordList(nextList);
          }

          setWordIndex(nextIdx);
          setRomaji(createRomajiState(nextList[nextIdx].yomi));
          setWordTick((t) => t + 1);
        } else {
          setScore(nextScore);
          setRomaji(res.state);
          typingAudio.playKey();
        }
      } else {
        // Mistype
        const expected = res.expectedChar || e.key.toLowerCase();
        missMapRef.current[expected] = (missMapRef.current[expected] ?? 0) + 1;
        setCombo(0);
        setMissKeys(snap.missKeys + 1);
        setMissFlashTick((t) => t + 1);
        triggerKeyFlash('miss', e.key);
        typingAudio.playMiss();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [backToTitle, beginActivePlay, finishGame, startGame, togglePause, triggerKeyFlash]);

  // Cleanup flash timer on unmount
  useEffect(() => clearKeyFlash, [clearKeyFlash]);

  const handleNavigate = (nextView: AppView) => {
    if (nextView === view) return;
    if (gameState === 'PLAYING' || gameState === 'COUNTDOWN' || gameState === 'PAUSED') {
      backToTitle();
    }
    setView(nextView);
  };

  const handleHeaderPrimary = () => {
    if (view === 'play' && (gameState === 'PLAYING' || gameState === 'COUNTDOWN' || gameState === 'PAUSED')) {
      backToTitle();
    } else {
      startGame();
    }
  };

  const handleClearRecords = () => {
    setStored((prev) => clearHistoryAndBests(prev));
  };

  const currentWord = wordList[wordIndex] ?? wordList[0] ?? { display: 'こんにちは', yomi: 'こんにちは' };
  const liveAccuracy = computeAccuracy(correctKeys, missKeys);
  const liveKpm = computeKpm(correctKeys, elapsedSeconds);
  const timeLeft = Math.max(0, TIME_ATTACK_SECONDS - elapsedSeconds);

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F3F5] text-[#14171A]">
      <Header
        view={view}
        gameState={gameState}
        onNavigate={handleNavigate}
        onBrandClick={backToTitle}
        onPrimaryAction={handleHeaderPrimary}
      />

      <main className="flex-1">
        {view === 'records' ? (
          <RecordsView
            data={stored}
            onClearRecords={handleClearRecords}
            onStartQuick={() => startGame()}
          />
        ) : view === 'guide' ? (
          <GuideView onStart={() => startGame()} />
        ) : gameState === 'TITLE_MENU' ? (
          <TitleScreen
            preferences={stored.preferences}
            bests={stored.bests}
            totalSessions={stored.totals.sessions}
            onUpdatePreferences={handleUpdatePreferences}
            onStart={() => startGame()}
          />
        ) : gameState === 'GAME_OVER' && lastResult ? (
          <ResultView
            result={lastResult}
            onPlayAgain={() => startGame(lastResult.mode, lastResult.course)}
            onBackToTitle={backToTitle}
            onViewRecords={() => setView('records')}
          />
        ) : (
          <TypingArena
            gameState={gameState}
            countdown={countdown}
            mode={activeModeRef.current}
            course={activeCourseRef.current}
            word={currentWord}
            wordIndex={wordIndex}
            totalSprintWords={SPRINT_WORD_COUNT}
            romaji={romaji}
            score={score}
            combo={combo}
            kpm={liveKpm}
            accuracy={liveAccuracy}
            timeLeft={timeLeft}
            elapsedSeconds={elapsedSeconds}
            missFlashTick={missFlashTick}
            wordTick={wordTick}
            lastHitKey={lastHitKey}
            lastMissKey={lastMissKey}
            feedbackTick={feedbackTick}
            imeWarning={imeWarning}
            preferences={stored.preferences}
            onUpdatePreferences={handleUpdatePreferences}
            onPauseToggle={togglePause}
            onRestart={() => startGame(activeModeRef.current, activeCourseRef.current)}
            onFinishEndless={() => finishGame()}
            onBackToTitle={backToTitle}
            onSkipCountdown={beginActivePlay}
          />
        )}
      </main>
    </div>
  );
}
