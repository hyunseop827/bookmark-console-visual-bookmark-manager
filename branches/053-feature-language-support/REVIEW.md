# 053 한국어와 영어
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
