import { RANK_TABLE } from '../game/scoring';

const ROMAJI_EXAMPLES = [
  { kana: 'し', variants: 'shi / si / ci' },
  { kana: 'ち', variants: 'chi / ti' },
  { kana: 'つ', variants: 'tsu / tu' },
  { kana: 'ふ', variants: 'fu / hu' },
  { kana: 'じ', variants: 'ji / zi' },
  { kana: 'しゃ / しゅ / しょ', variants: 'sha / sya, shu / syu, sho / syo' },
  { kana: 'ちゃ / ちゅ / ちょ', variants: 'cha / tya, chu / tyu, cho / tyo' },
  { kana: 'じゃ / じゅ / じょ', variants: 'ja / zya / jya など' },
  { kana: 'っ（促音）', variants: '次の子音を重ねる / ltu / xtu' },
  { kana: 'ん（撥音）', variants: 'n（子音の前） / nn / xn' },
];

export function GuideView({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-8 sm:py-12 animate-fade-up space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#14171A] tracking-[-0.02em]">
          遊び方と入力ルール
        </h1>
        <p className="mt-1.5 text-sm text-[#5A636E]">
          「打鍵」は半角英数モードのまま、自然なローマ字入力で遊べる日本語タイピングゲームです。
        </p>
      </div>

      {/* Controls */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-[#14171A]">基本操作</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-[#DFE3E8] p-5">
            <div className="font-mono text-xs font-semibold text-[#D9482B] mb-2">Space / Enter</div>
            <div className="text-sm font-semibold text-[#14171A]">ゲーム開始</div>
            <p className="mt-1 text-xs leading-relaxed text-[#5A636E]">
              タイトル画面や結果画面からすぐに次のゲームを始められます。
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#DFE3E8] p-5">
            <div className="font-mono text-xs font-semibold text-[#D9482B] mb-2">Esc</div>
            <div className="text-sm font-semibold text-[#14171A]">一時停止・再開</div>
            <p className="mt-1 text-xs leading-relaxed text-[#5A636E]">
              プレイ中にいつでも停止して、再開ややり直しを選べます。
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#DFE3E8] p-5">
            <div className="font-mono text-xs font-semibold text-[#D9482B] mb-2">半角英数</div>
            <div className="text-sm font-semibold text-[#14171A]">IMEオフで入力</div>
            <p className="mt-1 text-xs leading-relaxed text-[#5A636E]">
              日本語変換がオンになっている場合は画面内に案内が表示されます。
            </p>
          </div>
        </div>
      </section>

      {/* Romaji Flexibility */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#14171A]">対応しているローマ字入力</h2>
        <p className="text-sm text-[#5A636E]">
          ヘボン式・訓令式のどちらにも対応しています。途中まで入力すると残りのガイドが自動で切り替わります。
        </p>
        <div className="bg-white rounded-xl border border-[#DFE3E8] overflow-hidden">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBEE] text-xs font-medium text-[#687380]">
                <th className="py-3 px-5">かな</th>
                <th className="py-3 px-5">入力パターン</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EBEE]">
              {ROMAJI_EXAMPLES.map((row) => (
                <tr key={row.kana}>
                  <td className="py-2.5 px-5 font-medium text-[#14171A] whitespace-nowrap">
                    {row.kana}
                  </td>
                  <td className="py-2.5 px-5 font-mono text-xs sm:text-sm text-[#4A525C]">
                    {row.variants}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scoring & Ranks */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#14171A]">スコアとランクの目安</h2>
        <p className="text-sm text-[#5A636E]">
          正打1回ごとに基礎点とコンボ倍率（最大 ×2.0）が加算されます。ミスをするとコンボがリセットされます。
        </p>
        <div className="bg-white rounded-xl border border-[#DFE3E8] overflow-hidden">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E9EBEE] text-xs font-medium text-[#687380]">
                <th className="py-3 px-5">ランク</th>
                <th className="py-3 px-5">称号</th>
                <th className="py-3 px-5 text-right">60秒スコア目安</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9EBEE] tabular-nums">
              {RANK_TABLE.map((tier) => (
                <tr key={tier.grade}>
                  <td className="py-2.5 px-5 font-mono font-semibold text-[#14171A]">
                    {tier.grade}
                  </td>
                  <td className="py-2.5 px-5 text-[#2B323B]">{tier.title}</td>
                  <td className="py-2.5 px-5 text-right font-mono text-[#4A525C]">
                    {tier.minScore === 0 ? '—' : `${tier.minScore.toLocaleString()}点以上`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={onStart}
          className="px-7 py-3 rounded-lg bg-[#D9482B] text-white text-sm font-semibold hover:bg-[#BE3B21] transition-colors shadow-[0_2px_0_#9B2C16]"
        >
          さっそく始める
        </button>
      </div>
    </div>
  );
}
