# 038 ISSUES

## ISSUE-001 (차단) 문자열이 아닌 저장값이 처음 키를 받음

- 상태: 확인됨
- 관련 R: R5
- 위치: `src/gallery/shortcuts.ts:75`(`parseShortcuts`), `tests/unit/shortcuts.test.ts`의 `drops reserved, repeated and non-string keys`
- 기대·실제: 기대 — R5대로 문자열이 아닌 값은 그 동작만 키 없음(`''`). 실제 — 처음 키를 받음(`newFolder: 5` → `N`), 시험도 그 동작을 기대함.
- 근거: `{newFolder:5}` → `'N'`, `{search:null|true|{}}` → `'/'`, 브라우저 E4에서 창에 `N`.

## ISSUE-002 (권고) 개인정보처리방침 화면 설정에 단축키가 없음

- 상태: 확인됨
- 관련 R: 없음
- 위치: `docs/PRIVACY.md:15`(한), `:47`(영)
- 기대·실제: 기대 — 새 localStorage 항목 `gallery.shortcuts`가 "화면 설정" 목록에 있음. 실제 — 정렬·검색 범위·보기·테마·배경까지만.
- 근거: 규칙 문서(개인정보처리방침)의 저장 항목 목록.

## ISSUE-003 (권고) Space가 이름으로 보이지 않음

- 상태: 확인됨
- 관련 R: R2, R3
- 위치: `src/gallery/shortcuts.ts`의 `showKey`
- 기대·실제: 기대 — 주석대로 `Space`. 실제 — Ctrl+Space가 창과 거절 문구에 `Ctrl+ `로 보임.
- 근거: 경계 값 E3.

## ISSUE-004 (권고) 수식키와 금지 키의 조합을 받아들임

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/shortcuts.ts`의 `isReserved`
- 기대·실제: Ctrl·Alt·Cmd와 금지 키의 조합(Ctrl+Enter, Alt+ArrowLeft 등)을 받아들여, 카드 링크의 Ctrl·Cmd+Enter(새 탭)나 Alt+←(뒤로) 같은 브라우저 동작을 `preventDefault`로 가로챌 수 있음.
- 근거: `assignKey` Ctrl+Enter·Alt+ArrowLeft 받아들임.

## ISSUE-005 (권고) 한글 자판·mac Option에서 처음 키가 듣지 않음

- 상태: 확인됨
- 관련 R: R1
- 위치: `src/gallery/shortcuts.ts`의 `keyName`
- 기대·실제: 한글 입력 상태로 T·V·N을 누르면 `ㅅ`·`ㅍ`·`ㅜ`로 받아 처음 키가 동작하지 않음. mac Alt 조합도 `Alt+˚`처럼 특수문자 이름이 됨. `event.code`를 함께 쓰는 방안 검토.
- 근거: 설계(한글 글자 그대로 받음)와 경계 값 `Alt+˚`.

## ISSUE-006 (차단) mac Option dead key 조합을 받지 않음

- 상태: 수정됨
- 관련 R: R1, R3
- 위치: `src/gallery/shortcuts.ts`의 `keyName`(첫 줄의 `event.key === 'Dead'` 검사가 `event.code` 매핑보다 앞)
- 기대·실제: 기대 — R1 "mac Option 조합이어도 그 자리의 글자 키로 받는다"대로 `{key:'Dead', code:'KeyN', altKey:true}`는 `Alt+N`. 실제 — undefined라 바꾸기 창에서 Option+E/I/N/U/`를 누르면 아무 말 없이 계속 기다림(`shortcuts-window.ts:130`).
- 근거: 경계 값 E10.

## ISSUE-007 (권고) 로마자 자판의 글자 자리 기호가 그 자리의 로마자로 바뀜

- 상태: 수정됨
- 관련 R: R1
- 위치: `src/gallery/shortcuts.ts`의 `keyName`, `typed` 계산(`!/^[a-z]$/i.test(event.key)`)
- 기대·실제: AZERTY의 `?`(Shift+KeyM)가 `M`이 되어 처음 키 `?`로 창이 열리지 않고, Dvorak의 `;` `'` `,` `.`가 Z/Q/W/E가 됨.
- 근거: E13·E16. DESIGN 설계와 이유의 "`?`는 그 글자 자체", "로마자 자판은 친 글자대로"와 "로마자가 아닌 글자를 치면 로마자로"가 부딪힘.

## ISSUE-008 (권고) 정규형이 아닌 저장 문자열이 그대로 남음

- 상태: 수정됨
- 관련 R: R5
- 위치: `src/gallery/shortcuts.ts:97-98`, `parseShortcuts`
- 기대·실제: 767a97f 표기의 스페이스 `' '`가 키로 남아 창에 빈칸으로 보이고, `'t'`·`'ctrl+enter'` 같은 소문자 값도 남음(동작은 안 함).
- 근거: E2. 손으로 고친 저장값에서만 생김.
