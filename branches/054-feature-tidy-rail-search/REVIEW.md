# 054 레일과 검색 정리
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
