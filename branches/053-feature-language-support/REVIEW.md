# 053 한국어와 영어
상태: 병합 가능

## A 1차

대상 커밋: 1f03b21 (리뷰: 서브 에이전트)

R별 판정:
- R1 거짓(문구 기준): 사전 완전성·`{자리}`·index.html 키 단위 시험 통과, 영어 화면 여러 곳 확인. 다만 언어 메뉴의 `한국어`·`English`가 `src/gallery/i18n.ts:19-20`에 글자로 있어 R1 검증 grep이 1건(ISSUE-001).
- R2 참: 단위 `languageFor` 통과, ko-KR 브라우저에서 처음 한국어(lang=ko), 따로 `locale: 'en-US'`·`--lang=en-US`로 열면 getUILanguage en-US·lang=en·"All bookmarks".
- R3 참: `language.spec.ts` 통과(고르면 다시 열림·유지·한국어로 돌아옴), `palette.spec` Tab 순서 통과.
- R4 참: 영어에서 기본 화면·폴더 창·태그 편집·썸네일 편집·확인 창·새 폴더 창·단축키 창 남은 한글 `["북마크바","언어","한국어"]`뿐. 시계 "3:39 PM | Monday, December 7"(한국어 "오후 3:39 | 12월 7일 월요일"), 탭 제목 "Bookmark Gallery", lang=en.
- R5 참: `manifest.test` 통과, `dist/_locales/{en,ko}/messages.json` 빌드에 들어감. 우클릭 메뉴·툴팁은 크롬 언어 `t()`(`dist/background.js`에 capture.menu), 캡처 시험(한국어) 통과. 이 PC 서비스 워커 getUILanguage ko-KR.
- R6 참: `npm run check` 통과(단위 328, 브라우저 177, HANDOFF 수와 같음).

실행한 확인:
- 다시 읽기: `git rev-parse --short HEAD && git diff 1f03b21 HEAD --name-only` → b2e7897, 다른 파일은 branches/053 문서 5개뿐. `sed`/`grep`으로 `scripts/build.mjs`, `scripts/package.mjs`, `docs/STORE.md`, PROJECT_CONTEXT §17 읽음
- diff: `git diff --name-status main...1f03b21` → 36개 파일, 변경 표와 서로 맞음. `git diff main...1f03b21` → 전체 읽음(2368줄). `git diff --stat main...1f03b21` → 36 files, +923/-244. `git grep -nP "(['\"\`])[^'\"\`]*\p{Hangul}" 1f03b21 -- 'src/**/*.ts' ':!src/gallery/messages.ts'`(주석 줄 뺌) → `src/gallery/i18n.ts:19` 1건. `git grep -nP "\p{Hangul}" 1f03b21 -- src/gallery/index.html | grep -v data-i18n` → 모두 다른 줄에 `data-i18n*`가 있거나 `applyI18n`이 바꿈(브라우저에서 영어 확인). `git grep -nE "ko-KR|toLocale|Intl\.|localeCompare" 1f03b21 -- src` → 숫자·날짜 모두 `locale()`/`num()`, `sort.ts:26` Collator 'ko'는 바뀌지 않음
- 빌드·시험: `npm run build` → exit 0. `npm run check` → exit 0, 타입 검사 통과, Vitest 29파일 328 통과, Playwright 177 통과(5.6분). `ls dist/_locales/*` → en·ko messages.json
- 경계 값: `npx esbuild <scratchpad>/edge.ts --bundle --platform=node --format=esm --outfile=<scratchpad>/edge.mjs && node <scratchpad>/edge.mjs`, `npx playwright test --config <scratchpad>/e2e/playwright.config.ts` 두 번(첫 번째는 리뷰 스크립트 실수로 1건 실패, 고친 뒤 `-g "english"` 통과, `auto with non-Korean browser locale` 통과; 첫 실행에 A가 남긴 `shot.spec.ts`도 돌았으나 스크린샷만, 작업 트리 변경 없음). languageFor(auto, 'ko'/'KO'/'ko-KR'/'ko_KR') → ko → ko; 'en'/'en-GB'/''/'ja'/'zh-CN'/'kn' → en → en; undefined → 정하지 않음 → ko(크롬에선 늘 있음); (ko,'en-US') → ko → ko; (en,'ko') → en → en. 저장 값 'auto'/'ko'/'en' → 그대로; 'EN'/'fr'/''/' en'·읽기 오류 → 정하지 않음 → auto(ISSUE-002). count.bookmarks 0 → "0 bookmarks", 1 → "1 bookmark", 1000 → "1,000 bookmarks", 1234567 → "1,234,567 bookmarks" 모두 같음; -1 → "-1 bookmarks", 1.5 → "1.5 bookmarks"(정하지 않음); count.found 1/1 → "1 of 1 bookmarks"(ISSUE-003). folderSummary 1,1 → "1 bookmark · 1 folder", 0,1 → "1 folder", 1000,0 → "1,000 bookmarks" 같음. 빠진 자리 → `{folder}` 그대로, 값에 `{folder}` → 한 번만 채움, `$&`·`$1` → 글자 그대로. 썸네일 주소(영어) '' → "Enter an image address.", ftp → scheme 오류, 5000자 → "…(up to 1,000 characters).", 한국어 5000자 → "주소가 너무 깁니다(1,000자까지)." 모두 같음. 브라우저(영어): 폴더 창 크게 → "Restore folder window"/"Restore", 폴더 지우기 → "Delete the folder “Work” and the 1 bookmark in it?", 북마크 지운 뒤 "Deleted the bookmark “Beta”." + Undo, 단축키 겹침 → "The / key is already used for “Go to search”.", 결과 없음 → "No bookmarks match “zzzz”."/"No bookmarks tagged “zzzz”." + Search everything, 카테고리 Library/Folders, Tidy up/Bookmarks without tags, Tidy up/Duplicate bookmarks, 언어 메뉴 포커스 ArrowDown(macOS) → 다시 열리지 않음, 저장 값 en 그대로. Windows·Linux 방향키 동작은 그 OS가 없어 확인 못 함(작업 밖 원인 아님: 권고 ISSUE-005로만)
- 실행·검증 명령: §17 명령(build, typecheck, test, test:e2e, check, icons, package, screenshots) 모두 package.json scripts에 있어 맞음. build는 `.ts` 밖 파일을 모두 복사해 `_locales`도 dist에 들어감

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고), ISSUE-005(권고). 작업 밖 원인 없음.

