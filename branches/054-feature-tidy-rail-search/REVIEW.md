# 054 레일과 검색 정리
상태: 병합 가능

## 서브 에이전트 1차

대상 커밋: 6b2534b (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `allFolders`가 북마크바를 뺌(gallery.ts:363). 경계 값 e2e에서 폴더 카테고리 ["음악","재즈","기타 북마크","x"], 북마크바 없음. home.spec 통과.
- R2 참: `flattenBookmarks`의 barId(bookmarks.ts:23,35), 독 경로는 북마크바에서 멈춤(gallery.ts:214). 바로 안 북마크 folderPath [], 카드 아래 글 "a.example", 독 경로 숨김. 북마크바 안 폴더 ["음악","재즈"], 독 "음악". 기타 북마크 안 "c.example · 기타 북마크", 독 "기타 북마크 › x".
- R3 참: move-picker.ts:43-47. 선택지 ["|맨 위","|음악","음악|재즈","|기타 북마크"], 영어 "Top level". find-sort.spec 통과.
- R4 참: 전체·폴더·태그 없음·중복·태그 칩·검색 모두 `#section-crumb` 0개, 제목과 개수만.
- R5 참: 범위 단추 없음, 자리표시 글 ko "제목·주소·#태그 검색", en "Search titles, addresses, #tags". `#` 낱말은 태그에서만(단위·e2e).
- R6 참: 칩 누르면 "#fi" 들어가고 aria-pressed true, 다시 누르면 "".
- R7 참: `gallery.searchMode`를 "tags"·"garbage"·""로 넣고 다시 열어도 "작업"으로 제목이 찾아짐. 저장값은 읽지도 지우지도 않음.
- R8 참: folders.spec·shortcuts.spec 통과, 사전 짝 맞음(i18n.test).
- R9 참: build exit 0, `npm run check` exit 0.

실행한 확인:
- 다시 읽기: `cat branches/054-feature-tidy-rail-search/DESIGN.md`, `cat .../IMPLEMENTATION.md`, `cat .workflow/PROJECT_CONTEXT.md; ls docs; ls *.md; cat package.json` → 읽음, §17 명령이 package.json scripts와 맞음
- diff: `git diff --name-status main...6b2534b && git diff --stat main...6b2534b` → 24개 파일(M 21, A 3), +293/-339, 변경 표 21개 파일 모두 있음. `git diff main...6b2534b -- src/`, `git diff main...6b2534b -- tests/ docs/`, `git diff main...6b2534b > .../full.diff` → 1338줄 모두 읽음
- 빌드·시험: `npm run build` → exit 0. `npm run check` → exit 0(tsc 통과, vitest 29개 파일·328개 통과, Playwright 177 passed (4.8m))
- 경계 값: 단위(esbuild 번들) — flatten([])→[], 북마크바 › A→[], 북마크바 › 음악 › 재즈 › B→["음악","재즈"], 북마크바 안 사용자 폴더 "북마크바" › E→["북마크바"], 기타·모바일 북마크 이름 유지, displayMeta(file:, [])→"", folderChoices(기타 안 C·음악 폴더·재즈 안 B·영어·rootId undefined) 기대대로, "북마크바" 검색→false, "#"·"   "→true, "##힙합"→태그 낱말 힙합, isTagQuery("c#","#c#")→true, 10000자→false 오류 없음, "0"·"-1"·"1.5"→true. e2e — crumb 0개, "북마크바" 검색→빈 결과 글, "#"·"   "→모두 보임, "#없음"→빈 결과 글·단추 0개, 폴더 창 경로 "기타 북마크 › x", D를 맨 위로 옮김→부모 '1'·알림 "‘D’을(를) 맨 위로 옮겼습니다."·되돌리기, 영어 선택지·알림·빈 결과, 칩, searchMode 저장값 3종 → 모두 위 기대대로
- 실행·검증 명령: §17과 package.json scripts·scripts/ 파일 대조 → 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## 서브 에이전트 2차

대상 커밋: 8278f01 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 6b2534b...8278f01 사이에 `src/` 변경 없음(문서 4개와 find-sort.spec만). home.spec 폴더 카테고리 시험 통과.
- R2 참: 소스 변경 없음, bookmarks.test·home.spec·cards.spec 통과.
- R3 참: 옮기기 창 선택지 `[맨 위,""],[음악,""],[재즈,"음악"],[북마크바(사용자 폴더),""],[기타 북마크,""]`, 영어 `Top level`(move-picker.test:29, find-sort.spec:84-89).
- R4 참: 소스 변경 없음, home.spec·language.spec 통과.
- R5 참: 범위 단추 0개, 이전 저장값 `tags`에서 `O`→O, `#O`→0개와 빈 결과 글, `공부`→폴더 안 C. tags.spec:830 통과.
- R6 참: 소스 변경 없음, tags.spec 칩 시험 통과.
- R7 참: `gallery.searchMode=tags`로 다시 열어도 R5대로, 저장값은 그대로(읽지도 지우지도 않음). tags.spec:881 통과.
- R8 참: 맨 위 알림 `‘C’을(를) 맨 위로 옮겼습니다.`와 되돌리기(공부로 돌아오고 "되돌렸습니다."), 영어 `Moved “C” to the top level.`와 Undo("Undone."), 폴더도 같음. 되돌리기 코드는 main과 같음(gallery.ts:1439-1446). folders·shortcuts·find-sort.spec 통과.
- R9 참: `npm run build` 성공, `npm run check` exit 0.

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): DESIGN.md:37(설계와 이유), :28(R8 알림 글·되돌리기), :59(검증 방법)에 더함, find-sort.spec:116-122가 부모와 알림 확인, 변경 표 갱신. 구현과 설계가 맞음.
- ISSUE-002 고쳐짐(예): PRIVACY.md:15·:47에서 검색 범위를 빼고 언어를 더함, HANDOFF.md:8 바뀜, 변경 표에 PRIVACY.md. 저장소 전체 검색에서 남은 것은 시험의 "없음"·"이전 저장값" 확인, HANDOFF:18의 054 설명, DECISIONS의 지난 결정 기록뿐.

