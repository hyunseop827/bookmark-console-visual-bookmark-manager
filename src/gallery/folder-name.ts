// How a folder's name shows: Chrome's name as it is (an emoji at its start included), or
// "이름 없는 폴더" for a folder whose name is blank or only invisible characters.
import { trimBlank } from './bookmarks';
import { t } from './i18n';

/** The name shown for a folder. */
export function folderName(title: string): string {
  return trimBlank(title) || t('folder.unnamed');
}