## A 2차

대상 커밋: 7c3bdf2 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 사전 밖 따옴표 안 한글(주석 아닌 줄) 0건(1f03b21은 `src/gallery/i18n.ts:19` 1건). 언어 이름은 `messages.ts`의 `language.ko`·`language.en`, `i18n.test.ts` 사전 완전성 통과.
- R2 참: 이번 차수 변경 없음, 잘못된 저장 값 → 자동(경계 값), 단위·브라우저 시험 통과.
- R3 참: 고르면 기억·다시 열림·유지, 다시 열리면 설정 패널이 열리고 언어 메뉴에 포커스, 새로고침 뒤 설정 닫힘(`language.spec.ts` 통과).
- R4 참: 영어 남은 한글 `['언어','북마크바','한국어']`뿐(`language.spec.ts`), count.found 영어 1/1 자연스러움.
- R5 참: 이번 차수 변경 없음, `manifest.test.ts` 통과.
- R6 참: `npm run check` 끝까지 통과(exit 0).
- ISSUE-001 고쳐짐: 언어 이름 사전으로(`src/gallery/messages.ts:24-26`), `LANGUAGE_CHOICES` label getter, grep 0건, 두 언어 모두 메뉴 이름 `['자동 (브라우저 언어)'|'Automatic (browser language)', '한국어', 'English']`, DESIGN 한 줄.
- ISSUE-002 고쳐짐: DESIGN에 잘못된 값·읽기 실패 → 자동, 쓰기 실패 → 전 언어로 다시 열림. 경계 값과 맞음, `i18n.ts` 주석 두 곳 실제와 맞음.
- ISSUE-003 고쳐짐: "Bookmarks: {n} of {total}", 1/1 → "Bookmarks: 1 of 1", 단위 시험 더함.
- ISSUE-004 고쳐짐: `docs/STORE.md:3` 두 `_locales`의 `appName`(manifest name `__MSG_appName__`, ko·en appName "Bookmark Tile Gallery"), `:17` 기본 언어 en 안내(`default_locale: "en"`과 맞음).
- ISSUE-005 고쳐짐: `palette.ts`가 `sessionStorage` `gallery.languageReopen` 표시, 다시 열린 페이지가 한 번 읽고 지운 뒤 `open()`·`language.focus()`. 브라우저 시험(패널 보임·포커스·값, 새로고침 뒤 닫힘), DESIGN에 적음. Windows는 확인 못 함(아래).

