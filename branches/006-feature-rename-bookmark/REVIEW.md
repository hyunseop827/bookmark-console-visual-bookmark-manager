# 006 북마크 이름 바꾸기
상태: 병합 가능

## A 1차

대상 커밋: 14254fd (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `item.editable`일 때만 `.card-edit`, aria-label `이름 바꾸기: <표시 제목>`(빈 제목은 `이름 바꾸기: empty.example`), opacity 평소 0·hover 1, `:focus-within`(CSS), 관리 북마크 `editable:false` 단위 시험
- R2 참: 포커스·선택 [0,4] 시험, 빈 제목 `""`, `"  sp  "` 그대로 열림
- R3 참: Enter·밖 누름 저장, 크롬 제목 바뀜, 탭·공백 trim
- R4 참: 포커스가 버튼으로 돌아옴
- R5 참: 같은 값 onChanged 0회, `"  sp  "` → `sp` update 안 함, 빈 값 → 제목 `''`·호스트 표시
- R6 참: 입력란 왼쪽·가운데 클릭에 탭이 늘지 않음
- R7 참: 시험 확인
- R8 참: `이름을 바꾸지 못했습니다: Can't find parent bookmark for id.`, 다시 그림(카드 4개), 6.5초 뒤 비워짐
- R9 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 9개), IMPLEMENTATION.md(변경 표 9개 경로), README-workflow.md(규칙 문서 아님), `.workflow/PROJECT_CONTEXT.md` §17
- diff: `git diff --name-status main...14254fd` 10개(변경 표 9개 모두, 그 밖은 REVIEW.md) / `git diff main...14254fd` 읽음 / `git rev-parse --short HEAD && git diff --name-status 14254fd HEAD && git status --short` 4af6295, DESIGN.md·IMPLEMENTATION.md만, 깨끗함
- 빌드·시험: `npm run check` typecheck 통과, vitest 9파일 139개 통과, playwright 19개 통과(rename.spec 6개 포함)
- 경계 값: `npx playwright test --config /private/tmp/claude-501/rv006/playwright.config.ts`(첫 실행은 `import.meta` 모듈 오류로 0개, package.json `type: module` 더해 1개 통과): 버튼 opacity 평소·hover → 0·1 → 0·1 / 빈 제목 aria-label → `이름 바꾸기: <호스트>` → `이름 바꾸기: empty.example` / 제목 `"  sp  "` 입력란 → 실제 제목 → `"  sp  "` / `"  sp  "` → `sp` Enter → update 안 함 → 0회 / 빈 제목 그대로 Enter → 안 함 → 0회 / `"\t <b>x</b> 😀 \t"` → trim 저장·글자 표시 → `<b>x</b> 😀`, `<b>` 0개 / 5000자 → 그대로 저장 → 5000, 상태 줄 빔 / `javascript:` 북마크 → 이름 바꾸기 가능 → 버튼 1개, `js2` 저장 / requestSubmit 2번+blur → update 1회 → 1회 / 편집 중(값 그대로) 다른 카드 ✎ → 설계상 새로 안 열림 → 다른 카드 입력란 열림(ISSUE-001) / 편집 중(값 바꿈) 다른 카드 ✎ → 앞 저장·안 열림 → `c4new`, 입력란 0개 / 편집 중 같은 카드 썸네일 클릭 → 정해지지 않음 → 링크 열림·탭 1개 증가·입력 저장(기존 동작과 R3) / 편집 중 삭제 후 Enter → R8 → 메시지, 카드 4개, 6.5초 뒤 `""`
- 실행·검증 명령: §17이 package.json scripts와 일치
- 작업 밖 원인: 없음(IME 입력은 자동화 도구 한계로 확인 못 함, ISSUE-002)

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

대상 커밋: 3a04f08 (리뷰: 서브 에이전트)

R별 판정:
- R1~R8 참: 바뀐 부분 관련 경계 값(c·d·h)에서도 그대로, 전체 e2e 통과
- R9 참: `npm run check` 통과
- R10 참: 값을 바꿨든 아니든 앞 입력란 저장·닫힘, 누른 카드 열림(`rename.spec.ts:143`, 경계 값 d·h, `src/gallery/gallery.ts:83-116`)
- R11 참: 조합 중 submit·Escape 무시(`src/gallery/rename.ts:39-41,66-75`), 조합 끝난 뒤 Enter 전체 저장(`rename.spec.ts:179`, 경계 값 j·l)
- ISSUE-001 고쳐짐: 동작 하나로 정해짐, R10·설계 추가, 타이머 때도 편집 중 확인(`gallery.ts:47-50`), h에서 B 편집 중 다시 그리지 않음
- ISSUE-002 고쳐짐: 조합 중 submit 무시, Escape는 `composing`·`isComposing`이면 무시, R11·시험 추가

