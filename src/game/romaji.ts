/**
 * Flexible Japanese Hiragana -> Romaji typing state machine.
 * Supports common multi-pattern inputs (e.g. si/shi, ti/chi, tu/tsu, zi/ji, hu/fu,
 * sokuon consonant doubling or ltu/xtu, and smart single-'n' resolution).
 */

const DIGRAPH_MAP: Record<string, string[]> = {
  きゃ: ['kya'],
  きゅ: ['kyu'],
  きょ: ['kyo'],
  きぇ: ['kye'],
  きぃ: ['kyi'],
  ぎゃ: ['gya'],
  ぎゅ: ['gyu'],
  ぎょ: ['gyo'],
  ぎぇ: ['gye'],
  しゃ: ['sha', 'sya'],
  しゅ: ['shu', 'syu'],
  しょ: ['sho', 'syo'],
  しぇ: ['she', 'sye'],
  じゃ: ['ja', 'zya', 'jya'],
  じゅ: ['ju', 'zyu', 'jyu'],
  じょ: ['jo', 'zyo', 'jyo'],
  じぇ: ['je', 'zye', 'jye'],
  ちゃ: ['cha', 'tya', 'cya'],
  ちゅ: ['chu', 'tyu', 'cyu'],
  ちょ: ['cho', 'tyo', 'cyo'],
  ちぇ: ['che', 'tye', 'cye'],
  ぢゃ: ['dya'],
  ぢゅ: ['dyu'],
  ぢょ: ['dyo'],
  にゃ: ['nya'],
  にゅ: ['nyu'],
  にょ: ['nyo'],
  にぇ: ['nye'],
  ひゃ: ['hya'],
  ひゅ: ['hyu'],
  ひょ: ['hyo'],
  ひぇ: ['hye'],
  びゃ: ['bya'],
  びゅ: ['byu'],
  びょ: ['byo'],
  ぴゃ: ['pya'],
  ぴゅ: ['pyu'],
  ぴょ: ['pyo'],
  みゃ: ['mya'],
  みゅ: ['myu'],
  みょ: ['myo'],
  りゃ: ['rya'],
  りゅ: ['ryu'],
  りょ: ['ryo'],
  ふぁ: ['fa', 'fwa'],
  ふぃ: ['fi', 'fyi'],
  ふぇ: ['fe', 'fye'],
  ふぉ: ['fo', 'fwo'],
  ふゅ: ['fyu'],
  てぃ: ['thi', 'teli', 'texi'],
  てゅ: ['thu'],
  でぃ: ['dhi', 'deli', 'dexi'],
  でゅ: ['dhu'],
  とぅ: ['twu'],
  どぅ: ['dwu'],
  うぃ: ['wi', 'whi'],
  うぇ: ['we', 'whe'],
  うぉ: ['wo', 'who'],
  ゔぁ: ['va'],
  ゔぃ: ['vi'],
  ゔぇ: ['ve'],
  ゔぉ: ['vo'],
  ゔゅ: ['vyu'],
  くぁ: ['qa', 'kwa'],
  くぃ: ['qi', 'kwi'],
  くぇ: ['qe', 'kwe'],
  くぉ: ['qo', 'kwo'],
  いぇ: ['ye'],
  ちぃ: ['cyi'],
  しぃ: ['syi'],
};

const MONOGRAPH_MAP: Record<string, string[]> = {
  あ: ['a'],
  い: ['i'],
  う: ['u', 'wu'],
  え: ['e'],
  お: ['o'],
  か: ['ka', 'ca'],
  き: ['ki'],
  く: ['ku', 'cu', 'qu'],
  け: ['ke'],
  こ: ['ko', 'co'],
  さ: ['sa'],
  し: ['shi', 'si', 'ci'],
  す: ['su'],
  せ: ['se', 'ce'],
  そ: ['so'],
  た: ['ta'],
  ち: ['chi', 'ti'],
  つ: ['tsu', 'tu'],
  て: ['te'],
  と: ['to'],
  な: ['na'],
  に: ['ni'],
  ぬ: ['nu'],
  ね: ['ne'],
  の: ['no'],
  は: ['ha'],
  ひ: ['hi'],
  ふ: ['fu', 'hu'],
  へ: ['he'],
  ほ: ['ho'],
  ま: ['ma'],
  み: ['mi'],
  む: ['mu'],
  め: ['me'],
  も: ['mo'],
  や: ['ya'],
  ゆ: ['yu'],
  よ: ['yo'],
  ら: ['ra'],
  り: ['ri'],
  る: ['ru'],
  れ: ['re'],
  ろ: ['ro'],
  わ: ['wa'],
  ゐ: ['wi'],
  ゑ: ['we'],
  を: ['wo'],
  ん: ['nn', 'xn', "n'"],
  が: ['ga'],
  ぎ: ['gi'],
  ぐ: ['gu'],
  げ: ['ge'],
  ご: ['go'],
  ざ: ['za'],
  じ: ['ji', 'zi'],
  ず: ['zu'],
  ぜ: ['ze'],
  ぞ: ['zo'],
  だ: ['da'],
  ぢ: ['di'],
  づ: ['du'],
  で: ['de'],
  ど: ['do'],
  ば: ['ba'],
  び: ['bi'],
  ぶ: ['bu'],
  べ: ['be'],
  ぼ: ['bo'],
  ぱ: ['pa'],
  ぴ: ['pi'],
  ぷ: ['pu'],
  ぺ: ['pe'],
  ぽ: ['po'],
  ゔ: ['vu'],
  ぁ: ['la', 'xa'],
  ぃ: ['li', 'xi'],
  ぅ: ['lu', 'xu'],
  ぇ: ['le', 'xe'],
  ぉ: ['lo', 'xo'],
  ゃ: ['lya', 'xya'],
  ゅ: ['lyu', 'xyu'],
  ょ: ['lyo', 'xyo'],
  ゎ: ['lwa', 'xwa'],
  っ: ['ltu', 'xtu', 'ltsu'],
  ー: ['-'],
  '、': [','],
  '。': ['.'],
  '・': ['/'],
  '！': ['!'],
  '？': ['?'],
  ' ': [' '],
  '　': [' '],
};

