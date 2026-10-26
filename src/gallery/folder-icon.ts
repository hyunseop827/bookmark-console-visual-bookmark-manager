// A folder's icon is an emoji at the start of its Chrome name ("🎵 음악"), so it syncs with the
// bookmarks and shows the same on every PC and in Chrome's own bookmark bar. Any emoji there counts
// as the icon; the picker's lists offer only emoji that every OS draws as color emoji, and its own
// field takes any other.
import { trimBlank } from './bookmarks';

/** Icon of a folder without one. */
export const DEFAULT_FOLDER_ICON = '📁';

/**
 * The picker's choices by category, each shown by its symbol. Every choice is one code point from
 * Unicode 11.0 (2018) or earlier that is drawn as emoji without a variation selector, so Windows 10
 * and later, macOS, ChromeOS and Linux all show it in color (no flags, skin tones or joined
 * sequences, which some systems draw as letters or several emoji).
 */
export const ICON_CATEGORIES: readonly { symbol: string; label: string; icons: readonly { icon: string; label: string }[] }[] = [
  {
    symbol: '🎵',
    label: '미디어·취미',
    icons: [
      { icon: '🎵', label: '음악' },
      { icon: '🎧', label: '헤드폰' },
      { icon: '🎤', label: '마이크' },
      { icon: '🎸', label: '기타' },
      { icon: '🎹', label: '피아노' },
      { icon: '🎻', label: '바이올린' },
      { icon: '🥁', label: '드럼' },
      { icon: '🎬', label: '영화' },
      { icon: '🎥', label: '영상' },
      { icon: '📺', label: 'TV' },
      { icon: '🍿', label: '팝콘' },
      { icon: '🎮', label: '게임' },
      { icon: '🎲', label: '주사위' },
      { icon: '🧩', label: '퍼즐' },
      { icon: '🎨', label: '미술' },
      { icon: '📷', label: '사진' },
      { icon: '📚', label: '책' },
      { icon: '📖', label: '읽기' },
      { icon: '🎭', label: '공연' },
      { icon: '🎯', label: '목표' },
      { icon: '🎳', label: '볼링' },
    ],
  },
  {
    symbol: '⚽',
    label: '운동',
    icons: [
      { icon: '⚽', label: '축구' },
      { icon: '⚾', label: '야구' },
      { icon: '🏀', label: '농구' },
      { icon: '🏈', label: '미식축구' },
      { icon: '🎾', label: '테니스' },
      { icon: '🏐', label: '배구' },
      { icon: '🏓', label: '탁구' },
      { icon: '🏸', label: '배드민턴' },
      { icon: '⛳', label: '골프' },
      { icon: '🎿', label: '스키' },
      { icon: '🏂', label: '스노보드' },
      { icon: '🏄', label: '서핑' },
      { icon: '🏊', label: '수영' },
      { icon: '🚴', label: '자전거 타기' },
      { icon: '🏃', label: '달리기' },
      { icon: '🧘', label: '요가' },
      { icon: '🥊', label: '권투' },
      { icon: '🏆', label: '트로피' },
      { icon: '🥇', label: '금메달' },
    ],
  },
  {
    symbol: '💼',
    label: '일·공부',
    icons: [
      { icon: '💼', label: '일' },
      { icon: '💻', label: '컴퓨터' },
      { icon: '📱', label: '휴대폰' },
      { icon: '📧', label: '메일' },
      { icon: '📝', label: '메모' },
      { icon: '📒', label: '공책' },
      { icon: '📓', label: '노트' },
      { icon: '📂', label: '열린 폴더' },
      { icon: '📅', label: '달력' },
      { icon: '📊', label: '차트' },
      { icon: '📈', label: '성장' },
      { icon: '📌', label: '고정' },
      { icon: '📎', label: '클립' },
      { icon: '🔍', label: '검색' },
      { icon: '💡', label: '아이디어' },
      { icon: '🔧', label: '도구' },
      { icon: '🎓', label: '졸업' },
      { icon: '🏫', label: '학교' },
      { icon: '🔬', label: '현미경' },
      { icon: '🧪', label: '실험' },
      { icon: '🧮', label: '주판' },
    ],
  },
  {
    symbol: '🏠',
    label: '생활·쇼핑',
    icons: [
      { icon: '🏠', label: '집' },
      { icon: '🛒', label: '장보기' },
      { icon: '💳', label: '카드' },
      { icon: '💰', label: '돈' },
      { icon: '🎁', label: '선물' },
      { icon: '👕', label: '옷' },
      { icon: '👗', label: '드레스' },
      { icon: '👟', label: '신발' },
      { icon: '👜', label: '가방' },
      { icon: '💄', label: '화장품' },
      { icon: '💍', label: '반지' },
      { icon: '🔑', label: '열쇠' },
      { icon: '🚗', label: '자동차' },
      { icon: '🚌', label: '버스' },
      { icon: '🚲', label: '자전거' },
      { icon: '🧸', label: '장난감' },
      { icon: '👶', label: '아기' },
      { icon: '💊', label: '약' },
      { icon: '🏥', label: '병원' },
      { icon: '🧹', label: '청소' },
      { icon: '🔨', label: '망치' },
    ],
  },
  {
    symbol: '🍔',
    label: '음식',
    icons: [
      { icon: '🍔', label: '햄버거' },
      { icon: '🍕', label: '피자' },
      { icon: '🍜', label: '라면' },
      { icon: '🍣', label: '초밥' },
      { icon: '🍱', label: '도시락' },
      { icon: '🍚', label: '밥' },
      { icon: '🍳', label: '요리' },
      { icon: '🥗', label: '샐러드' },
      { icon: '🍞', label: '빵' },
      { icon: '🥐', label: '크루아상' },
      { icon: '🍰', label: '케이크' },
      { icon: '🧁', label: '컵케이크' },
      { icon: '🍩', label: '도넛' },
      { icon: '🍦', label: '아이스크림' },
      { icon: '🍎', label: '사과' },
      { icon: '🍓', label: '딸기' },
      { icon: '🥑', label: '아보카도' },
      { icon: '☕', label: '커피' },
      { icon: '🍵', label: '차' },
      { icon: '🍺', label: '맥주' },
      { icon: '🍷', label: '와인' },
    ],
  },
  {
    symbol: '🌱',
    label: '자연·동물',
    icons: [
      { icon: '🐶', label: '강아지' },
      { icon: '🐱', label: '고양이' },
      { icon: '🐰', label: '토끼' },
      { icon: '🐻', label: '곰' },
      { icon: '🐼', label: '판다' },
      { icon: '🦊', label: '여우' },
      { icon: '🐸', label: '개구리' },
      { icon: '🐧', label: '펭귄' },
      { icon: '🐦', label: '새' },
      { icon: '🐟', label: '물고기' },
      { icon: '🦋', label: '나비' },
      { icon: '🦄', label: '유니콘' },
      { icon: '🌱', label: '새싹' },
      { icon: '🌳', label: '나무' },
      { icon: '🌸', label: '벚꽃' },
      { icon: '🌻', label: '해바라기' },
      { icon: '🍀', label: '네잎클로버' },
      { icon: '🌙', label: '달' },
      { icon: '⛅', label: '구름' },
      { icon: '🌈', label: '무지개' },
      { icon: '🌊', label: '파도' },
    ],
  },
  {
    symbol: '🌍',
    label: '여행·장소',
    icons: [
      { icon: '🌍', label: '지구' },
      { icon: '🗾', label: '지도' },
      { icon: '🗼', label: '탑' },
      { icon: '🗽', label: '자유의 여신상' },
      { icon: '🏰', label: '성' },
      { icon: '🏯', label: '일본 성' },
      { icon: '⛺', label: '캠핑' },
      { icon: '🗻', label: '산' },
      { icon: '🌋', label: '화산' },
      { icon: '🎡', label: '관람차' },
      { icon: '🎢', label: '롤러코스터' },
      { icon: '🛫', label: '비행기' },
      { icon: '🚀', label: '로켓' },
      { icon: '🚄', label: '기차' },
      { icon: '🚉', label: '역' },
      { icon: '🚢', label: '배' },
      { icon: '⛵', label: '요트' },
      { icon: '🧳', label: '여행 가방' },
      { icon: '🏨', label: '호텔' },
      { icon: '🌃', label: '밤' },
      { icon: '🌅', label: '해돋이' },
    ],
  },
  {
    symbol: '⭐',
    label: '기호',
    icons: [
      { icon: '⭐', label: '별' },
      { icon: '🌟', label: '빛나는 별' },
      { icon: '✨', label: '반짝임' },
      { icon: '🔥', label: '불' },
      { icon: '⚡', label: '번개' },
      { icon: '💖', label: '하트' },
      { icon: '💜', label: '보라 하트' },
      { icon: '💙', label: '파랑 하트' },
      { icon: '💚', label: '초록 하트' },
      { icon: '💛', label: '노랑 하트' },
      { icon: '🧡', label: '주황 하트' },
      { icon: '🖤', label: '검정 하트' },
      { icon: '💯', label: '100점' },
      { icon: '✅', label: '확인' },
      { icon: '❌', label: '엑스' },
      { icon: '❓', label: '물음표' },
      { icon: '❗', label: '느낌표' },
      { icon: '🔴', label: '빨간 원' },
      { icon: '🔵', label: '파란 원' },
      { icon: '💎', label: '보석' },
      { icon: '🔔', label: '알림' },
    ],
  },
];

