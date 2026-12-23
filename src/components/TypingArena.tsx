import { AlertCircle, Eye, EyeOff, Keyboard, Pause, Play, RotateCcw, Volume2, VolumeX, Check } from 'lucide-react';
import { VirtualKeyboard } from './VirtualKeyboard';
import { getComboMultiplier } from '../game/scoring';
import { getCourseMeta, getModeMeta } from '../game/words';
import type { RomajiProgress } from '../game/romaji';
import type { CourseId, GameModeId, GameState, UserPreferences, WordItem } from '../game/types';

interface TypingArenaProps {
  gameState: GameState;
  countdown: number;
  mode: GameModeId;
  course: CourseId;
  word: WordItem;
  wordIndex: number;
  totalSprintWords: number;
  romaji: RomajiProgress;
  score: number;
  combo: number;
  kpm: number;
  accuracy: number;
  timeLeft: number;
  elapsedSeconds: number;
  missFlashTick: number;
  wordTick: number;
  lastHitKey: string | null;
  lastMissKey: string | null;
  feedbackTick: number;
  imeWarning: boolean;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  onFinishEndless: () => void;
  onBackToTitle: () => void;
  onSkipCountdown: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  if (safe < 10) {
    return safe.toFixed(1);
  }
  const whole = Math.ceil(safe);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}秒`;
}

export function TypingArena({
  gameState,
  countdown,
  mode,
  course,
  word,
  wordIndex,
  totalSprintWords,
  romaji,
  score,
  combo,
  kpm,
  accuracy,
  timeLeft,
  elapsedSeconds,
  missFlashTick,
  wordTick,
  lastHitKey,
  lastMissKey,
  feedbackTick,
  imeWarning,
  preferences,
  onUpdatePreferences,
  onPauseToggle,
  onRestart,
  onFinishEndless,
  onBackToTitle,
  onSkipCountdown,
}: TypingArenaProps) {
  const courseMeta = getCourseMeta(course);
  const modeMeta = getModeMeta(mode);
  const multiplier = getComboMultiplier(combo);

  const progressRatio =
    mode === 'time60'
      ? Math.max(0, Math.min(1, timeLeft / 60))
      : mode === 'sprint15'
        ? Math.max(0, Math.min(1, wordIndex / totalSprintWords))
        : 1;

  const isLowTime = mode === 'time60' && timeLeft <= 10 && gameState === 'PLAYING';
  const nextChar = romaji.nextChar;
  const restAfterNext = romaji.remainingGuide.slice(1);

  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 py-6 sm:py-8 flex flex-col gap-6 animate-fade-up">
      {/* Top Play HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 tabular-nums">
          <div>
            <div className="text-[11px] font-medium text-[#687380]">
              {mode === 'time60' ? '残り時間' : '経過時間'}
            </div>
            <div
              className={`font-mono text-2xl sm:text-[26px] font-semibold leading-tight ${
                isLowTime ? 'text-[#D9482B]' : 'text-[#14171A]'
              }`}
            >
              {mode === 'time60' ? formatTimer(timeLeft) : formatTimer(elapsedSeconds)}
            </div>
          </div>

          <div className="h-7 w-[1px] bg-[#DFE3E8] self-center hidden sm:block" aria-hidden="true" />

          <div>
            <div className="text-[11px] font-medium text-[#687380]">スコア</div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-[#14171A] leading-tight">
              {score.toLocaleString()}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium text-[#687380]">コンボ</div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-[#14171A] leading-tight">
              {combo}
              {multiplier > 1 && (
                <span className="ml-1.5 text-xs font-medium text-[#D9482B]">
                  ×{multiplier}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium text-[#687380]">正確率</div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-[#14171A] leading-tight">
              {accuracy.toFixed(1)}%
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium text-[#687380]">速度</div>
            <div className="font-mono text-xl sm:text-2xl font-semibold text-[#14171A] leading-tight">
              {kpm}
              <span className="ml-1 text-xs font-normal text-[#687380]">KPM</span>
            </div>
          </div>
        </div>

        {/* Compact functional controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
            title={preferences.soundEnabled ? '打鍵音をオフ' : '打鍵音をオン'}
            aria-label={preferences.soundEnabled ? '打鍵音をオフ' : '打鍵音をオン'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md bg-white border border-[#DFE3E8] text-[#4A525C] hover:text-[#14171A] hover:border-[#BFC7D1] transition-colors"
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onUpdatePreferences({ showGuide: !preferences.showGuide })}
            title={preferences.showGuide ? 'ローマ字ガイドを非表示' : 'ローマ字ガイドを表示'}
            aria-label={preferences.showGuide ? 'ローマ字ガイドを非表示' : 'ローマ字ガイドを表示'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md bg-white border border-[#DFE3E8] text-[#4A525C] hover:text-[#14171A] hover:border-[#BFC7D1] transition-colors"
          >
            {preferences.showGuide ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onUpdatePreferences({ showKeyboard: !preferences.showKeyboard })}
            title={preferences.showKeyboard ? 'キーボードを非表示' : 'キーボードを表示'}
            aria-label={preferences.showKeyboard ? 'キーボードを非表示' : 'キーボードを表示'}
            className={`h-9 w-9 inline-flex items-center justify-center rounded-md border transition-colors ${
              preferences.showKeyboard
                ? 'bg-white border-[#CFD5DC] text-[#14171A]'
                : 'bg-white border-[#DFE3E8] text-[#687380] hover:text-[#14171A]'
            }`}
          >
            <Keyboard className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onPauseToggle}
            title="一時停止 (Esc)"
            aria-label="一時停止"
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-md bg-white border border-[#DFE3E8] text-xs font-medium text-[#2B323B] hover:border-[#BFC7D1] transition-colors whitespace-nowrap"
          >
            {gameState === 'PAUSED' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {gameState === 'PAUSED' ? '再開' : '停止'}
          </button>

          <button
            type="button"
            onClick={onRestart}
            title="やり直し"
            aria-label="やり直し"
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-md bg-white border border-[#DFE3E8] text-xs font-medium text-[#2B323B] hover:border-[#BFC7D1] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            やり直し
          </button>

          {mode === 'endless' && (
            <button
              type="button"
              onClick={onFinishEndless}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-md bg-[#14171A] text-white text-xs font-medium hover:bg-[#D9482B] transition-colors whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              終了して結果
            </button>
          )}
        </div>
      </div>

      {/* Central Typing Plate */}
      <div className="relative rounded-2xl bg-white border border-[#DFE3E8] overflow-hidden shadow-[0_2px_12px_rgba(20,23,26,0.03)]">
        {/* Progress bar flush to top edge */}
        <div className="w-full h-1 bg-[#E9EBEE]">
          <div
            className={`h-full transition-transform duration-150 origin-left ${
              isLowTime ? 'bg-[#D9482B]' : 'bg-[#14171A]'
            }`}
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        {/* Plate metadata header */}
        <div className="px-6 sm:px-10 pt-5 flex items-center justify-between text-xs text-[#687380]">
          <span>
            {modeMeta.label}
            <span aria-hidden="true" className="mx-2">·</span>
            {courseMeta.label}
          </span>
          <span className="font-mono tabular-nums">
            {mode === 'sprint15'
              ? `${Math.min(wordIndex + 1, totalSprintWords)} / ${totalSprintWords}`
              : `${wordIndex + 1}問目`}
          </span>
        </div>

        {/* Active typing content */}
        <div className="relative px-6 sm:px-10 py-10 sm:py-14 min-h-[260px] flex flex-col items-center justify-center text-center">
          {gameState === 'COUNTDOWN' ? (
            <button
              type="button"
              onClick={onSkipCountdown}
              className="flex flex-col items-center justify-center focus:outline-none"
            >
              <span className="text-xs font-medium text-[#687380] mb-3">
                {courseMeta.label} · 準備してください
              </span>
              <span
                key={countdown}
                className="font-mono text-7xl sm:text-8xl font-semibold text-[#D9482B] tabular-nums animate-word-pop leading-none"
              >
                {countdown}
              </span>
              <span className="mt-5 text-xs text-[#687380]">
                クリックまたは Space キーで今すぐ開始
              </span>
            </button>
          ) : (
            <div
              key={missFlashTick}
              className={`w-full flex flex-col items-center ${
                missFlashTick > 0 ? 'animate-key-shake' : ''
              }`}
            >
              {/* Main Japanese Display */}
              <div
                key={`word-${wordTick}`}
                className="animate-word-pop flex flex-col items-center"
              >
                <div className="text-[clamp(1.75rem,3.6vw,3rem)] font-bold tracking-[0.02em] text-[#14171A] leading-tight [text-wrap:balance]">
                  {word.display}
                </div>

                {/* Hiragana reading */}
                <div className="mt-3 text-base sm:text-lg tracking-[0.08em] leading-relaxed font-medium">
                  <span className="text-[#0F766E]">{romaji.completedKana}</span>
                  <span className="text-[#D9482B] underline underline-offset-4 decoration-2">
                    {romaji.activeKana}
                  </span>
                  <span className="text-[#687380]">{romaji.remainingKana}</span>
                </div>
              </div>

              {/* Romaji typing line */}
              <div className="mt-8 w-full max-w-[680px] min-h-[48px] flex items-center justify-center">
                {preferences.showGuide ? (
                  <div className="font-mono text-2xl sm:text-[30px] tracking-[0.08em] font-medium flex flex-wrap items-center justify-center leading-snug break-all">
                    <span className="text-[#0F766E]">{romaji.typedRomaji}</span>
                    {nextChar && (
                      <span className="relative inline-block text-[#D9482B] font-semibold px-[1px]">
                        {nextChar === ' ' ? '␣' : nextChar}
                        <span
                          aria-hidden="true"
                          className="absolute left-0 right-0 -bottom-0.5 h-[3px] bg-[#D9482B] rounded-full animate-cursor-blink"
                        />
                      </span>
                    )}
                    <span className="text-[#94A0AE]">
                      {restAfterNext.replace(/ /g, '␣')}
                    </span>
                  </div>
                ) : (
                  <div className="font-mono text-2xl sm:text-[28px] tracking-[0.12em] font-medium flex flex-wrap items-center justify-center min-h-[38px]">
                    <span className="text-[#0F766E]">{romaji.typedRomaji}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[2px] h-7 bg-[#D9482B] ml-0.5 animate-cursor-blink"
                    />
                    {romaji.typedRomaji.length === 0 && (
                      <span className="ml-2 font-sans text-sm font-normal text-[#8A94A0] tracking-normal">
                        ローマ字ガイド非表示
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Miss / IME feedback line (zero height jump) */}
              <div className="mt-4 h-6 flex items-center justify-center text-xs">
                {imeWarning ? (
                  <span className="inline-flex items-center gap-1.5 text-[#B45309] font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    日本語入力（IME）がオンです。半角英数に切り替えてください。
                  </span>
                ) : lastMissKey ? (
                  <span className="inline-flex items-center gap-1.5 text-[#B91C1C] font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    入力ミス: <span className="font-mono">{lastMissKey.toUpperCase()}</span>
                    {preferences.showGuide && nextChar && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>次は <span className="font-mono font-semibold">{nextChar.toUpperCase()}</span></span>
                      </>
                    )}
                  </span>
                ) : (
                  <span className="text-[#8A94A0]">
                    {mode === 'endless' ? 'いつでも「終了して結果」で記録を確認できます' : '半角英数でそのまま入力してください'}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Paused Overlay */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-[#F2F3F5]/92 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 animate-fade-up">
              <div className="text-xl font-bold text-[#14171A] mb-2">一時停止中</div>
              <p className="text-sm text-[#5A636E] mb-6">
                Esc キーまたは下のボタンから再開できます。
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onPauseToggle}
                  className="px-6 py-2.5 rounded-lg bg-[#D9482B] text-white text-sm font-semibold hover:bg-[#BE3B21] transition-colors"
                >
                  再開する
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="px-5 py-2.5 rounded-lg bg-white border border-[#CFD5DC] text-[#14171A] text-sm font-medium hover:bg-[#E9EBEE] transition-colors"
                >
                  最初からやり直す
                </button>
                <button
                  type="button"
                  onClick={onBackToTitle}
                  className="px-5 py-2.5 rounded-lg bg-transparent text-[#5A636E] text-sm font-medium hover:text-[#14171A] transition-colors"
                >
                  タイトルへ戻る
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tactile Virtual Keyboard */}
      {preferences.showKeyboard && (
        <VirtualKeyboard
          nextChar={gameState === 'PLAYING' ? nextChar : ''}
          lastHitKey={lastHitKey}
          lastMissKey={lastMissKey}
          feedbackTick={feedbackTick}
          showTarget={preferences.showGuide && gameState === 'PLAYING'}
        />
      )}
    </div>
  );
}