export interface KanaToken {
  kana: string;
  options: string[];
  allowSingleN?: boolean;
}

const VOWELS_AND_NY = new Set(['a', 'i', 'u', 'e', 'o', 'y', 'n', "'", '-', ',', '.', '!', '?', ' ']);

function getBaseOptions(kana: string): string[] {
  if (DIGRAPH_MAP[kana]) return DIGRAPH_MAP[kana];
  if (MONOGRAPH_MAP[kana]) return MONOGRAPH_MAP[kana];
  // Fallback for ASCII characters inside readings
  if (/^[a-zA-Z0-9\-,.!?/ ]$/.test(kana)) {
    return [kana.toLowerCase()];
  }
  return [kana];
}

export function tokenizeYomi(yomi: string): KanaToken[] {
  const tokens: KanaToken[] = [];
  let i = 0;

  while (i < yomi.length) {
    const pair = yomi.slice(i, i + 2);
    if (pair.length === 2 && DIGRAPH_MAP[pair]) {
      tokens.push({ kana: pair, options: [...DIGRAPH_MAP[pair]] });
      i += 2;
      continue;
    }

    const ch = yomi[i];
    if (ch === 'っ' && i + 1 < yomi.length) {
      // Peek next token to generate doubled-consonant candidates
      const nextPair = yomi.slice(i + 1, i + 3);
      const nextKana = nextPair.length === 2 && DIGRAPH_MAP[nextPair] ? nextPair : yomi[i + 1];
      const nextOpts = getBaseOptions(nextKana);
      const doubled = new Set<string>();

      for (const opt of nextOpts) {
        const first = opt[0];
        if (first && /^[a-z]$/.test(first) && !['a', 'i', 'u', 'e', 'o', 'n'].includes(first)) {
          doubled.add(first + opt);
        }
      }

      if (doubled.size > 0) {
        const explicitSokuon: string[] = [];
        for (const s of ['ltu', 'xtu', 'ltsu']) {
          for (const opt of nextOpts) {
            explicitSokuon.push(s + opt);
          }
        }
        tokens.push({
          kana: ch + nextKana,
          options: [...Array.from(doubled), ...explicitSokuon],
        });
        i += 1 + nextKana.length;
        continue;
      }
    }

    if (ch === 'ん') {
      const nextChar = yomi[i + 1];
      let allowSingleN = false;
      if (nextChar) {
        const nextPair = yomi.slice(i + 1, i + 3);
        const nextKana = nextPair.length === 2 && DIGRAPH_MAP[nextPair] ? nextPair : nextChar;
        const nextOpts = getBaseOptions(nextKana);
        // Allow single 'n' if next kana's first option starts with a consonant other than n/y
        allowSingleN = nextOpts.every((opt) => opt.length > 0 && !VOWELS_AND_NY.has(opt[0]));
      }
      tokens.push({
        kana: 'ん',
        options: ['nn', 'xn', "n'"],
        allowSingleN,
      });
      i += 1;
      continue;
    }

    tokens.push({ kana: ch, options: [...getBaseOptions(ch)] });
    i += 1;
  }

  return tokens;
}

export interface RomajiProgress {
  tokens: KanaToken[];
  tokenIndex: number;
  currentBuffer: string;
  typedRomaji: string;
  completedKana: string;
  activeKana: string;
  remainingKana: string;
  remainingGuide: string;
  nextChar: string;
  done: boolean;
}