/** Every choice of the picker, in order. */
export const ICON_CHOICES = ICON_CATEGORIES.flatMap((category) => category.icons);


const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** A pictograph, a flag letter or a keycap mark... */
const EMOJI_PART = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;
/** ...drawn as emoji: by default or through the emoji variation selector (© and ❤ alone are text). */
const EMOJI_LOOK = /\p{Emoji_Presentation}|️/u;

/** The text variation selector asks for the character drawn as text (🎵︎), so it is not an icon. */
const TEXT_LOOK = '︎';

function isEmoji(grapheme: string): boolean {
  return EMOJI_PART.test(grapheme) && EMOJI_LOOK.test(grapheme) && !grapheme.includes(TEXT_LOOK);
}

/**
 * Splits a folder's Chrome name into its icon (the emoji it starts with, after any blanks) and the
 * name after it (without the spaces between them). Names that start otherwise have no icon.
 */
export function splitFolderIcon(title: string): { icon: string | undefined; name: string } {
  const trimmed = trimBlank(title);
  const first = graphemes.segment(trimmed)[Symbol.iterator]().next().value?.segment;
  if (first === undefined || !isEmoji(first)) return { icon: undefined, name: title };
  return { icon: first, name: trimmed.slice(first.length).replace(/^\s+/, '') };
}

