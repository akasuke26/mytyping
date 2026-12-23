import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { COURSES, GAME_MODES, getCourseMeta, getModeMeta } from '../game/words';
import { getRecordKey } from '../game/storage';
import { computeAccuracy } from '../game/scoring';
import type { StoredData } from '../game/types';

interface RecordsViewProps {
  data: StoredData;
  onClearRecords: () => void;
  onStartQuick: () => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

export function RecordsView({ data, onClearRecords, onStartQuick }: RecordsViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const lifetimeAccuracy = computeAccuracy(data.totals.correctKeys, data.totals.missKeys);

  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 py-8 sm:py-12 animate-fade-up space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14171A] tracking-[-0.02em]">
            打鍵の記録
          </h1>
          <p className="mt-1.5 text-sm text-[#5A636E]">
            ブラウザ内に保存された自己ベストと直近のプレイ履歴です。
          </p>
        </div>

        {data.history.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmingReset ? (
              <>
                <span className="text-xs text-[#B91C1C] font-medium">本当に削除しますか？</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearRecords();
                    setConfirmingReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#B91C1C] text-white hover:bg-[#991B1B] transition-colors whitespace-nowrap"
                >
                  削除する
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-white border border-[#CFD5DC] text-[#2B323B] hover:bg-[#E9EBEE] transition-colors whitespace-nowrap"
                >
                  キャンセル
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white border border-[#DFE3E8] text-[#5A636E] hover:text-[#B91C1C] hover:border-[#FCA5A5] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                記録をリセット
              </button>
            )}
          </div>
        )}
      </div>

      {/* Lifetime totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 bg-white rounded-xl border border-[#DFE3E8] divide-y sm:divide-y-0 sm:divide-x divide-[#E9EBEE]">
        <div className="p-5">
          <div className="text-xs text-[#687380]">累計プレイ</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {data.totals.sessions}
            <span className="ml-1 text-xs font-normal text-[#687380]">回</span>
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#687380]">累計クリア語数</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {data.totals.wordsCleared.toLocaleString()}
            <span className="ml-1 text-xs font-normal text-[#687380]">語</span>
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#687380]">累計正打数</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {data.totals.correctKeys.toLocaleString()}
            <span className="ml-1 text-xs font-normal text-[#687380]">打鍵</span>
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#687380]">平均正確率</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#14171A] tabular-nums">
            {data.totals.sessions > 0 ? `${lifetimeAccuracy.toFixed(1)}%` : '—'}
          </div>
        </div>
      </div>

      {/* Best score matrix */}
      <div>
        <h2 className="text-base font-bold text-[#14171A] mb-3">コース別ベストスコア</h2>
        <div className="overflow-x-auto bg-white rounded-xl border border-[#DFE3E8]">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBEE] text-xs font-medium text-[#687380]">
                <th className="py-3 px-4">コース</th>
                {GAME_MODES.map((m) => (
                  <th key={m.id} className="py-3 px-4 text-right whitespace-nowrap">
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EBEE]">
              {COURSES.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-medium text-[#14171A] whitespace-nowrap">
                    {c.label}
                  </td>
                  {GAME_MODES.map((m) => {
                    const best = data.bests[getRecordKey(m.id, c.id)];
                    return (
                      <td
                        key={m.id}
                        className="py-3 px-4 text-right tabular-nums whitespace-nowrap"
                      >
                        {best ? (
                          <div>
                            <span className="font-mono font-semibold text-[#14171A]">
                              {best.score.toLocaleString()}
                            </span>
                            <span className="ml-2 text-xs text-[#687380] font-mono">
                              {best.rank} · {best.kpm} KPM
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#94A0AE]">未記録</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent history */}
      <div>
        <h2 className="text-base font-bold text-[#14171A] mb-3">直近の履歴</h2>
        {data.history.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DFE3E8] px-6 py-12 text-center">
            <p className="text-sm text-[#5A636E] mb-4">
              まだプレイ記録がありません。最初の1回を走ってみましょう。
            </p>
            <button
              type="button"
              onClick={onStartQuick}
              className="px-5 py-2.5 rounded-lg bg-[#D9482B] text-white text-sm font-semibold hover:bg-[#BE3B21] transition-colors"
            >
              ゲームを始める
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl border border-[#DFE3E8]">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E9EBEE] text-xs font-medium text-[#687380]">
                  <th className="py-3 px-4">日時</th>
                  <th className="py-3 px-4">モード</th>
                  <th className="py-3 px-4">コース</th>
                  <th className="py-3 px-4 text-right">スコア</th>
                  <th className="py-3 px-4 text-right">ランク</th>
                  <th className="py-3 px-4 text-right">KPM</th>
                  <th className="py-3 px-4 text-right">正確率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EBEE] tabular-nums">
                {data.history.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4 font-mono text-xs text-[#687380] whitespace-nowrap">
                      {formatDate(item.timestamp)}
                    </td>
                    <td className="py-3 px-4 text-[#2B323B] whitespace-nowrap">
                      {getModeMeta(item.mode).shortLabel}
                    </td>
                    <td className="py-3 px-4 text-[#14171A] font-medium whitespace-nowrap">
                      {getCourseMeta(item.course).label}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#14171A] whitespace-nowrap">
                      {item.score.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#D9482B] whitespace-nowrap">
                      {item.rank.grade}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#2B323B] whitespace-nowrap">
                      {item.kpm}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#2B323B] whitespace-nowrap">
                      {item.accuracy.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