실행한 확인:
- 다시 읽기: `git log --oneline -6` / `git status --short` → HEAD cca2dbd, 깨끗함. `cat DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md`(기록 폴더) → 읽음. `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` / package.json scripts → 읽음. `git show 7c3bdf2:src/gallery/palette.ts | sed -n '105,260p'`, `cat vitest.config.ts; sed -n '1,80p' src/gallery/i18n.ts; sed -n '1,40p' tests/unit/i18n.test.ts` → 읽음. `git show 7c3bdf2:src/manifest.json | grep ...`, `_locales/{ko,en}` appName, `docs/STORE.md`, `docs/PRIVACY.md` 비교 → 맞음
- diff: `git diff --stat 1f03b21...7c3bdf2 && git diff 1f03b21...7c3bdf2` → 11개 파일(기록 문서 외 `docs/STORE.md`, `src/gallery/i18n.ts`, `messages.ts`, `palette.ts`, `tests/e2e/language.spec.ts`, `tests/unit/i18n.test.ts`). `git diff --name-status main...7c3bdf2` → 변경 표 파일 모두 있음(`docs/STORE.md` 포함). `git diff --stat 7c3bdf2 cca2dbd` → 기록 폴더 문서 5개만. `git grep -nP "(['\"\`])[^'\"\`]*\p{Hangul}" 7c3bdf2 -- 'src/**/*.ts' ':!src/gallery/messages.ts'` → 주석 줄만, 주석 뺀 것(`| grep -vP ':\d+:\s*(//|\*|/\*\*)'`) 7c3bdf2 0건(exit 1)·1f03b21 `src/gallery/i18n.ts:19` 1건
- 빌드·시험: `npm run build` → "built dist/". `npm run check` → exit 0, 타입 검사·단위 통과, 브라우저 `177 passed (5.5m)`. `npm test` → `Test Files 29 passed (29)`, `Tests 328 passed (328)`. `npx playwright test tests/e2e/language.spec.ts tests/e2e/palette.spec.ts` → `12 passed (15.5s)`. `npm run typecheck` → 오류 없음
- 경계 값: `ls node_modules/.bin | grep -E 'esbuild|tsx|vite-node'` → esbuild만. `node_modules/.bin/esbuild <스크래치>/probe.ts --bundle --format=esm --platform=node --outfile=<스크래치>/probe.mjs --log-level=warning && node <스크래치>/probe.mjs`. 저장 값 "EN"/"fr"/""/" en"/"en "/"null"/"undefined"/"0" → auto → auto, "ko" → ko → ko, "en" → en → en, "auto"·없음·읽기 예외·localStorage 없음 → auto → auto. 쓰기: 전에 ko, 쓰기 예외로 en → ko → ko; localStorage 없음 → 예외 없음 → 예외 없음. 영어 count.found 0/0 "Bookmarks: 0 of 0", 0/1 "Bookmarks: 0 of 1", 1/1 "Bookmarks: 1 of 1", 1/2 "Bookmarks: 1 of 2", 2/2 "Bookmarks: 2 of 2", 1234/5678 "Bookmarks: 1,234 of 5,678", 1/1234 "Bookmarks: 1 of 1,234" 모두 기대대로. 한국어 0/0 "북마크 0개 중 0개", 1/1 "북마크 1개 중 1개", 1234/5678 "북마크 5,678개 중 1,234개" 기대대로. Windows·Linux 크롬 select 방향키 동작은 그 기기가 없어 확인 못 함(macOS Playwright Chromium만)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: ISSUE-006(권고). ISSUE-001~005 확인됨. 작업 밖 원인 없음(Windows·Linux 확인은 권고 ISSUE-005에 관한 참고).
A 확인: ISSUE-006은 기록 폴더 안 DESIGN.md만 고쳐 다시 읽고 확인됨. `git diff --name-only 7c3bdf2 HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: 7c3bdf2

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