/**
 * The Chrome name for `name` with `icon` in front, one space between ("🎵 음악", or "🎵" alone for a
 * name of only whitespace or invisible characters), or `name` as it is without an icon.
 */
export function joinFolderIcon(icon: string | undefined, name: string): string {
  if (icon === undefined) return name;
  const rest = name.replace(/^\s+/, '');
  return trimBlank(rest) === '' ? icon : `${icon} ${rest}`;
}

/**
 * The emoji typed in the picker's own field: `text` without surrounding blanks must be exactly one
 * emoji that would count as an icon. Anything else (text, several emoji, nothing) gives undefined.
 */
export function typedIcon(text: string): string | undefined {
  const trimmed = trimBlank(text);
  const [first, ...rest] = graphemes.segment(trimmed);
  if (first === undefined || rest.length > 0 || !isEmoji(first.segment)) return undefined;
  return first.segment;
}

/** The folder's name with its icon set to `icon` (undefined: removed). */
export function withFolderIcon(title: string, icon: string | undefined): string {
  return joinFolderIcon(icon, splitFolderIcon(title).name);
}

/** The name shown for a folder, without its icon: "이름 없는 폴더" when it is blank. */
export function folderName(title: string): string {
  return trimBlank(splitFolderIcon(title).name) || '이름 없는 폴더';
}

/** The folder as the path and messages show it: "🎵 음악", or the name alone without an icon. */
export function folderLabel(title: string): string {
  const { icon } = splitFolderIcon(title);
  return icon === undefined ? folderName(title) : `${icon} ${folderName(title)}`;
}
