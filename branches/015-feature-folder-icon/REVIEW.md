# 015 폴더 아이콘 바꾸기
상태: 병합 가능

## A 1차

대상 커밋: 1a96035 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 단위 시험 `splitFolderIcon` 4묶음, e2e 첫 시험, 경계 값(앞 nbsp·탭·ZWSP·U+3164 무시, 키캡·`©️`·`❤️`·잉글랜드 국기·ZWJ 가족 통째, FE0F 없는 `#⃣`·`✈`, `🏽` 단독, 숫자는 아이콘 없음).
- R2 참: `folderLabel`이 경로·지우기 문구에 쓰임. e2e에서 `🎵 음악` 경로·지우기 문구, 폴더 창 경로 `🎵 재즈`. 단위 시험에서 `🎵`만이면 `🎵 이름 없는 폴더`.
- R3 참: `changeable`일 때만 `✎`·아이콘·`🗑`. 버튼 이름 e2e, 최상위 폴더는 folders.spec 첫 시험.
- R4 참: 28칸, 없음이 📁·눌림·포커스, 다른 버튼 비활성(추가 시험에서 셋 다).
- R5 참: 📚·🎮·없음, Enter·Space, 같은 칸이면 쓰지 않음, 포커스 복귀, 바로 보임. `🎵음악`에 🎵 고르면 그대로.
- R6 참: 방향키·Home·End·줄 멈춤, Esc, 판 밖, 폴더 창 안 Esc, Tab으로 나가면 닫힘.
- R7 참: 단위 시험(서로 다름·한 코드 포인트·Emoji_Presentation), 27개를 하나씩 대조해 모두 Unicode 6.0 이하(⚽ 5.2, ⭐ 5.1, 그 밖 6.0).
- R8 참: 입력란 `음악`, `노래` → `🎵 노래`, 빈 이름 → `🎵`. `🎵음악`을 그대로 Enter면 쓰지 않음.
- R9 참: 서비스 워커가 `🦊여우`로 바꾸면 🦊·`여우`로 다시 그림.
- R10 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md·IMPLEMENTATION.md, `grep`/`sed`/`cat`/`ls`로 PROJECT_CONTEXT, package.json, bookmarks.ts, inline-edit.ts, render.ts, 설정 파일, README-workflow.md. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project rev-parse HEAD` → 1a960358…(작업 트리가 대상 커밋과 같음)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...1a96035` → 12개 파일, 변경 표 9개 모두 있음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035` → 전체 읽음(출력이 커서 파일로 저장돼 아래 둘로 나눠 다시 읽음). `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035 -- src docs`, `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035 -- tests`
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → typecheck 통과, vitest 11개 파일 168개 통과, build `built dist/`, playwright 61개 통과(1.8m)
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/esbuild <scratchpad>/edge.ts --bundle --platform=node --outfile=<scratchpad>/edge.cjs` → 성공, `node <scratchpad>/edge.cjs` → 이름 해석·붙이기 경계 값 모두 기대와 일치, 다만 `🎵︎ 음악` → 아이콘 `🎵︎`(ISSUE-003), `joinFolderIcon(🎵, '​')` → `"🎵 ​"`(ISSUE-002). `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config <scratchpad>/pw/pw.config.ts` → 첫 실행은 시험 파일이 CJS로 읽혀 `import.meta` 오류(리뷰 쪽 시험 파일 문제), `.mts`로 바꿔 다시 실행해 1개 통과: 🦊 폴더 판은 눌린 칸 0·포커스 0번 칸, Tab → 바꾸지 않고 닫힘, 칸 사이 여백 누름 → 열린 채 그대로, `🎵음악`에 🎵 → 그대로, 아이콘 없는 폴더를 `🎸 기타`로 → 아이콘 🎸·이름 `기타`, 판 연 동안 폴더 지우고 📚 → `아이콘을 바꾸지 못했습니다: Can't find parent bookmark for id.` 후 타일 사라짐. (`<scratchpad>` = `/private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad`)
- 실행·검증 명령: PROJECT_CONTEXT §17의 build·typecheck·test·test:e2e·check가 package.json scripts와 모두 맞음, 미정·없음 없음
- 작업 밖 원인: Windows·Linux에서 판 이모지 모양은 그 OS가 없어 확인하지 못함. 관리 폴더는 시험 Chromium에 없어 코드(`changeable` 조건)로만 확인

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고), ISSUE-003(권고)