실행한 확인:
- 다시 읽기: `ls branches/054-feature-tidy-rail-search/ && git log --oneline -5 && git status --short` → 문서 5개, HEAD 4a47cfd, 깨끗함. Read DESIGN·IMPLEMENTATION·ISSUES·FIXES
- diff: `git diff 6b2534b...8278f01 --stat && git diff 6b2534b...8278f01` → 5개 파일, +17/-7. `git diff --name-status main...8278f01` → 25개, 변경 표 파일 모두 있음
- 빌드·시험: `npm run build 2>&1 | tail -15` → `built dist/`. `npm run check > …/check.log 2>&1; echo "exit=$?"` → exit=0, 단위 29파일·328개 통과, `177 passed (4.9m)`, 타입 오류 없음
- 경계 값: e2e — 공부 안 C의 옮기기 창(한) → 위 선택지(일치), C를 맨 위로 → 부모 1·알림·되돌리기(일치), 되돌리기 → 공부로·"되돌렸습니다."(일치), B를 사용자 폴더 `북마크바`로 → `‘B’을(를) ‘북마크바’ 폴더로 옮겼습니다.`(일치), B를 기타 북마크로 → 폴더 이름 알림(일치), 폴더 음악을 맨 위로 → 부모 1·알림·되돌리기(일치), 영어 선택지·알림·Undo(일치), `gallery.searchMode=tags` 뒤 `O`·`#O`·`공부`·저장값·단추 0개(일치)
- 실행·검증 명령: `grep -n -A 20 '실행·검증 명령' .workflow/PROJECT_CONTEXT.md | head -40; cat package.json | head -40` → 빌드 `npm run build`, 전체 확인 `npm run check`로 맞음

발행한 ISSUE: 없음
A 확인: `git diff --name-only 8278f01 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: 8278f01

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