실행한 확인:
- 다시 읽기: DESIGN.md(R 11개), IMPLEMENTATION.md(변경 표 9개 경로), ISSUES.md, FIXES.md, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절
- diff: `git diff 14254fd...3a04f08 --stat && git diff 14254fd...3a04f08` 5개 파일 +187 −22 / `git diff --name-status main...3a04f08` 변경 표 파일 모두 / `git status --short` 깨끗함
- 빌드·시험: `npm run check` 타입 검사 통과, 단위 9파일 139개 통과, built dist/, e2e 21개 통과
- 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.mjs`(boundary.spec 22개 통과, 같은 폴더의 다른 spec은 판단에 안 씀): c. A 값 바꾼 뒤 A 삭제·B 버튼 → 오류·B 열림·B 끝난 뒤 다시 그림 → "이름을 바꾸지 못했습니다: Can't find parent bookmark for id.", B 포커스, 카드 3장 → B 끝난 뒤 2장 / d. A에 공백만·B 버튼 → 제목 ""·호스트·B 열림 → 같음 / e. A 값 바꾼 뒤 A 자신의 버튼 → 정해지지 않음 → "A새" 저장 후 A 입력란 다시 열림(ISSUE-003) / f. `update` 800ms 늦춤, A 바꾸고 B, 저장 중 C → 정해지지 않음 → A 입력란 비활성, 저장 뒤 B 열림, C 안 열림(ISSUE-004) / h. A 편집 중 D 추가, A 바꾸고 B로 옮겨 타이핑 → B 입력 유지·D는 B 뒤 → 카드 3장, "입력중" 그대로, Enter 뒤 4장 / i. 조합 중 밖을 누름 → 저장 → "조합중" 저장 / j. `isComposing` Escape → 닫히지 않음 → 같음 / l. `compositionstart` 뒤 Enter·Escape → 끝나지 않음 → "A1" 그대로 / m. A 조합 중 B 버튼, B 입력 Enter → B 열림·저장 → "B새", 입력란 0개
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 실제 한글 IME 조합은 Playwright로 자동화할 수 없어 조합 이벤트로만 확인(실제 macOS 크롬의 이벤트 순서는 확인 못 함)

발행한 ISSUE: ISSUE-003(차단), ISSUE-004(차단)

## A 3차

대상 커밋: a123bde (리뷰: 서브 에이전트)

R별 판정:
- R10 참: 경계 값 a·d·e·i에서 앞 입력란 저장·닫힘, 누른 카드 열림, 시험 16번 통과
- R12 거짓(일부 입력): 기본 경우는 참(h, 시험 18번), 끌어 떼기 뒤 "닫힌 뒤 다시 누르면 열린다"가 거짓(b2, ISSUE-005)
- R13 일부 입력에서 거짓 또는 설계에 없음: B→C→B·B 두 번은 참, 마지막이 편집 중인 카드 자신이면 R12와 부딪히고 결과 B(ISSUE-006)
- R9 참: `npm run check` 통과
- ISSUE-003 고쳐짐: `notePress`(pointerdown)·`renameFromButton`, h(값 그대로 자기 버튼) 닫히고 다시 안 열림, 시험 18번 통과
- ISSUE-004 고쳐짐: `openRename`의 `requestedId`, d(B 두 번)·e(B→C→B)·i(빠른 B→C) 모두 마지막 카드만 열림, 시험 19번 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 13개), IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-003·004, `tests/e2e/rename.spec.ts` 211~259줄
- diff: `git diff 3a04f08...a123bde --stat`, `git diff 3a04f08...a123bde -- src`(경로를 나눠 읽어 `tests/e2e/rename.spec.ts`의 diff 본문은 읽지 않고 현재 파일을 읽음) / `git rev-parse --short HEAD` 5713e1f, `git status --short` 변경 없음 / `git diff --stat a123bde 5713e1f` 기록 문서 5개만
- 빌드·시험: `npm run check`(두 번) typecheck 통과, vitest 9파일 139개 통과, built dist/, Playwright 23개 통과
- 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.mjs`(`ctrl` 필터 포함, edge.spec·ctrl.spec, 같은 폴더의 예전 boundary.spec 결과는 판단에 안 씀): a) A→A2, B 버튼, 저장 중 A 버튼(update 800ms 지연) → 설계 정하지 않음 → B 열림·A2 저장(ISSUE-006) / b) A 편집 중 A 버튼 누른 채 끌어 떼기 → B 버튼 Enter → B 열림 → 안 열림(ISSUE-005) / b2) b 뒤 A 버튼 Enter → A 열림 → 안 열림(ISSUE-005) / ctrl1) Escape로 닫은 뒤 B 버튼 Enter → 열림 → 열림 / ctrl2) 끌어 떼기 뒤 마우스로 B 클릭 → 열림 → 열림 / d) 저장 중 B 두 번 → B 하나 열림·포커스 → 같음 / e) 저장 중 B→C→B → B → B / g) 저장 중 A 버튼 두 번 → 닫힘 → 닫힘·A2 저장 / h) 값 그대로 A 버튼 → 닫힘 → 닫힘 / i) 값 그대로 B→C → C → C
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-005(차단), ISSUE-006(차단)