## A 2차

대상 커밋: c9c667b (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 1a96035, 볼 것 ISSUE-002·ISSUE-003, R1·R8.

R별 판정:
- ISSUE-002 고쳐짐: `joinFolderIcon`(`src/gallery/folder-icon.ts:76`)이 `trimBlank(rest) === ''`이면 이모지만 돌려줌. `✎` 저장(`gallery.ts:454`)과 판 저장(`gallery.ts:465`) 모두 이 함수를 지남. DESIGN.md R8·설계와 이유와 맞음.
- ISSUE-003 고쳐짐: `isEmoji`가 U+FE0E를 가진 글자를 아이콘으로 보지 않음(`folder-icon.ts:51-56`). FE0F·국기·피부색·결합 이모지는 여전히 아이콘. DESIGN.md R1·설계와 이유, DECISIONS 015 절과 맞음.
- R1 참: 단위 시험과 경계 값이 R1 문장대로.
- R8 참: e2e `folder-icon.spec.ts:66` 통과, 빈 이름·보이지 않는 글자만인 이름은 이모지만.
- R10 참: `npm run check` 통과. 나머지 R은 이번 diff로 바뀐 곳 없음, 관련 e2e 통과.

실행한 확인:
- 다시 읽기: `grep -rn "joinFolderIcon\|withFolderIcon\|export function trimBlank" /Users/hyunseop/Developer/Projects/chrome-extension-project/src` → 호출은 `gallery.ts:454`·`:465`. `sed -n '90,105p;' .../src/gallery/bookmarks.ts`, `sed -n '440,470p' .../src/gallery/gallery.ts` → 읽음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --stat c9c667b HEAD` → 기록 폴더 문서 4개뿐(작업 트리 소스 = 대상 커밋)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff 1a96035...c9c667b` → `docs/DECISIONS.md`, `src/gallery/folder-icon.ts`, `tests/unit/folder-icon.test.ts`
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → typecheck 통과, Vitest 11개 파일 168개 통과, Playwright 61개 통과
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/vitest run --root <스크래치패드>` → 스크래치패드에 남은 `pw/edge.spec.mts`가 함께 잡혀 실패(프로젝트와 무관). `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/vitest run --root /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad --reporter=verbose --silent=false edge.test.ts` → 통과. `🎵︎ 음악`·`❤︎ 사랑`·`#︎⃣ 메모`·`  🎵︎음악`·`🎵︎` → 아이콘 없음(기대와 같음). `#️⃣ 메모`·`❤️ 사랑`·`🇰🇷 한국`·`👍🏽 좋아`·`👨‍👩‍👧 가족`·`🎵️ 음악` → 아이콘(같음). `joinFolderIcon('🎵', …)`: ZWSP·U+3164·U+2800·U+115F·U+FFA0·NBSP·태그 글자·U+FE0F·섞은 것 → `🎵`(같음), `​음악` → `🎵 ​음악`(같음). `withFolderIcon`: `🎵 ​`+📚 → `📚`, `​`+🎵 → `🎵`, `ㅤ`+🎵 → `🎵`, `🎵︎ 음악`+📚 → `📚 🎵︎ 음악`, `🎵︎ 음악`+없음 → 그대로, `🎵 ​`+없음 → `""`(모두 같음)
- 실행·검증 명령: `sed -n '/## 실행·검증 명령/,/^## [^실]/p' .../.workflow/PROJECT_CONTEXT.md` → 출력 없음(절 제목이 `## 17. 실행·검증 명령`), `grep -n "명령\|npm" .../.workflow/PROJECT_CONTEXT.md` → 절 확인. 볼 것에 들지 않아 맞춰 보지 않음
- A 확인: `git diff --name-only c9c667b HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-002·ISSUE-003 확인됨)

## 최종 확인

대상 커밋: c9c667b

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
