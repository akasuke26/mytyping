import { useState } from 'react';
import { Keyboard, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { COURSES, GAME_MODES } from '../game/words';
import { getRecordKey } from '../game/storage';
import type { BestRecord, CourseId, GameModeId, UserPreferences } from '../game/types';

const HERO_IMAGE_SRC = '/src/assets/images/title_keyboard_studio_1798023740037.jpg';

interface TitleScreenProps {
  preferences: UserPreferences;
  bests: Record<string, BestRecord>;
  totalSessions: number;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onStart: () => void;
}

export function TitleScreen({
  preferences,
  bests,
  totalSessions,
  onUpdatePreferences,
  onStart,
}: TitleScreenProps) {
  const [imageError, setImageError] = useState(false);

  const selectedBest = bests[getRecordKey(preferences.selectedMode, preferences.selectedCourse)];

  const handleModeSelect = (mode: GameModeId) => {
    onUpdatePreferences({ selectedMode: mode });
  };

  const handleCourseSelect = (course: CourseId) => {
    onUpdatePreferences({ selectedCourse: course });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-8 sm:py-12 animate-fade-up">
      {/* Main 2-column editorial split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left: Primary controls */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-[#687380] mb-3">
              日本語ローマ字タイピング
            </p>
            <h1 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.2] tracking-[-0.02em] text-[#14171A] [text-wrap:balance]">
              指のリズムを整える、静かな打鍵練習。
            </h1>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#4A525C] max-w-[52ch]">
              「shi / si」「chi / ti」「n / nn」などの多様なローマ字入力に対応。
              心地よい打鍵音とシンプルな画面で、速度と正確さを気持ちよく磨けます。
            </p>
          </div>

          {/* Mode Selector (Segmented Control) */}
          <div className="space-y-5">
            <div>
              <div className="text-xs font-medium text-[#5A636E] mb-2">モード</div>
              <div
                className="grid grid-cols-3 gap-1 p-1 bg-[#E5E8EC] rounded-lg"
                role="tablist"
                aria-label="ゲームモード"
              >
                {GAME_MODES.map((mode) => {
                  const active = preferences.selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleModeSelect(mode.id)}
                      className={`py-2 px-2 text-xs sm:text-sm font-medium rounded-md transition-all duration-150 whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#14171A] shadow-[0_1px_2px_rgba(20,23,26,0.08)]'
                          : 'text-[#5A636E] hover:text-[#14171A]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#687380]">
                {GAME_MODES.find((m) => m.id === preferences.selectedMode)?.description}
              </p>
            </div>

            {/* Course Selector */}
            <div>
              <div className="text-xs font-medium text-[#5A636E] mb-2">お題コース</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COURSES.map((course) => {
                  const active = preferences.selectedCourse === course.id;
                  const best = bests[getRecordKey(preferences.selectedMode, course.id)];
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => handleCourseSelect(course.id)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-all duration-150 ${
                        active
                          ? 'bg-white border-[#D9482B] shadow-[0_1px_3px_rgba(217,72,43,0.1)]'
                          : 'bg-white/75 border-[#DFE3E8] hover:border-[#BFC7D1] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            active ? 'text-[#14171A]' : 'text-[#2B323B]'
                          }`}
                        >
                          {course.label}
                        </span>
                        <span className="text-[11px] text-[#687380] whitespace-nowrap shrink-0">
                          {course.difficulty}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-[#687380]">
                        <span className="truncate">{course.description}</span>
                        {best && (
                          <span className="font-mono tabular-nums text-[#4A525C] shrink-0">
                            {best.score.toLocaleString()}点
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Start Action */}
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStart}
                className="px-7 py-3 bg-[#D9482B] text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-[#BE3B21] transition-colors shadow-[0_2px_0_#9B2C16] active:translate-y-[1px] active:shadow-none whitespace-nowrap shrink-0"
              >
                ゲームを始める
              </button>

              <div className="text-xs text-[#687380]">
                {selectedBest ? (
                  <span className="tabular-nums">
                    自己ベスト {selectedBest.score.toLocaleString()}点 · {selectedBest.kpm} KPM · ランク{' '}
                    {selectedBest.rank}
                  </span>
                ) : (
                  <span>Space または Enter キーでも開始できます</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean editorial studio keyboard photograph */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="relative flex-1 min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#DFE3E8] bg-[#E5E8EC]">
            {!imageError ? (
              <img
                src={HERO_IMAGE_SRC}
                alt="グレーのデスクマットに置かれたメカニカルキーボードと朱色のEscキー"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center bg-gradient-to-br from-[#ECEEF1] to-[#DFE3E8] text-[#4A525C] p-6">
                <Keyboard className="w-12 h-12 mb-3 text-[#687380]" strokeWidth={1.5} />
                <span className="text-sm font-medium">打鍵 — 日本語タイピング</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subtle bottom strip: Quick toggles & quiet summary metadata */}
      <div className="mt-10 pt-6 border-t border-[#DFE3E8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preferences.soundEnabled
                ? 'bg-white border-[#CFD5DC] text-[#14171A]'
                : 'bg-transparent border-[#DFE3E8] text-[#687380] hover:text-[#14171A]'
            }`}
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            打鍵音: {preferences.soundEnabled ? 'オン' : 'オフ'}
          </button>

          <button
            type="button"
            onClick={() => onUpdatePreferences({ showGuide: !preferences.showGuide })}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preferences.showGuide
                ? 'bg-white border-[#CFD5DC] text-[#14171A]'
                : 'bg-transparent border-[#DFE3E8] text-[#687380] hover:text-[#14171A]'
            }`}
          >
            {preferences.showGuide ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            ローマ字ガイド: {preferences.showGuide ? '表示' : '非表示'}
          </button>

          <button
            type="button"
            onClick={() => onUpdatePreferences({ showKeyboard: !preferences.showKeyboard })}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preferences.showKeyboard
                ? 'bg-white border-[#CFD5DC] text-[#14171A]'
                : 'bg-transparent border-[#DFE3E8] text-[#687380] hover:text-[#14171A]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            キーボード表示: {preferences.showKeyboard ? '表示' : '非表示'}
          </button>
        </div>

        <div className="text-xs text-[#687380] tabular-nums">
          <span>累計プレイ {totalSessions}回</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>データはブラウザ内に自動保存</span>
        </div>
      </div>
    </div>
  );
}