## A 4차

대상 커밋: 3133e61 (리뷰: 서브 에이전트)

R별 판정:
- R12 거짓: 자기 버튼을 누르는 도중 키가 눌리면 닫히지 않고 다시 열림(ISSUE-007)
- R13 거짓: 마지막 누름이 키보드로 누른 자기 버튼이면 그 카드가 다시 열림(ISSUE-009)
- R2 거짓(일부 경로): 마우스·키보드 없이 오는 클릭이 한 번 무시됨(ISSUE-008)
- R9 참: `npm run check` 통과
- R1, R3~R8, R10, R11 참: 전체 시험 통과, 이번 diff가 해당 코드를 건드리지 않음
- ISSUE-005 고쳐짐(적힌 범위 안): 끌어 뗀 뒤 Enter·Space·마우스 클릭 모두 열림(`rename.spec.ts:268`, 경계 값 b, c), 고침 때문에 ISSUE-007·008이 생김
- ISSUE-006: 마우스는 고쳐짐(`:296`, 경계 값 f, g, h), 키보드는 아니오(ISSUE-009)

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md(변경 표 9개 경로), ISSUES.md, FIXES.md, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절
- diff: `git diff a123bde...3133e61 --stat; git diff a123bde...3133e61` 7개 파일 +126 −8(코드는 `src/gallery/gallery.ts` +12 −1, `tests/e2e/rename.spec.ts` +60) / `git diff 3133e61 HEAD --stat` 기록 문서 5개만(HEAD 372a4eb) / `git diff --name-status main...3133e61` 변경 표 9개 모두 / `git status --short` 깨끗함
- 빌드·시험: `npm run build` built dist/ / `npm run check` 타입 검사 통과, 단위 9파일 139개 통과, e2e 25개 통과 / `npx playwright test tests/e2e/rename.spec.ts -g "dragged off|cancels opening" --repeat-each 3` 6개 통과
- 경계 값: `npx playwright test --config <scratchpad>/r3/pw.config.mjs`(12개) 뒤 `-g d4`, `-g "k:|d5|d6|d7|i2"`: a. 끌어 뗀 뒤 B `element.click()` → B 열림 → 안 열림(ISSUE-008) / a2. 끌어 떼기 없이 B `click()` → 열림 → 열림 / b. 끌어 뗀 뒤 마우스 B → 열림 → 열림 / c. 끌어 뗀 뒤 A 버튼 Space → A 열림 → 열림 / d(값 바꿈). A 버튼 down → Shift keydown → up → 닫기만 → 닫힘(저장이 빨라 click이 안 옴) / d(안 바꿈). 같은 조작 → 닫기만 → A 다시 열림(ISSUE-007) / d3. Shift 누른 채 press·repeat keydown → 닫기만 → 닫힘 / d5. 느린 저장·값 바꿈·d 조작 → 닫기만 → 저장 뒤 A 다시 열림(ISSUE-007) / d6. 값 그대로 자기 버튼 클릭 → 닫기만 → 닫힘 / d7. 값 그대로 Shift+클릭 → 닫기만 → 닫힘 / f. 느린 저장 B → A 자기 → C → C → C / g. 느린 저장 A 자기 → B → B → B / h. 느린 저장 B → A 자기 → 기다린 뒤 A → 없음 뒤 A → 같음 / i, i2. 느린 저장 마우스 B → Shift+Tab 두 번으로 A 자기 → Enter → 안 열림 → A 열림(ISSUE-009) / j. 느린 저장 입력란에서 Shift+Tab → Enter → 정해지지 않음 → A 열림 / k. 값 바꾸고 자기 버튼 클릭(150ms) → B `click()` 두 번 → 닫힘·B 열림 → 첫 `click()` 무시, 두 번째에 열림(ISSUE-008)
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 실제 보조 기술(VoiceOver, NVDA, 음성 제어)이 보내는 이벤트는 기기·도구가 없어 `element.click()`으로 흉내, Windows 수정 키 반복은 macOS에서 재현 못 해 합성 keydown과 `keyboard.down`으로 대신

