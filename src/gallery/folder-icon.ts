// A folder's icon is an emoji at the start of its Chrome name ("🎵 음악"), so it syncs with the
// bookmarks and shows the same on every PC and in Chrome's own bookmark bar. Any emoji there counts
// as the icon; the picker offers only emoji that every OS draws as color emoji.
import { trimBlank } from './bookmarks';

/** Icon of a folder without one. */
export const DEFAULT_FOLDER_ICON = '📁';

/**
 * The picker's choices: single code points from Unicode 6.0 or earlier that are drawn as emoji
 * without a variation selector, so Windows, macOS, ChromeOS and Linux all show them (no flags,
 * skin tones or joined sequences, which some systems draw as letters or several emoji).
 */
export const ICON_CHOICES: readonly { icon: string; label: string }[] = [
  { icon: '🎵', label: '음악' },
  { icon: '🎧', label: '헤드폰' },
  { icon: '🎬', label: '영화' },
  { icon: '📺', label: 'TV' },
  { icon: '🎮', label: '게임' },
  { icon: '📚', label: '책' },
  { icon: '📰', label: '뉴스' },
  { icon: '📝', label: '메모' },
  { icon: '💼', label: '일' },
  { icon: '💻', label: '컴퓨터' },
  { icon: '🔧', label: '도구' },
  { icon: '💡', label: '아이디어' },
  { icon: '💳', label: '쇼핑' },
  { icon: '💰', label: '돈' },
  { icon: '🍳', label: '요리' },
  { icon: '🍔', label: '음식' },
  { icon: '🏠', label: '집' },
  { icon: '🌍', label: '여행' },
  { icon: '📷', label: '사진' },
  { icon: '🎨', label: '미술' },
  { icon: '🎓', label: '공부' },
  { icon: '⚽', label: '운동' },
  { icon: '🐶', label: '동물' },
  { icon: '🌱', label: '식물' },
  { icon: '⭐', label: '별' },
  { icon: '💜', label: '좋아함' },
  { icon: '🔥', label: '인기' },
];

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
