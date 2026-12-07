# 053 ISSUES

## ISSUE-001 (차단) R1 문구가 실제와 다름 — 언어 이름이 사전 밖에 있음
- 상태: 확인됨
- 관련 R: R1
- 위치: `src/gallery/i18n.ts:19-20`, DESIGN.md R1과 "R별 검증 방법" R1
- 기대·실제: R1대로 보이는 글이 모두 `messages.ts`에서 나오고 검증 grep이 사전 밖에서 0건이어야 하나, 언어 메뉴의 `한국어`·`English`가 i18n.ts에 글자로 있어 grep이 1건을 찾음.
- 근거: `git grep -nP "(['\"\`])[^'\"\`]*\p{Hangul}" 1f03b21 -- 'src/**/*.ts' ':!src/gallery/messages.ts'` → `src/gallery/i18n.ts:19`. 의도한 설계(언어 이름은 그 언어로 고정, R4)이지만 R1을 그대로 읽으면 거짓.

## ISSUE-002 (차단) DESIGN.md에 없는 저장소 기본값·오류 처리 동작
- 상태: 확인됨
- 관련 R: R2, R3
- 위치: `src/gallery/i18n.ts:34`(잘못된 값 → auto), `:43-46`(저장 실패 무시), `src/gallery/palette.ts:209-210`(저장 뒤 바로 reload)
- 기대·실제: 요청에 없는 기본값·오류 처리는 설계와 이유에 있어야 하나, 저장 값이 auto·ko·en이 아니거나('EN'·'fr'·'' 등) 읽기가 실패하면 자동, 쓰기가 실패하면 고른 값이 사라지고 같은 언어로 다시 열림. DESIGN에 없음. i18n.ts:45 주석 "the choice lasts until the page closes"는 바로 reload하므로 실제와 다름.
- 근거: 경계 값(readLanguageChoice 'EN'/'fr'/''/' en'/throws → auto), palette.ts:209-210 코드.

## ISSUE-003 (권고) 영어 count.found가 total=1일 때 복수형
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/messages.ts:44`
- 기대·실제: 자연스러운 영어여야 하나 "1 of 1 bookmarks"(화면 낭독기 알림).
- 근거: enOne은 `{n}`만 보고 고름.

## ISSUE-004 (권고) docs/STORE.md가 이번 변경과 맞지 않음
- 상태: 확인됨
- 관련 R: R5
- 위치: `docs/STORE.md:3`, `:17`
- 기대·실제: 이름 바꿀 곳과 스토어 기본 언어가 실제와 맞아야 하나, 3줄은 "`src/manifest.json`의 `name`"(이제 `_locales/*/messages.json`의 appName), 17줄 "언어: 한국어"인데 `default_locale`은 en.
- 근거: 문서와 매니페스트 비교.

## ISSUE-005 (권고) Windows·Linux에서 언어 메뉴 방향키 동작
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/palette.ts:207-211`, DESIGN의 select 선택 이유
- 기대·실제: Windows·Linux 크롬은 닫힌 `<select>`에서 방향키가 바로 `change`를 일으킬 수 있어, 방향키 한 번마다 다시 열려 라디오를 피한 이유가 그대로 남을 수 있음(macOS는 다시 열리지 않음 확인, Windows는 확인 못 함).
- 근거: 플랫폼별 select 동작, palette.ts 코드.

## ISSUE-006 (권고) sessionStorage 실패 처리가 DESIGN에 따로 없음
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/palette.ts`(언어 `change` 처리와 다시 열기 확인의 try/catch 두 곳)
- 기대·실제: ISSUE-005 수정으로 생긴 `sessionStorage` 실패 처리(쓰기·읽기 실패 → 언어는 바뀌고 다시 열린 페이지에서 설정이 닫혀 있음)가 DESIGN에 따로 적혀 있지 않음. DESIGN 두 문장을 이어 읽으면 나오는 동작.
- 근거: 코드로 판단(확장 페이지에서 sessionStorage 실패는 드묾, 실제 실패 상황은 만들지 않음).