발행한 ISSUE: ISSUE-007(차단), ISSUE-008(차단), ISSUE-009(차단)

## A 5차

대상 커밋: 111cc3a (리뷰: 서브 에이전트)

R별 판정:
- R12 거짓: 키를 누른 채·끌어 떼기·값 바꾼 뒤 두 번 누름은 참, 값 그대로 자기 버튼·썸네일 두 번 누름은 다름(ISSUE-010)
- R13 참: 저장 중 B→C → C(f), B(마우스)→A 비활성(마우스)→C(키보드) → C(g), B(키보드)→A(마우스) → B(g2)
- R9 참: `npm run check` 통과
- 그 밖의 R은 범위 밖
- ISSUE-007 고쳐짐: 누름 기록 없어짐, c(값 그대로 Shift+자기 버튼) 닫힘, c2(값 바꿈·느린 저장·누르는 도중 Meta) 닫힘·저장·다시 안 열림
- ISSUE-008 고쳐짐: 남는 상태 없음, d(끌어 뗀 뒤 B `element.click()`) B 열림, d2(A 스크립트 클릭) A 열림, d3(값 바꿔 자기 버튼으로 저장 뒤 A 스크립트 클릭) A 열림
- ISSUE-009 고쳐짐: 저장 중 A 버튼 `focus()` 안 됨(e: `false`), R13 문구 맞춤, f·g·g2 설계대로

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md(변경 표 9개 경로), ISSUES.md·FIXES.md의 ISSUE-007~009
- diff: `git diff 3133e61...111cc3a`(소스 gallery.css·gallery.ts·rename.ts, 시험 rename.spec.ts, 기록 문서) / `git log --oneline main..HEAD` HEAD ba06a56 / `git diff --stat 111cc3a HEAD` 기록 문서 5개만 / `git status --short` 변경 없음 / `git diff --name-status main...111cc3a` 변경 표 9개 모두
- 빌드·시험: `npm run check` tsc 통과, vitest 9파일 139개 통과, 빌드 통과, Playwright 23개 통과
- 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.mjs r5`(첫 실행은 리뷰 스크립트 오류로 실패, 고친 뒤 1개 통과, e·g는 지연이 겹쳐 판단에서 빼고 r5b로 다시), `npx playwright test --config <scratchpad>/e2e/pw.config.mjs r5b` 1개 통과: a/k. 값 그대로 자기 버튼 두 번 → 닫힘 → 다시 열림(3번 중 3번, ISSUE-010) / a2. 값 그대로 한 번 → 닫힘 → 닫힘 / a3. 값 바꿈 실제 update 두 번 → 닫힘·저장 → 같음(3번 중 3번) / a4/k2. 값 그대로 썸네일 두 번 → 닫힘·링크 안 열림 → 링크 열림(2번 중 2번, ISSUE-010) / b. 값 바꿈 300ms 지연 두 번 → 닫힘 → 닫힘 / b2. 300ms 지연 200ms 간격 세 번 → 정하지 않음 → 타이밍에 따라 열림·닫힘 / c. Shift 누른 채 클릭 → 닫힘 → 닫힘 / c2. 누르는 도중 Meta → 닫힘·저장 → 같음 / d·d2·d3 → 열림 → 열림 / e. 저장 중 A `focus()` → 안 됨 → `false` / f. 저장 중 B→C → C → C / g → C → C / g2 → B → B / h. B 입력란 Shift+Tab → 포커스 이동·저장·닫기 → B `card-link`로 감(닫혔는지는 확인 못 함, 판정 안 함)
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-010(차단), ISSUE-011(권고)

## A 6차

대상 커밋: 15852bd (리뷰: 서브 에이전트)

R별 판정:
- R12 참: 편집 중인 카드 위 입력란 밖 누름(버튼·썸네일·가장자리, 한 번·두 번·세 번, 가운데 버튼, Cmd·Ctrl, 저장 중)에서 입력란이 열린 채 포커스·값 유지, `update` 0회, 새 탭 없음. ✎ 두 번 눌러 열면 둘째가 닫지 않음. 카드 밖(h1) 누름은 저장·닫힘, 그 뒤 버튼 다시 쓸 수 있음(`src/gallery/rename.ts:40-44,73`, `src/gallery/gallery.css:127-131`, `tests/e2e/rename.spec.ts:217`, 경계 값 a~h)
- R13 참: 저장 중 B→C → C, B→C→B → B, 마우스 B·키보드 C → C, 입력란 하나(`tests/e2e/rename.spec.ts:277`, 경계 값 j, k)
- R10 참: 값 그대로 다른 카드 ✎ → 그 카드로 옮겨짐(경계 값 i)
- R9 참: `npm run check` 통과
- R1~R8, R11 참: 전체 시험 통과, 코드 변경은 `rename.ts` 7줄과 시험뿐
- ISSUE-010 고쳐짐: 경계 값 a, b와 시험 `:217`에서 재현 안 됨, R12·설계·변경 표 반영
- ISSUE-011 고쳐짐: B→C 시험 `tests/e2e/rename.spec.ts:277` 되살아나 통과

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-010·011, `src/gallery/rename.ts`, `src/gallery/gallery.css`의 `card--editing`, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절
- diff: `git diff --stat 111cc3a...15852bd && git diff 111cc3a...15852bd` 7개 파일 +138 −43(코드 `src/gallery/rename.ts` +11 −2와 `tests/e2e/rename.spec.ts`) / `git rev-parse --short HEAD && git status --short && git diff --name-status 15852bd HEAD` 015b3e0, 깨끗함, 기록 문서 5개만
- 빌드·시험: `npm run build` built dist/ / `npm run check` tsc 통과, 단위 9파일 139개 통과, e2e 24개 통과 / `npx playwright test tests/e2e/rename.spec.ts -g "presses anywhere|several other cards" --repeat-each 3` 6개 통과
- 경계 값: `npx playwright test --config <scratchpad>/r6/pw.config.mjs`(처음 두 번은 설정 문제로 실패, package.json 더해 10개 통과·1개(c) 시험 작성 오류) 뒤 `-g "c2?:"` 2개 통과: a. 값 그대로 자기 ✎ 두 번 → 열린 채·포커스·값 유지·update 0·새 탭 없음 → 같음 / b. 값 그대로 썸네일 두 번 → 같음 → 같음 / c. 카드 안 가장자리 한 번·두 번 → 열린 채 → 열린 채(둥근 모서리 2px 안쪽은 그리드 자리라 카드 밖, c2로 확인) / d. 썸네일 가운데 버튼·Cmd·Ctrl → 링크 안 열림·열린 채 → 같음 / e. ✎ 두 번 열고 세 번 누른 뒤 '새'로 바꾸고 h1 → 저장·닫힘·다시 누르면 '새' → 같음 / f. 느린 저장 중 썸네일·✎ 두 번 → 새 탭 없음·저장 뒤 닫힘·다시 안 열림 → 같음 / g. 'x'로 바꾸고 썸네일 두 번 뒤 Escape → 닫힘·포커스 ✎·제목 'A' → 같음 / h. 닫힌 뒤 썸네일 → 링크 새 탭 → 열림 / i. 값 그대로 B ✎ → B 포커스·입력란 1개 → 같음 / j. 느린 저장 중 B→C→B → B만 → 같음 / k. 느린 저장 중 마우스 B·Enter C → C만 → 같음
- 실행·검증 명령: 볼 것에 없어 안 함
- A 확인: `git diff --name-only 15852bd HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-010·011 확인됨)

## 최종 확인

대상 커밋: 15852bd

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
