# 029 전체 검색과 태그 검색
상태: 병합 가능

## A 1차

- 대상 커밋: 1c5446e (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `#search-modes` radiogroup `검색 범위`, `전체` 처음 체크(index.html:317-320), `localStorage` `gallery.searchMode`, 저장소 예외 catch, 다시 열어도 `태그`(e2e), 잘못된 값·`'ALL'`은 `all`. 방향키는 ISSUE-002.
  - R2 참: `matchesSearch` all이 제목·url·decodeURI(url)·host·폴더·태그, fold 비교(search.ts:384-391). 예약 문자 인코딩은 ISSUE-001.
  - R3 참: 007과 같은 식, NFD 포함 단위 시험 통과.
  - R4 참: `#` 낱말은 태그에서만, e2e `#작업` 결과 없음.
  - R5 참: 안내 글·결과 없음 문구가 R5와 같음(e2e).
  - R6 참: 칩 누르면 `태그`, 다시 누르면 지움, 눌림은 isTagQuery, `전체` 칩 그대로.
  - R7 참: `searching`은 parseSearch, 끌기·검색 화면 e2e 통과.
  - R8 참: `npm run check` 종료 0.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...1c5446e` → 14개, 변경 표 11개 모두 있음. `git diff main...1c5446e -- . ':!branches' ':!tests/e2e'`, `git diff main...1c5446e -- tests/e2e`, `git diff main...1c5446e > <scratchpad>/full.diff`(755줄). `grep -rn "parseQuery\|matchesTags" src tests scripts` → 없음.
  - 빌드·시험: `npm run check` → typecheck 통과, 18 files·250 passed, 브라우저 89 passed (2.8m), EXIT 0.
  - 경계 값: `npx esbuild src/gallery/search.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/search.mjs` 뒤 `node <scratchpad>/edge.mjs`, `node -e …`. 인코딩된 한글 주소·"한" → true → true. `a%20b`·"a b" → true → true. 깨진 `%ZZ`·"한" → false → false. "0"/v0, "-1"/a-1 → true → true. "1.5" all → true → true, tags → false → false. 빈 값·공백 → 모두 → true. 5001자/5000자 → false → false. NFD 제목·주소 → true → true. "MUSIC"·host → true → true. "a b"(제목·폴더) → true → true. "##힙합" → true → true. "#힙합" 제목만 → false → false. "#"만 → 0개 → 0. isTagQuery "lo fi"+"#lo #fi" → true → true, "#lo fi" → false → false, "Lo Fi"+tags "lo fi" → true → true, "c#" → true → true. 태그 c# all "c#" → true → true. "힙합,작업" → true → true. isSearchMode("ALL") → false → false. 빈 제목 host "x.ex" → true → true. "한/글" vs `%ED%95%9C%2F%EA%B8%80` → true → false(ISSUE-001). "a&b" vs `?q=a%26b` → true → false(ISSUE-001). "힙합" vs 인코딩 쿼리 → true → true.
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고)

## A 2차

- 대상 커밋: b5754a8 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 1c5446e, ISSUE-001·002)
  - ISSUE-001 고쳐짐(예): search.ts:45 decodeURIComponent, search.test.ts:73-76 통과, DESIGN R2 문구.
  - ISSUE-002 고쳐짐(예): showSearchMode tabindex 0/-1, moveSearchMode 방향키 순환, radiogroup keydown, e2e tags.spec.ts:867-876.
  - R1 참(gallery.ts:244-253, :951-960, :1093), R2 참(search.ts:42-49), R8 참. R3~R7 이번 diff와 무관(전체 시험 통과).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 1c5446e...b5754a8 --stat`, `git diff 1c5446e...b5754a8` → 7개 파일. `git diff --name-status b5754a8 HEAD` → 기록 폴더만. `git status --short` → 깨끗함.
  - 빌드·시험: `npm run build` → built dist/. `npm run check`(두 번) → tsc 통과, 18 files·251 passed, 브라우저 89 passed (2.5m).
  - 경계 값: esbuild로 묶은 search.ts. `%ED%95%9C%2F%EA%B8%80`·"한/글" → true → true. `a%26b`·"a&b", `a%3Db`·"a=b", `a%23b`·"a#b", `a%2Bb`·"a+b" → true → true. `%2Fpath`·"%2fpath" → true → true. 풀 수 없는 `%ZZ`·"한" → false → false, "%zz" → true → true. `%25ED`·"%ed" → true → true. 빈 주소·빈 검색어 → true → true. 키보드(`npx playwright test -c <scratchpad>/e2e/pw.config.ts`): 검색창 Tab → 고른 쪽 → all·tabindex 0/-1. 한 번 더 Tab → 묶음 밖 → new-folder. 전체 ArrowLeft → 태그 → tags·저장·안내 글. 태그 ArrowDown → 전체 → all. 전체 ArrowUp → 태그 → tags. Shift+Tab·Tab → search·tags. Space·Enter·Home → 정하지 않음 → 그대로. 새로 고침 → 기억 → tags. 검색창 안 ArrowRight → 범위 안 바뀜 → 그대로.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only b5754a8 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: b5754a8

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
