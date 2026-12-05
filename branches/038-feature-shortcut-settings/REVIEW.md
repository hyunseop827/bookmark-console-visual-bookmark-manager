# 038 단축키 설정
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
