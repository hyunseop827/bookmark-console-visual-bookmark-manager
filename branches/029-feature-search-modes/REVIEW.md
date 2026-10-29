# 029 전체 검색과 태그 검색
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
