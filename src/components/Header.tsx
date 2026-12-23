import type { AppView, GameState } from '../game/types';

interface HeaderProps {
  view: AppView;
  gameState: GameState;
  onNavigate: (view: AppView) => void;
  onBrandClick: () => void;
  onPrimaryAction: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'play', label: '遊ぶ' },
  { id: 'records', label: '記録' },
  { id: 'guide', label: '遊び方' },
];

export function Header({
  view,
  gameState,
  onNavigate,
  onBrandClick,
  onPrimaryAction,
}: HeaderProps) {
  const isPlayingOrCountdown =
    view === 'play' && (gameState === 'PLAYING' || gameState === 'COUNTDOWN' || gameState === 'PAUSED');

  return (
    <header className="w-full border-b border-[#DFE3E8] bg-[#F2F3F5]/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="mx-auto max-w-[1200px] h-16 px-5 sm:px-8 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onBrandClick}
          className="text-xl font-bold tracking-[0.06em] text-[#14171A] hover:text-[#D9482B] transition-colors whitespace-nowrap shrink-0"
        >
          打鍵
        </button>

        <nav className="flex items-center gap-6 sm:gap-8" aria-label="メインナビゲーション">
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#14171A]' : 'text-[#5A636E] hover:text-[#14171A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#D9482B] transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              isPlayingOrCountdown
                ? 'bg-[#FFFFFF] text-[#14171A] border border-[#CFD5DC] hover:bg-[#E9EBEE]'
                : 'bg-[#14171A] text-white hover:bg-[#D9482B]'
            }`}
          >
            {isPlayingOrCountdown ? 'タイトルへ' : 'ゲーム開始'}
          </button>
        </div>
      </div>
    </header>
  );
}
