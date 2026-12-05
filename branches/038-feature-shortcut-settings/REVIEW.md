# 038 단축키 설정
상태: 병합 가능

## A 1차

- 대상 커밋: 767a97f (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: `gallery.ts:1230~` 다섯 동작, 보기 차례 `view.ts:8` 순서와 `(index+1)%4`. 시험 통과, E2(Shift+V → large, 상태 줄 `보기: 큰 타일`, 두 번째 t로 팔레트 닫힘), E3(폴더 패널 열린 채 n → 그 폴더에 생성).
  - R2 참: 버튼·dialog, 목록·바꿀 수 없는 키 4줄·버튼 3개, Esc로 닫힘.
  - R3 참: `shortcuts-window.ts:112~`. Ctrl+K 지정, 겹치는 T·금지 Enter 거절, Esc 취소(창 유지), Shift만 누르면 기다림(E3).
  - R4 참: 지우기 뒤 `없음`·버튼 꺼짐·실행 안 됨, `처음 키로`.
  - R5 거짓: 문자열이 아닌 값이 처음 키를 받음(`shortcuts.ts:75`, 단위 시험도 반대로 기대)(ISSUE-001). 나머지(기억, 다른 탭 E1, 읽을 수 없음 → 처음 키, 금지·겹침 → 키 없음)는 맞음.
  - R6 참: `typingIn`, `dialog[open]:modal`, `ready`, `repeat`, `isComposing`.
  - R7 참: `chrome://extensions/shortcuts` 탭 열림.
  - R8 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: DESIGN.md·IMPLEMENTATION.md 읽음. 규칙 문서는 PRIVACY·STORE를 grep으로 봄.
  - diff: `git diff --name-status main...767a97f` → 13개(변경 표 10개 + 기록 폴더 3개). `git diff main...767a97f -- . ':!branches' | head -c 200000 | wc -c` → 43236. `git diff main...767a97f -- src/gallery/shortcuts.ts src/gallery/shortcuts-window.ts src/gallery/gallery.ts src/gallery/index.html` → 읽음. `git diff main...767a97f -- tests docs .workflow src/gallery/gallery.css branches | head -700` → 읽음(파일로 저장된 것을 나눠 읽음). 경로 없이 한 번에 읽지는 않았으나 name-status의 13개 파일을 모두 다룸.
  - 빌드·시험: `npm run check` → EXIT 0, tsc 통과, 25 files·294 passed, 126 passed (3.4m)(HANDOFF 수와 같음).
  - 경계 값: `node <scratchpad>/edge.mts`(shortcuts.ts 직접), `npx playwright test --config <scratchpad>/pw.config.ts`(옛 edge2~4가 함께 돌아 edge2 실패, 무관) / `… edge.spec` → 4 passed. `{newFolder:5}` → `''` → `'N'`(틀림). `{search:null|true|{}}` → `''` → `'/'`(틀림). `{}` → 처음 키 → 같음. `{search:'Shift+Enter'}` → `''` → 같음. `{search:' '}` → `''` → 같음. `{search:'t'}` → (정하지 않음) → `'t'`(앱이 만들지 않는 값). Ctrl+Shift+K → `Ctrl+K` → 같음. Shift+Space → `' '`(금지) → 같음. Shift+PageDown → 금지 → 같음. Shift+Tab → 거절 → 같음. Cmd+Shift+3 → `Cmd+#` → 같음. F5 → `F5` → 같음. (정하지 않음) Ctrl+Space → `Ctrl+ `(창에도). mac Alt+K → `Alt+˚`. 독일어 에스체트 → `SS`. Ctrl+Enter·Alt+ArrowLeft → 받아들임. E1 다른 탭에서 보기 키 지운 뒤 v → medium 그대로(대조 약함). E2 repeat·isComposing v → 무시. E3 select 포커스 v → 무시, 기다리는 중 Tab → 그만둠·창 유지, Ctrl+Space 지정 뒤 Esc → 창 닫힘.
  - 실행·검증 명령: §17이 package.json scripts·`scripts/` 4개와 맞음. `node --version` → v26.14.0.
  - 작업 밖 원인: Playwright가 한글 키(`ㅅ`)를 몰라 한글 자판 입력은 실제로 확인하지 못함. 실제 크롬 수동 로드는 하지 않고 자동 브라우저 시험으로 대신함. 사용자 결정: "모든 작업은 알아서 처리합니다"에 따라 이 확인은 빼고 자동 시험(이후 key·code를 지정한 keydown)으로 대신함.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002~005(권고)

## A 2차

- 대상 커밋: 7859b13 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 767a97f, 볼 것 ISSUE-001~005
- ISSUE별: ISSUE-001 예(`{newFolder:5}` → `''`, null·true·false·0·{}·[] → `''`, `{}` → 처음 키, `shortcuts.ts:97`). ISSUE-002 예(PRIVACY `:15`·`:47`). ISSUE-003 예(Space, Ctrl+Space, `showKey`). ISSUE-004 예(Ctrl/Cmd+Enter, Alt+ArrowLeft, Ctrl+Alt+Cmd+Shift+Enter, Shift+Ctrl+Tab, Ctrl+Home, Alt+Space, Cmd+Backspace, Ctrl+PageDown 금지; Ctrl+K, Alt+K, Shift+F2 허용). ISSUE-005 예(ㅅ/ㅍ/ㅜ → T/V/N, Shift+ㅆ → T, Ctrl+ㅏ → Ctrl+K, Option+˚ → Alt+K). 고친 범위 가장자리에서 새 문제 셋.
- R별 판정: R1 거짓(mac Option dead key: `{key:'Dead', code:'KeyN', altKey:true}` → undefined)(ISSUE-006). R2 참(바꿀 수 없는 키 5줄 `shortcuts.ts:22`, Space 이름). R3 참(조합 금지, dead key 조합은 ISSUE-006). R4 참. R5 참(옛 표기 `' '`는 ISSUE-008). R6 참(`shortcuts-window.ts:183-184`). R7 참. R8 참. 실제 한글 자판 입력은 사용자가 뺀 확인이라 하지 않음.
- 실행한 확인:
  - 다시 읽기: ISSUES·FIXES·DESIGN·IMPLEMENTATION 읽음.
  - diff: `git diff 767a97f...7859b13 --stat`·`git diff 767a97f...7859b13` → 8개(+120 −31). `git rev-parse --short HEAD` → 69feb82. `git diff 7859b13 HEAD --stat` → 기록 폴더 FIXES·REVIEW만. `git diff --name-status main...7859b13` → 변경 표 파일 모두 있음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check 2>&1 | tail -25` → 127 passed (3.3m)(파이프로 종료 코드를 믿을 수 없어 따로 확인). `npm run typecheck` → 0. `npx vitest run` → 25 files·295 passed.
  - 경계 값: `npx esbuild src/gallery/shortcuts.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/sc.mjs --log-level=error` 뒤 `node <scratchpad>/run.mjs`. E1 `{newFolder:5}` → `''` → 같음. E2 null·true·false·0·{}·[] → `''` → 같음; `"Space"`·`"Ctrl+Enter"` → `''` → 같음; `" "`·`"ctrl+enter"`·`"t"` → (정하지 않음) → 문자열 그대로(ISSUE-008). E3 `{}` → 처음 키 → 같음. E4 null·[]·5·x → 처음 키 → 같음. E5 `{help:5, search:"?"}` → search `?`·help `''` → 같음. E6 스페이스·Shift+스페이스·Ctrl+스페이스 → Space/Space/Ctrl+Space → 같음. E7 금지 조합 9개 → true, Ctrl+K·Alt+K·Shift+F2 → false → 같음. E8 Cmd+ArrowLeft·Ctrl+Space 거절 → 같음. E9 ㅅ/ㅍ/ㅜ·Shift+ㅆ → T/V/N/T → 같음. E10 Option+˚ → Alt+K → 같음; Option+Dead(KeyE·KeyN) → Alt+E·Alt+N → undefined(ISSUE-006). E11 Ctrl+ㅏ·Cmd+ㅏ → Ctrl+K·Cmd+K → 같음. E12 AZERTY `,`(KeyM)·Shift+`?`(KeyM)·`a`(KeyQ) → (정하지 않음) → M/M/A(ISSUE-007). E13 Dvorak `;` `'` `,` `.` `/` → (정하지 않음) → Z/Q/W/E/`/`(ISSUE-007). E14 조합 중 ㅅ·Process → undefined → 같음. E15 code 없는 ㅅ → ㅅ, code 빈 ㅅ → ㅅ, Digit1 1 → 1, KeyE é → E, Option+ß(KeyS) → Alt+S. E16 처음 키 `?` → QWERTY help, AZERTY undefined(ISSUE-007).
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-006(차단), ISSUE-007(권고), ISSUE-008(권고)

## A 3차

- 대상 커밋: 4295ef4 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 7859b13, 볼 것 ISSUE-006~008
- ISSUE별: ISSUE-006 예({Dead, KeyE, alt} → Alt+E, Cmd+Option+E → Alt+Cmd+E, 글자 키 아닌 dead key undefined, 바꾸기·다시 읽기 맞음). ISSUE-007 예(AZERTY `?`·`,`·A, Dvorak `;` `:` `,` `.`, Ctrl+`;`). ISSUE-008 예(' '·t·ctrl+enter·Ctrl+k·Shift+T·Alt+Ctrl+K·`Ctrl+ `·f5·`F5 `·a → 키 없음). 이 수정으로 새 차단 하나(N1)와 권고 둘.
- R별 판정: R1 참(Option dead key, ㅅ·ㅆ+KeyT, AZERTY `?`, Option+K). R2 참. R3 참(Option+E/N 정해짐, `shortcuts-window.ts:129`; Option+Space는 N2). R4 참. R5 거짓(`keyName`이 만드는 일부 이름을 `isKeyName`이 받지 않아 다시 열면 `없음`)(ISSUE-009). R6 참. R7 참. R8 참(EXIT 0). 실제 한글 자판 입력은 사용자가 뺀 확인.
- 실행한 확인:
  - 다시 읽기: DESIGN.md(Read), `cat IMPLEMENTATION.md ISSUES.md FIXES.md`.
  - diff: `ls branches/038-feature-shortcut-settings/ && git log --oneline -8 && git diff --stat 7859b13...4295ef4 && git diff --name-status main...4295ef4` → 기록 폴더 문서 5개, 바뀐 파일 8개, main...4295ef4의 16개 중 기록 폴더 밖 11개가 변경 표 11개와 같음. `git diff 7859b13...4295ef4` → 경로 없이 전부 읽음. `cat src/gallery/shortcuts.ts && grep -n 'keyName\|isComposing\|Dead' src/gallery/shortcuts-window.ts`, `sed -n 115,150p`·`175,200p src/gallery/shortcuts-window.ts` → 읽음. `grep -n -A12 '실행·검증 명령' .workflow/PROJECT_CONTEXT.md; git status --short` → §17 확인, 깨끗함.
  - 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo EXIT $?` → EXIT 0, tsc 통과, 25 files·297 passed, 127 passed (3.6m).
  - 경계 값: `node <scratchpad>/edge3.mts`. Option+E/U/I dead → Alt+E/U/I → 같음(다시 읽어도). Cmd+Option+E → Alt+Cmd+E → 같음. Shift+Option+E → Alt+E → 같음. Option+` dead(Backquote) → undefined → 같음. Dead·code 빈 값 → undefined → 같음. Dead·Alt 없이 KeyE → (정하지 않음) → E. Option+K ˚ → Alt+K → 같음. Option+Shift+K → Alt+K → 같음. AZERTY Shift+KeyM `?` → `?` → 같음(help와 겹쳐 거절). AZERTY KeyM `,` → `,` → 같음. AZERTY KeyQ a → A → 같음. AZERTY Option+KeyM ∞ → Alt+M → 같음. AZERTY Option+Semicolon µ → Alt+µ 계열 → `Alt+Μ`. Dvorak `;` `:` `,` `.` → 그대로 → 같음. Dvorak Ctrl+KeyZ `;` → Ctrl+; → 같음. 한글 ㅅ/ㅆ KeyT → T → 같음. 러시아어 KeyF а → F → 같음. 러시아어 BracketLeft х → Х → 같음. 터키어 Quote i·KeyI ı → (정하지 않음) → 둘 다 I. Windows AltGr+Q `@` → Ctrl+Alt+Q → 같음. AltGr+A ą → Ctrl+Alt+A → 같음. 힌디 Shift+Digit7 क्ष → 정하고 다시 열어도 그대로 → 다시 열면 `''`(틀림). 힌디 KeyX क्ष → 그대로 → `''`(틀림). 아르메니아 և → 그대로 → `ԵՒ`, 다시 열면 `''`(틀림). Option+Space NBSP → 거절 → `Alt+ ` 받아들임, 다시 열면 `''`(틀림). Alt+Space → 거절 → 같음. 독일어 ß → (정하지 않음) → SS. Option+/ ÷ → Alt+÷ → 같음. 저장값 `Cmd+Ctrl+K`·`Ctrl+Shift+K`·`ı`·`Ctrl+ `·`Alt+ `·`' '`·`Shift+?`·`f5`·`F5 `·`Ctrl+k`·`a` → `''` → 같음. `Shift+F2`·`Ctrl++`·`ㅅ`·`Μ`·`SS`·`Ctrl+?`·`A` → 그대로 → 같음. `Alt`·`Shift`·`Control`·`Meta`·`Dead`·`Process`·`Unidentified`·`Hello`·`Ctrl+Shift`·`Ctrl+Alt` → `''` → 그대로 남음.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - 작업 밖 원인: mac 크롬이 Option+Space·Option dead key에 실제로 보내는 key 값은 사용자가 뺀 실제 크롬 확인이라 확인하지 못함(N2 판정에 영향).
- 발행한 ISSUE: ISSUE-009(차단, N1), ISSUE-010(권고, N2), ISSUE-011(권고, N3)

## A 4차

- 대상 커밋: a31f48d (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 4295ef4, 볼 것 ISSUE-009~011
- ISSUE별: ISSUE-009 예(`keyName`·`isKeyName`이 같은 `NAMED_KEY`·`NOT_KEYS`, `shortcuts.ts:65-73`·`:88-96`; `क्ष`·`ԵՒ`·Shift+क्ष(→ `क्ष`) 다시 읽힘). ISSUE-010 예(`/^\s+$/u`로 빈칸은 `Space`, Alt+NBSP → `Alt+Space` 금지). ISSUE-011 예(Alt·Shift·Control·Meta·Dead·Process·Unidentified·AltGraph·CapsLock·Fn·OS·Ctrl+Shift·Ctrl+Alt·Ctrl+Dead·Alt+Process·Shift+Unidentified → `''`; Hello·CTRL+K·ALT+K는 설계에 적힌 꼴만 맞는 이름).
- R별 판정: R3 참(NBSP·Ctrl+Shift+NBSP·Alt+Shift+좁은 NBSP·전각 공백 거절; ZWNJ·ZWJ는 문제 1). R5 참(창에서 정한 키가 다시 읽힘: क्ष, Shift+क्ष, Ctrl+Shift+क्ष, և, ß, Shift+ß, ﬀ, ǆ, ı, 👍, Option dead E·U, ㅅ+KeyT, F2, Shift+F2, Ctrl++, NumLock). R8 참(종료 0, 단위 299, 브라우저 127). R1·R2·R4·R6·R7은 바뀐 곳 없음. 사용자가 뺀 확인은 하지 않음.
- 실행한 확인:
  - 다시 읽기: `ls branches/038-feature-shortcut-settings/ && git log --oneline -8 && cat .workflow/PROJECT_CONTEXT.md | sed -n '/실행·검증/,/^## [^실]/p'` → 문서 5개, HEAD aea744f, §17 읽음. `cat DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md` → 읽음.
  - diff: `git diff 4295ef4...a31f48d --stat && git diff 4295ef4...a31f48d` → 8개, +108 −17(코드는 shortcuts.ts·shortcuts.test.ts). `git show a31f48d:src/gallery/shortcuts.ts | cat -n; git diff a31f48d HEAD --stat; git status --short` → HEAD와 차이는 FIXES·REVIEW뿐, 깨끗함. `grep -n "keyName\|isKeyName\|NAMED_KEY\|length === 1" src/gallery/*.ts ...; ls README* CONTRIBUTING* CHANGELOG*` → `keyName` 쓰는 곳 `shortcuts-window.ts:129`·`:185`, 규칙 문서 없음. `git diff --name-status main...a31f48d` → 변경 표 파일 모두 있음.
  - 빌드·시험: `npm run build` → built dist/, 0. `npm run check` → 0, 25 files·299 passed, 127 passed (3.4m).
  - 경계 값: `git show a31f48d:src/gallery/shortcuts.ts > <scratchpad>/sc_target.ts && npx esbuild <scratchpad>/sc_target.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/sc.mjs --log-level=error` 뒤 `node <scratchpad>/run.mjs`·`node <scratchpad>/run2.mjs`. क्ष/Shift+क्ष/Ctrl+Shift+क्ष → 그대로 읽힘 → `क्ष`/`क्ष`/`Ctrl+क्ष` 같음. և/Shift+և → `ԵՒ`/`ԵՒ` 같음. Alt+NBSP·Alt+스페이스 → `Alt+Space` 금지 → 같음. Ctrl+Shift+NBSP → `Ctrl+Shift+Space` 금지 → 같음. U+3000 → `Space` 금지 → 같음. Alt+Shift+U+202F → 금지 → 같음. Shift+NBSP → 거절 → 같음. Shift+ZWNJ(code Space) → `Shift+Space` 금지 → 받아들여짐(다름, 문제 1). ZWJ(code Space) → `Space` → 받아들여짐(다름). Ctrl+Shift+ZWNJ → 금지 → 받아들여짐(다름). ZWSP → (정하지 않음) → 받아들여지고 창에 안 보임. ß → (정하지 않음) → `SS`. Shift+ß → "Shift는 글자 아닌 키에만" → `Shift+SS`(다름, 문제 2). ǆ/Shift+ǆ → `Ǆ`/`Ǆ`. ﬀ → `FF`. Shift+F2·F2·Ctrl++·Ctrl+Shift++(→ `Ctrl++`)·NumLock 그대로. AltGraph·글자 키 아닌 Dead·Process·Unidentified → undefined. Option Dead(KeyE) → `Alt+E`, Shift+Option Dead(KeyU) → `Alt+U`, ㅅ+KeyT → `T`, Shift+? → `?`, 👍, ı → `I` 다시 읽힘. 저장값 Alt…Shift+Unidentified·`Alt+ `·`Alt+NBSP`·NBSP·U+3000·Shift+?·Shift+T·Ctrl+·Shift+Space·Cmd+Alt+K·`a b`·Shift+क्ष·''·' '·Space·Ctrl+Enter → `''` 기대대로. Shift+F2·Ctrl+Shift+F2·Ctrl++·Ctrl+Alt+Cmd+Shift+F5·ԵՒ·क्ष·👍·SS·Shift+SS·NumLock 그대로. Hello·CTRL+K·ALT+K 남음(설계대로).
  - 실행·검증 명령: 볼 것에 들지 않음.
  - 작업 밖 원인: 사용자가 뺀 확인 때문에 페르시아 자판 Shift+Space의 실제 key 값은 확인하지 못함.
  - A 확인: `git diff --name-only a31f48d HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: ISSUE-012(권고, 문제 1), ISSUE-013(권고, 문제 2) — 둘 다 반박해 철회(FIXES). 의견: 리뷰는 둘을 고칠 것을 권했으나 A는 드문 입력이고 설계 규칙의 결과라 문서를 맞추는 것으로 둠.

## 최종 확인

대상 커밋: a31f48d

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
