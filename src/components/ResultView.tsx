import { RotateCcw, ArrowLeft, Award } from 'lucide-react';
import { getCourseMeta, getModeMeta } from '../game/words';
import type { GameResult } from '../game/types';

interface ResultViewProps {
  result: GameResult;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
  onViewRecords: () => void;
}

export function ResultView({
  result,
  onPlayAgain,
  onBackToTitle,
  onViewRecords,
}: ResultViewProps) {
  const courseMeta = getCourseMeta(result.course);
  const modeMeta = getModeMeta(result.mode);
  const maxMisses = result.weakKeys.reduce((acc, item) => Math.max(acc, item.misses), 1);

  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-8 sm:py-12 animate-fade-up">
      <div className="rounded-2xl bg-white border border-[#DFE3E8] overflow-hidden">
        {/* Top summary header */}
        <div className="px-6 sm:px-10 py-8 border-b border-[#E9EBEE] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-medium text-[#687380] mb-2">
              {modeMeta.label}
              <span aria-hidden="true" className="mx-2">·</span>
              {courseMeta.label}
              {result.isNewBest && (
                <>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span className="inline-flex items-center gap-1 text-[#D9482B] font-semibold">
                    <Award className="w-3.5 h-3.5" />
                    自己ベスト更新
                  </span>
                </>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#14171A] tabular-nums tracking-[-0.02em]">
              {result.score.toLocaleString()}
              <span className="ml-1.5 text-lg font-medium text-[#687380]">点</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#5A636E] tabular-nums">
              {result.wordsCleared}語クリア · 所要時間 {result.elapsedSeconds.toFixed(1)}秒
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-[11px] font-medium text-[#687380]">総合ランク</div>
              <div className="text-sm font-semibold text-[#14171A]">{result.rank.title}</div>
            </div>
            <div
              className={`h-20 w-20 rounded-xl flex items-center justify-center font-mono text-3xl font-semibold border ${
                result.rank.grade === 'S+' || result.rank.grade === 'S'
                  ? 'bg-[#D9482B] text-white border-[#B9381E]'
                  : result.rank.grade === 'A+' || result.rank.grade === 'A'
                    ? 'bg-[#14171A] text-white border-[#14171A]'
                    : 'bg-[#F2F3F5] text-[#14171A] border-[#CFD5DC]'
              }`}
            >
              {result.rank.grade}
            </div>
          </div>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E9EBEE] border-b border-[#E9EBEE]">
          <div className="px-6 py-5">
            <div className="text-xs text-[#687380]">打鍵速度 (KPM)</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
              {result.kpm}
              <span className="ml-1 text-xs font-normal text-[#687380]">/分</span>
            </div>
            <div className="mt-0.5 text-xs text-[#687380] font-mono tabular-nums">
              {result.wpm} WPM
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="text-xs text-[#687380]">正確率</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
              {result.accuracy.toFixed(1)}%
            </div>
            <div className="mt-0.5 text-xs text-[#687380] tabular-nums">
              ミス {result.missKeys}回
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="text-xs text-[#687380]">最大コンボ</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
              {result.maxCombo}
              <span className="ml-1 text-xs font-normal text-[#687380]">連続</span>
            </div>
            <div className="mt-0.5 text-xs text-[#687380] tabular-nums">
              正打 {result.correctKeys}回
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="text-xs text-[#687380]">平均打鍵/秒</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
              {(result.elapsedSeconds > 0 ? result.correctKeys / result.elapsedSeconds : 0).toFixed(1)}
              <span className="ml-1 text-xs font-normal text-[#687380]">回/秒</span>
            </div>
            <div className="mt-0.5 text-xs text-[#687380] tabular-nums">
              合計 {result.correctKeys + result.missKeys}打鍵
            </div>
          </div>
        </div>

        {/* Weak Keys Analysis */}
        <div className="px-6 sm:px-10 py-6">
          <div className="text-xs font-semibold text-[#2B323B] mb-3">苦手なキー</div>
          {result.weakKeys.length === 0 ? (
            <p className="text-sm text-[#0F766E] font-medium">
              ノーミスで打ち切りました。素晴らしい安定感です。
            </p>
          ) : (
            <div className="space-y-2.5">
              {result.weakKeys.map((item) => (
                <div key={item.key} className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-md bg-[#F2F3F5] border border-[#DFE3E8] inline-flex items-center justify-center font-mono text-sm font-semibold text-[#14171A] shrink-0">
                    {item.key === ' ' ? '␣' : item.key.toUpperCase()}
                  </span>
                  <div className="flex-1 h-2 bg-[#E9EBEE] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#D9482B] rounded-full"
                      style={{ width: `${Math.max(12, Math.round((item.misses / maxMisses) * 100))}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-xs text-[#4A525C] tabular-nums shrink-0">
                    {item.misses}回ミス
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D9482B] text-white text-sm font-semibold hover:bg-[#BE3B21] transition-colors shadow-[0_2px_0_#9B2C16] whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            もう一度プレイ
          </button>

          <button
            type="button"
            onClick={onBackToTitle}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#CFD5DC] text-[#14171A] text-sm font-medium hover:bg-[#E9EBEE] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            コースを変えて遊ぶ
          </button>
        </div>

        <button
          type="button"
          onClick={onViewRecords}
          className="text-sm font-medium text-[#4A525C] hover:text-[#14171A] underline underline-offset-4 transition-colors whitespace-nowrap"
        >
          過去の記録を見る
        </button>
      </div>
    </div>
  );
}
