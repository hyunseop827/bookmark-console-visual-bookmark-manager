# 038 ISSUES

## ISSUE-001 (차단) 문자열이 아닌 저장값이 처음 키를 받음

- 상태: 수정됨
- 관련 R: R5
- 위치: `src/gallery/shortcuts.ts:75`(`parseShortcuts`), `tests/unit/shortcuts.test.ts`의 `drops reserved, repeated and non-string keys`
- 기대·실제: 기대 — R5대로 문자열이 아닌 값은 그 동작만 키 없음(`''`). 실제 — 처음 키를 받음(`newFolder: 5` → `N`), 시험도 그 동작을 기대함.
- 근거: `{newFolder:5}` → `'N'`, `{search:null|true|{}}` → `'/'`, 브라우저 E4에서 창에 `N`.

## ISSUE-002 (권고) 개인정보처리방침 화면 설정에 단축키가 없음

- 상태: 수정됨
- 관련 R: 없음
- 위치: `docs/PRIVACY.md:15`(한), `:47`(영)
- 기대·실제: 기대 — 새 localStorage 항목 `gallery.shortcuts`가 "화면 설정" 목록에 있음. 실제 — 정렬·검색 범위·보기·테마·배경까지만.
- 근거: 규칙 문서(개인정보처리방침)의 저장 항목 목록.

## ISSUE-003 (권고) Space가 이름으로 보이지 않음

- 상태: 수정됨
- 관련 R: R2, R3
- 위치: `src/gallery/shortcuts.ts`의 `showKey`
- 기대·실제: 기대 — 주석대로 `Space`. 실제 — Ctrl+Space가 창과 거절 문구에 `Ctrl+ `로 보임.
- 근거: 경계 값 E3.

## ISSUE-004 (권고) 수식키와 금지 키의 조합을 받아들임

- 상태: 수정됨
- 관련 R: R3
- 위치: `src/gallery/shortcuts.ts`의 `isReserved`
- 기대·실제: Ctrl·Alt·Cmd와 금지 키의 조합(Ctrl+Enter, Alt+ArrowLeft 등)을 받아들여, 카드 링크의 Ctrl·Cmd+Enter(새 탭)나 Alt+←(뒤로) 같은 브라우저 동작을 `preventDefault`로 가로챌 수 있음.
- 근거: `assignKey` Ctrl+Enter·Alt+ArrowLeft 받아들임.

## ISSUE-005 (권고) 한글 자판·mac Option에서 처음 키가 듣지 않음

- 상태: 수정됨
- 관련 R: R1
- 위치: `src/gallery/shortcuts.ts`의 `keyName`
- 기대·실제: 한글 입력 상태로 T·V·N을 누르면 `ㅅ`·`ㅍ`·`ㅜ`로 받아 처음 키가 동작하지 않음. mac Alt 조합도 `Alt+˚`처럼 특수문자 이름이 됨. `event.code`를 함께 쓰는 방안 검토.
- 근거: 설계(한글 글자 그대로 받음)와 경계 값 `Alt+˚`.
