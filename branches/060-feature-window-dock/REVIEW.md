# 060 폴더 창을 고르면 독에 그 폴더
상태: A 작업

## 서브 에이전트 1차

대상 커밋: 95f2695 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: window-dock.spec 1번 통과. 빈 폴더 → `비어 있음`·종이 0·경로 없음, 음악›재즈›비밥 → 경로 `음악 › 재즈`, 제목 "" → `이름 없는 폴더`, 기타 북마크 아래 폴더 → 경로 `기타 북마크`. 다만 가운데·오른쪽 누르기도 창을 고름(ISSUE-002).
- R2 참: 시험 통과. 가운데 단추로 갤러리·창 안 폴더 열기, 창 둘에서 독 `창 닫기`(마우스), 다른 곳에서 폴더 지움, body 포커스 Esc → 남은 앞 창. 빈 폴더를 키로 열면 포커스는 닫기 단추, 독은 `열린 폴더`.
- R3 참: 시험 통과. 폴더 범위 검색 Enter → 창 첫 타일 M1 포커스·독 M1, 키로 앞 창 닫기 → 남은 창 첫 타일 M1.
- R4 참: 시험 통과. 키로 옮긴 뒤 창 경로 `음악`+`빈폴더`, 독 경로 `음악`. 색은 창 `data-color`와 독 그림 둘 다 red.
- R5 거짓: 독 단추로 색을 바꾸면 포커스가 BODY(ISSUE-001). 이름 바꾸기·옮기기·옮기기 취소·이름 취소는 같은 단추, 지우기 뒤 첫 단추, 키로 닫기는 남은 창 첫 타일, 마지막 창은 연 폴더 타일(`폴더`/`음악`), 독 Esc는 닫기 단추.
- R6 참: 시험 통과.
- R7 참: 영어 e2e와 i18n 단위 시험 통과.
- R8 참: `npm run check` exit 0.

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md·IMPLEMENTATION.md, grep·sed·Read로 코드와 package.json, scripts/, i18n.test.ts
- diff: `git diff --name-status main...95f2695`·`git diff --stat main...95f2695` → 14개 파일, 변경 표 11개 모두 있음(나머지는 기록 문서 3개). `git diff main...95f2695` 전체(87.7KB) 읽음. 경로별로 다시 봄: `git diff main...95f2695 -- src/gallery/dock.ts`, `git diff main...95f2695 -- src/gallery/gallery.ts src/gallery/render.ts src/gallery/messages.ts src/gallery/index.html`, `git diff main...95f2695 -- tests/ docs/ .workflow/ branches/060-feature-window-dock/REVIEW.md`, `git diff main...95f2695 -- src/gallery/render.ts | grep ...`
- 빌드·시험: `npm run check` → exit 0, tsc 통과, vitest 30 files·340 passed, playwright 212 passed(6.3m), HANDOFF 수(340·212)와 같음
- 경계 값: OS 임시 폴더에 프로젝트 fixtures를 쓰는 spec. `npx playwright test --config <scratchpad>/pw.config.mjs` → 이전 세션의 스크래치 spec까지 함께 돌아 38 passed, 1개는 리뷰 locator 오류로 실패(남은 spec shot060이 프로젝트에 `undefined/`(png 2장)를 만들어 바로 지움, `git status` 깨끗함). `npx playwright test --config <scratchpad>/pw.config.mjs boundary.spec.ts` → 4 passed. `npx playwright test --config <scratchpad>/pw.config.mjs boundary2.spec.ts` → 2 passed, 1개는 겹친 창 때문에 리뷰 클릭이 막혀 시간 초과. `npx playwright test --config <scratchpad>/pw.config.mjs boundary2.spec.ts -g "right and middle"` 두 번 → 1번째 리뷰 클릭 위치 오류로 실패, 2번째 통과. 표시: 빈 폴더 창 → `비어 있음`, 종이 0, 경로 없음 → 같음; 음악›재즈›비밥 → `음악 › 재즈` → 같음; 제목 "" → `이름 없는 폴더`, 이름 창 칸이 비고 단추 꺼짐 → 같음; 기타 북마크 아래 폴더 → 경로 `기타 북마크`, 단추 5개 → 같음. 이름 바꾸기: 그대로 Enter → 쓰지 않음 → onChanged 0; 공백만 → 단추 꺼짐, Enter로 닫히지 않음 → 같음; `  새 음악  ` → 설계가 정하지 않음 → `새 음악`으로 저장(새 폴더 창과 같은 trim); ` 공부 `를 그대로 둠 → 바꾸지 않음 → `공부`로 바뀜(ISSUE-003); 창이 열린 동안 폴더가 지워짐 → `이름을 바꾸지 못했습니다` 알림 → `이름을 바꾸지 못했습니다: Can't find parent bookmark for id.`. 키보드: 색 → 같은 단추 → BODY(ISSUE-001); 옮기기·옮기기 Esc·이름 Esc → 같은 단추 → 같음; 앞 창을 키로 닫기 → 남은 창 첫 타일 → M1; 마지막 창을 키로 닫기 → 연 폴더 타일 → 음악 타일 포커스, 독 `폴더 음악`. 따라가기: 가운데 단추로 갤러리 폴더 → `열린 폴더 음악`; 가운데 단추로 창 안 폴더 → `열린 폴더 재즈`; 독 `창 닫기`(마우스, 창 2개) → `음악`; 다른 곳에서 폴더 지움 → `음악`; 다른 곳에서 폴더 옮김 → 독 경로 `기타 북마크`; body에서 Esc → `음악`; 빈 폴더를 Enter로 열기 → `열린 폴더 빈둘`(포커스 닫기 단추); 폴더 범위 검색 Enter → `북마크 M1`; 가운데·오른쪽 단추로 제목 줄 → 고르지 않음(설계) → 그 창을 고름(ISSUE-002)
- 실행·검증 명령: §17의 build·typecheck·test·test:e2e·check·icons·package·screenshots가 package.json에 있고 scripts/*.mjs도 있음 → 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단)

## 서브 에이전트 2차

대상 커밋: a955afb (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 갤러리 타일 A를 고른 뒤 뒤 창 경로 오른쪽 단추 → `열린 폴더` `음악`, 고른 타일 표시 0; 앞 창 `새 폴더` 가운데 단추 → `음악`, 이름 창 안 열림; 뒤 창 제목 줄 빈 곳 가운데 단추 → `음악`. window-dock.spec의 오른쪽·가운데 단추 시험 통과.
- R2 참: 경로 단계(창 `재즈` 안 `음악`) 가운데 단추 → `음악` 따로 열림, 독 `열린 폴더 음악`. 앞 창 × → 남은 창 `공부`, 닫힐 창이 잠깐 비치지 않음(바뀐 독 제목 기록 `["공부"]`). Tab 3번으로 창 `새 폴더` → `음악`. 갤러리에서 창의 크게 단추로 포커스 → 그 창. 다만 누른 직후 몇 ms 안에 들어온 포커스는 놓침(ISSUE-004).
- R3 참: 창 안 타일 S1 오른쪽 단추 → 독 `S1`, 포커스는 그 타일 링크. 전체 시험 통과.
- R4 참: 앞뒤 공백 이름 D2~D5 맞음, 바꾼 이름이 창·독에 바로 보임, 전체 시험 통과.
- R5 참: 독 `색 바꾸기`를 마치면 모든 경우(C1~C6, C4) 포커스가 독 `색 바꾸기` 단추, 저장 뒤 500ms에도 같음(spec).
- R6 참: 전체 시험 통과.
- R7 참: 영어 e2e와 i18n 단위 시험 통과.
- R8 참: `npm run check` exit 0.

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): `gallery.ts:1655-1656` 색 창을 연 독 단추의 `data-action`을 `colorReturn`에 기억, `gallery.ts:1746-1751` 닫힐 때 포커스가 body·null·닫힌 색 창 안이면 독의 같은 단추로, `gallery.ts:750,768-770` `rememberFocus`가 같은 타일이면 같은 독 단추로. 창, 창 안 폴더 타일, 갤러리 폴더 타일, 기타 북마크 창 × 화살표+Enter, 화살표+Esc, 지금 색 Enter, 마우스 견본, `기본` → 모두 독 `색 바꾸기` 단추.
- ISSUE-002 고쳐짐(예): DESIGN이 "어느 단추로 눌러도 고른다"와 이유(056, `folder-windows.ts:121`은 단추를 가리지 않고 앞으로 가져옴), IMPLEMENTATION·DECISIONS도 맞음. 코드(`dock.ts:274-276,279-280,308`) 왼쪽 단추 조건 뺌, 누르는 동안 크롬이 주는 포커스로는 고르지 않음. × 오른쪽 단추 → 독 `A` 그대로·창 안 닫힘, 뒤 창 ×를 누른 채 밖에서 놓음 → 누르는 동안·놓은 뒤 `A`, 터치로 × 탭 → 남은 창, 잠깐 비치지 않음. `pressing`을 setTimeout(0)으로 푸는 방식의 타이밍 경쟁은 ISSUE-004.
- ISSUE-003 고쳐짐(예): `gallery.ts:2026` `title === folder.title.trim()`, 타일 안 이름 칸(`inline-edit.ts:85`)과 같은 방식, D2~D5 기대대로.

실행한 확인:
- 다시 읽기: `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls branches/060-feature-window-dock/ && git log --oneline -6 && git status --short` → 기록 문서 5개, HEAD f02a6fa, 깨끗함. Read로 DESIGN·IMPLEMENTATION·ISSUES·FIXES. sed·grep으로 `dock.ts` 160-200·240-340, `gallery.ts` 715-775·1630-1760·2000-2045, `folder-windows.ts` 60-135·205-260, `folder-window.ts` 170-200, `index.html` 94-145, `inline-edit.ts` 70-100, `grep -n "dataset.action\|data-action" src/gallery/*.ts`, `grep -n "pointerdown" src/gallery/*.ts`, `grep -n "contextmenu\|auxclick" src/gallery/*.ts`, `grep -n "stopPropagation\|stopImmediatePropagation" src/gallery/*.ts`, `grep -n "'focusin'" src/gallery/*.ts`, `grep -n "export" tests/e2e/fixtures.ts`
- diff: `git diff --stat 95f2695...a955afb && ls && ls docs` → 9개 파일, 루트에 README·CONTRIBUTING·CHANGELOG 없음(README-workflow.md만). `git diff 95f2695...a955afb` 전체(40.7KB) 읽음. `git diff --name-status main...a955afb` → 15개 파일, 변경 표 11개 모두 있음
- 빌드·시험: `git rev-parse --short HEAD && git diff --stat a955afb HEAD && npm run check > <scratchpad>/check.log 2>&1`(백그라운드) → HEAD f02a6fa(a955afb와 다른 파일은 FIXES.md·ISSUES.md뿐), tsc 통과, vitest 30 files·340 passed, playwright 213 passed(6.1m), exit 0, HANDOFF 수(340·213)와 같음
- 경계 값: OS 임시 폴더 `rv060r2/`에 프로젝트 fixtures를 쓰는 spec, `/Users/hyunseop/Developer/Projects/chrome-bookmarker/node_modules/.bin/playwright test --config pw.config.mjs` → 3 passed, 1 failed(리뷰 spec의 오른쪽 클릭 뒤 Esc가 창을 닫음), Esc를 빼고 ISSUE-002만 → 1 passed, `... r2b.spec.ts` → 1 passed, `... r2.spec.ts` 2번 → 통과(B6 한 번 `A`, 한 번 `공부`), `--repeat-each 4` → B6 4번 `공부`, `--repeat-each 8` → B6 6번 `A`·2번 `공부`, `--repeat-each 4`(이벤트 시각 기록) → B6 3번 `공부`·1번 `A`, `... r2c.spec.ts`(CDP 터치) → 1 passed. B1 뒤 창 경로 오른쪽 → `열린 폴더 음악`, 고른 타일 0; B2 앞 창 `새 폴더` 가운데 → 그 창, 이름 창 없음; B3 앞 창 × 오른쪽 → 독 `A`, 창 2개; B4 뒤 창 ×를 누른 채 밖에서 놓음 → `A`; B5 앞 창 × → `공부`, 기록 `["공부"]`; B6 A를 클릭한 직후 `공부` 창 크게 단추로 focus() → `공부` → 8번 중 6번 `A`(ISSUE-004); B6 100ms 뒤 앞·뒤 창 크게 단추 focus() → 그 창, 4가지 맞음; B6t A에서 Tab 3번 → `음악`; B7 창 안 S1 오른쪽 → `S1`, 포커스 S1 링크; B8 뒤 창 제목 줄 가운데 → `음악`; B9 창 `재즈` 경로 `음악` 가운데 → 창 `["재즈","음악"]`, `열린 폴더 음악`; T1 앞 창 × 터치 → `음악`, 기록 `["음악"]`; T3 A 탭 뒤 `음악` 제목 줄 탭 → `음악`. C1 창 지금 색 Enter, C2 키보드로 열고 마우스 견본(yellow), C3 마우스로 열고 마우스 견본(teal), C3b `기본` Enter(data-color 없음), C6 창 안 폴더 `재즈` 화살표+Enter(orange)·C6b 화살표+Esc, C5 갤러리 폴더 `공부` 화살표+Esc, C4 기타 북마크 창 화살표+Enter(red) → 모두 독 색 단추. D2 ` 공부 `에 `공부` → onChanged 0, 제목 ` 공부 `; D3 `  공부  ` → 쓰지 않음; D4 ` 공부2 ` → `공부2` 저장, 창·독; D4b `공부2 ` → 쓰지 않음; D4c `\t공부2\t` → 쓰지 않음; D5 제목 `   ` → 독 `이름 없는 폴더`, 칸 `   `, 단추 꺼짐, 쓰지 않음, `X` → `X`. 마지막 `git status --short && git rev-parse --short HEAD` → 깨끗함, f02a6fa
- 실행·검증 명령: `grep -n "실행·검증 명령" -A 20 .workflow/PROJECT_CONTEXT.md | head -40; cat package.json | head -30` → 확인만(볼 것에 없어 대조하지 않음)

발행한 ISSUE: ISSUE-004(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