export function createRomajiState(yomi: string): RomajiProgress {
  const tokens = tokenizeYomi(yomi);
  return computeViewState(tokens, 0, '', '');
}

function getDisplayGuideForToken(token: KanaToken, buffer: string): string {
  if (token.kana === 'ん' && token.allowSingleN) {
    if (buffer === '') return 'n';
    if (buffer === 'n') return '';
  }
  const match = token.options.find((opt) => opt.startsWith(buffer));
  if (match) {
    return match.slice(buffer.length);
  }
  return token.options[0] ?? '';
}

function computeViewState(
  tokens: KanaToken[],
  tokenIndex: number,
  currentBuffer: string,
  typedRomaji: string
): RomajiProgress {
  if (tokenIndex >= tokens.length) {
    return {
      tokens,
      tokenIndex,
      currentBuffer: '',
      typedRomaji,
      completedKana: tokens.map((t) => t.kana).join(''),
      activeKana: '',
      remainingKana: '',
      remainingGuide: '',
      nextChar: '',
      done: true,
    };
  }

  const active = tokens[tokenIndex];
  const currentRem = getDisplayGuideForToken(active, currentBuffer);
  const restRem = tokens
    .slice(tokenIndex + 1)
    .map((t) => t.options[0] ?? '')
    .join('');
  const remainingGuide = currentRem + restRem;

  const shiftVisualToNext =
    active.kana === 'ん' &&
    Boolean(active.allowSingleN) &&
    currentBuffer === 'n' &&
    tokenIndex + 1 < tokens.length;

  const visualIdx = shiftVisualToNext ? tokenIndex + 1 : tokenIndex;

  return {
    tokens,
    tokenIndex,
    currentBuffer,
    typedRomaji,
    completedKana: tokens
      .slice(0, visualIdx)
      .map((t) => t.kana)
      .join(''),
    activeKana: tokens[visualIdx].kana,
    remainingKana: tokens
      .slice(visualIdx + 1)
      .map((t) => t.kana)
      .join(''),
    remainingGuide,
    nextChar: remainingGuide[0] ?? '',
    done: false,
  };
}

export interface KeyProcessResult {
  matched: boolean;
  wordCompleted: boolean;
  state: RomajiProgress;
  expectedChar: string;
}

export function processRomajiKey(state: RomajiProgress, rawKey: string): KeyProcessResult {
  if (state.done) {
    return { matched: false, wordCompleted: false, state, expectedChar: '' };
  }

  const key = rawKey.length === 1 ? rawKey.toLowerCase() : rawKey;
  const currentToken = state.tokens[state.tokenIndex];
  const candidateBuffer = state.currentBuffer + key;

  // 1. Exact completion match on current token
  const exactMatch = currentToken.options.find((opt) => opt === candidateBuffer);
  if (exactMatch) {
    const nextState = computeViewState(
      state.tokens,
      state.tokenIndex + 1,
      '',
      state.typedRomaji + key
    );
    return {
      matched: true,
      wordCompleted: nextState.done,
      state: nextState,
      expectedChar: nextState.nextChar,
    };
  }

  // 2. Prefix match on current token
  const prefixMatch = currentToken.options.some((opt) => opt.startsWith(candidateBuffer));
  if (prefixMatch) {
    const nextState = computeViewState(
      state.tokens,
      state.tokenIndex,
      candidateBuffer,
      state.typedRomaji + key
    );
    return {
      matched: true,
      wordCompleted: false,
      state: nextState,
      expectedChar: nextState.nextChar,
    };
  }

  // 3. Special fallback: if current token is 'ん' and buffer is 'n', allow skipping straight to next token
  if (
    currentToken.kana === 'ん' &&
    state.currentBuffer === 'n' &&
    state.tokenIndex + 1 < state.tokens.length &&
    !VOWELS_AND_NY.has(key)
  ) {
    const nextToken = state.tokens[state.tokenIndex + 1];
    const nextExact = nextToken.options.find((opt) => opt === key);
    if (nextExact) {
      const nextState = computeViewState(
        state.tokens,
        state.tokenIndex + 2,
        '',
        state.typedRomaji + key
      );
      return {
        matched: true,
        wordCompleted: nextState.done,
        state: nextState,
        expectedChar: nextState.nextChar,
      };
    }
    const nextPrefix = nextToken.options.some((opt) => opt.startsWith(key));
    if (nextPrefix) {
      const nextState = computeViewState(
        state.tokens,
        state.tokenIndex + 1,
        key,
        state.typedRomaji + key
      );
      return {
        matched: true,
        wordCompleted: false,
        state: nextState,
        expectedChar: nextState.nextChar,
      };
    }
  }

  // Mistype
  return {
    matched: false,
    wordCompleted: false,
    state,
    expectedChar: state.nextChar,
  };
}
