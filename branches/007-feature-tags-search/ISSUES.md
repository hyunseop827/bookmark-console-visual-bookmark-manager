# 007 ISSUES

## ISSUE-001 (차단) 공백이 든 태그 칩이 눌린 상태가 되지 않고 다시 눌러도 검색이 지워지지 않음

- 상태: 확인됨
- 관련 R: R6 (R2·R5와도 관련)
- 위치: `src/gallery/gallery.ts`의 `renderTagBar`·`applyFilter`(눌림 판정 `terms.length === 1 && parseQuery(tag).join(' ') === terms[0]`), `filterByChip`
- 기대·실제: 설계가 태그 안의 공백을 허용하므로(`lo fi`) 그 칩을 누르면 `aria-pressed="true"`, 다시 누르면 검색이 지워져야 한다. 검색어가 낱말 2개로 나뉘어 `terms.length`가 2가 되어 칩이 눌린 상태가 되지 않고, 다시 눌러도 같은 태그가 다시 들어간다.
- 근거: 임시 e2e(카드 A=`lo fi`, B=`lo, fi`, C=`힙합`)에서 `#lo fi` 칩 → 검색란 `lo fi`, pressed=false, 다시 눌러도 `lo fi` 그대로.

## ISSUE-002 (차단) 북마크가 0개일 때의 검색 결과 문구가 설계에 없음

- 상태: 확인됨
- 관련 R: R5 (요청에 없는 동작이 DESIGN.md 설계와 이유에 없음)
- 위치: `src/gallery/gallery.ts`의 `applyFilter`(`const empty = terms.length > 0 && shown === 0 && items.length > 0`)
- 기대·실제: R5 "맞는 카드가 없으면 `‘<검색어>’ 태그가 붙은 북마크가 없습니다.`". 북마크가 0개일 때 검색하면 이 문구 대신 `북마크가 없습니다.`와 `북마크 0개 중 0개`가 보인다.
- 근거: 코드로 확인(실행 안 함).

## ISSUE-003 (권고) 공백이 든 태그 칩이 낱말을 따로 단 카드도 보임

- 상태: 철회
- 관련 R: R6
- 위치: `src/gallery/tags.ts`의 `parseQuery`/`matchesTags`
- 기대·실제: 칩 `#lo fi`를 누르면 `lo`·`fi` 태그를 따로 단 카드 B도 결과에 나온다. R5 규칙대로라 결함은 아니지만 칩 하나로 그 태그를 모아 보는 기대와 다를 수 있다.
- 근거: 임시 e2e `북마크 3개 중 2개`(A, B).
