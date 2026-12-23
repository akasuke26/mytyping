interface KeyDef {
  label: string;
  code: string;
  width?: string;
  home?: boolean;
  finger: 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'th';
}

const KEY_ROWS: KeyDef[][] = [
  [
    { label: '1', code: '1', finger: 'lp' },
    { label: '2', code: '2', finger: 'lr' },
    { label: '3', code: '3', finger: 'lm' },
    { label: '4', code: '4', finger: 'li' },
    { label: '5', code: '5', finger: 'li' },
    { label: '6', code: '6', finger: 'ri' },
    { label: '7', code: '7', finger: 'ri' },
    { label: '8', code: '8', finger: 'rm' },
    { label: '9', code: '9', finger: 'rr' },
    { label: '0', code: '0', finger: 'rp' },
    { label: '-', code: '-', finger: 'rp' },
  ],
  [
    { label: 'Q', code: 'q', finger: 'lp' },
    { label: 'W', code: 'w', finger: 'lr' },
    { label: 'E', code: 'e', finger: 'lm' },
    { label: 'R', code: 'r', finger: 'li' },
    { label: 'T', code: 't', finger: 'li' },
    { label: 'Y', code: 'y', finger: 'ri' },
    { label: 'U', code: 'u', finger: 'ri' },
    { label: 'I', code: 'i', finger: 'rm' },
    { label: 'O', code: 'o', finger: 'rr' },
    { label: 'P', code: 'p', finger: 'rp' },
  ],
  [
    { label: 'A', code: 'a', finger: 'lp' },
    { label: 'S', code: 's', finger: 'lr' },
    { label: 'D', code: 'd', finger: 'lm' },
    { label: 'F', code: 'f', home: true, finger: 'li' },
    { label: 'G', code: 'g', finger: 'li' },
    { label: 'H', code: 'h', finger: 'ri' },
    { label: 'J', code: 'j', home: true, finger: 'ri' },
    { label: 'K', code: 'k', finger: 'rm' },
    { label: 'L', code: 'l', finger: 'rr' },
    { label: "'", code: "'", finger: 'rp' },
  ],
  [
    { label: 'Z', code: 'z', finger: 'lp' },
    { label: 'X', code: 'x', finger: 'lr' },
    { label: 'C', code: 'c', finger: 'lm' },
    { label: 'V', code: 'v', finger: 'li' },
    { label: 'B', code: 'b', finger: 'li' },
    { label: 'N', code: 'n', finger: 'ri' },
    { label: 'M', code: 'm', finger: 'ri' },
    { label: ',', code: ',', finger: 'rm' },
    { label: '.', code: '.', finger: 'rr' },
    { label: '/', code: '/', finger: 'rp' },
  ],
];

const FINGER_LABEL: Record<KeyDef['finger'], string> = {
  lp: '左手 小指',
  lr: '左手 薬指',
  lm: '左手 中指',
  li: '左手 人差し指',
  ri: '右手 人差し指',
  rm: '右手 中指',
  rr: '右手 薬指',
  rp: '右手 小指',
  th: '親指',
};

const ROW_OFFSET = ['pl-0', 'pl-5 sm:pl-6', 'pl-8 sm:pl-10', 'pl-11 sm:pl-14'];

interface VirtualKeyboardProps {
  nextChar: string;
  lastHitKey: string | null;
  lastMissKey: string | null;
  feedbackTick: number;
  showTarget: boolean;
}

export function VirtualKeyboard({
  nextChar,
  lastHitKey,
  lastMissKey,
  feedbackTick,
  showTarget,
}: VirtualKeyboardProps) {
  const normalizedTarget = showTarget ? nextChar.toLowerCase() : '';
  const targetDef = KEY_ROWS.flat().find((k) => k.code === normalizedTarget);

  return (
    <div className="w-full max-w-[700px] mx-auto select-none" aria-hidden="true">
      <div className="rounded-xl bg-[#E4E7EC] border border-[#D4D9E0] p-2.5 sm:p-3.5 shadow-[inset_0_1px_2px_rgba(20,23,26,0.06)]">
        <div className="flex flex-col gap-1.5 sm:gap-2">
          {KEY_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 ${ROW_OFFSET[rowIdx]}`}
            >
              {row.map((keyDef) => {
                const isTarget = normalizedTarget !== '' && keyDef.code === normalizedTarget;
                const isHit = lastHitKey === keyDef.code;
                const isMiss = lastMissKey === keyDef.code;

                let keyClass =
                  'bg-[#FFFFFF] text-[#2B323B] border-[#CFD5DC] shadow-[0_2px_0_#C8CFD8]';
                if (isMiss) {
                  keyClass =
                    'bg-[#FDECEC] text-[#B91C1C] border-[#DC2626] shadow-[0_1px_0_#DC2626] animate-keycap-press';
                } else if (isTarget) {
                  keyClass =
                    'bg-[#D9482B] text-white border-[#B9381E] shadow-[0_2px_0_#9B2C16]';
                } else if (isHit) {
                  keyClass =
                    'bg-[#E6F4F2] text-[#0F766E] border-[#0F766E]/40 shadow-[0_1px_0_#99CFC9] animate-keycap-press';
                }

                return (
                  <div
                    key={`${keyDef.code}-${isHit || isMiss ? feedbackTick : 0}`}
                    className={`relative flex items-center justify-center h-9 w-9 sm:h-11 sm:w-11 rounded-md border font-mono text-xs sm:text-sm font-medium transition-colors duration-100 ${keyClass}`}
                  >
                    {keyDef.label}
                    {keyDef.home && (
                      <span
                        className={`absolute bottom-1.5 w-2.5 h-[2px] rounded-full ${
                          isTarget ? 'bg-white/80' : 'bg-[#8A94A0]'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-2.5 pt-2 border-t border-[#D4D9E0] flex items-center justify-between text-xs text-[#5A636E] px-1">
          <span>
            {showTarget && targetDef
              ? `次のキー: ${targetDef.label}（${FINGER_LABEL[targetDef.finger]}）`
              : showTarget && normalizedTarget === ' '
                ? '次のキー: Space（親指）'
                : 'ホームポジション: F / J'}
          </span>
          <span className="font-mono text-[11px] text-[#687380]">Esc 一時停止</span>
        </div>
      </div>
    </div>
  );
}
