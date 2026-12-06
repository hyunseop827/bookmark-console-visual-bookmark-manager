# 050 상단 정보와 레일 정리
상태: A 작업

## A 1차

대상 커밋: c61dfcf (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `#count` 늘 "북마크 N개", 찾은 수 `#section-count`, 알림 "북마크 N개 중 M개"(applyFilter), `.home-status` 한 판, `tabular-nums`. 경계 값에서 `#count` 그대로, 상태 줄 x·폭 같음.
- R2 참: `CATEGORIES` 네 개(`rail.ts:9-14`), 정렬 메뉴 '최근 추가' 남음(`sort.ts:8`), `newestFirst`·`RECENT_COUNT`·`'recent'` 카테고리 참조 없음, 카테고리 저장 코드 없음.
- R3 거짓: 칩 폭 1440·1001·721·720px 112px, 400·300px 56px, title `#이름 (개수)`, 화살표 x 그대로. 이모지 태그가 드나들 때 화살표 y 108↔113(ISSUE-001).
- R4 거짓(문서와 다름): 타일 아래 빈 곳·구역 제목·시계 누르면 풀림, 폴더 창 목록 빈 곳 풀림·창 열린 채, 독·정렬 메뉴·레일 빈 곳·폴더 창 제목 줄은 그대로. 키 안내를 눌러도 풀림(ISSUE-002).
- R5 참: 숫자는 `.home-status` 안, 독에 `.dock-stats` 없음, 새 폴더 4→5·새 태그 0→1 바로 바뀜(`showStats`가 `renderTagBar` 안, `render`·`refreshTags`에서 불림).
- R6 참: `--panel-bg` 라이트 0.96·다크 0.95(`gallery.css:18`, `:66`), `.dock`(`:983`)·`#folder-window`(`:1895`)·`.home-status`에 쓰이고 `backdrop-filter` 지움, 새 시험 통과.
- R7 참: `npm run check` 종료 코드 0(단위 28파일 324개, 브라우저 172개).

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN·IMPLEMENTATION, §17과 package.json(일치), README-workflow.md(작업 방식 문서), CHANGELOG 없음
- diff: `git diff --name-status main...c61dfcf` → 16개 파일, 변경 표 모두 포함. `git diff main...c61dfcf -- src tests`, `git diff main...c61dfcf -- docs .workflow`, `git diff main...c61dfcf | wc -l` → 920줄 16 files +372/-147(나머지는 branches/ 기록, 작업 트리와 같음). grep으로 남은 참조(정렬의 'recent'뿐), `.key-legend` `pointer-events: none`(`gallery.css:1204`) 확인
- 빌드·시험: `git rev-parse HEAD` → c61dfcf, 깨끗함. `npm run check > …/check.log` → exit 0, Vitest 28 passed 324, Playwright 172 passed(4.6m)
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs` → 6 passed(이전 세션 wrap.spec.ts 함께, 무관), `… edge2` → 3 passed 1 failed(시험 쪽 문제, 키 안내 locator 누르기 시간 초과), 고쳐 다시 → 2 passed. R1: 빈 라이브러리 'a' → "북마크 0개"·폭 그대로·알림 "북마크 0개 중 0개". 공백 → 그대로·알림 없음·section-count 4. 'zzzz-nothing'·'#없는태그' → 그대로·section-count 0·결과 없음 알림. 'B' → 그대로·3·"북마크 4개 중 3개". 1200개에서 'n1'·'n11'·'n1199'·'zz' → "북마크 1,200개" 그대로·311·111·1·0. R4: 레일 빈 곳 → 그대로. 키 안내 → 기대 그대로 → 풀림(ISSUE-002). 오른쪽·가운데 버튼·Ctrl → 정하지 않음, 그대로. 시계 → 풀림. 구역 제목 → 풀림. 폴더 창 제목 줄 → 그대로. 폴더 창 목록 빈 곳 → 풀림·창 열린 채. 폴더 창 모서리 → 풀림. R3: 한글·영문 태그 6번 넘김 → x·y 그대로·112px. 이모지 태그 섞어 6번 → x 그대로·y 113↔108·레일 높이 61↔56·구역 제목 y 171↔166(ISSUE-001). 36자 영문 태그는 칩으로 안 나옴(기존 길이 제한). 1440·1001·721·720px → 112px, 400px → 56px·넘침 없음, 300·340px → 56px·scrollWidth 342(ISSUE-003). R5: 새 폴더 4→5, 새 태그 0→1·저장 0%, 독 숫자 없음
- 실행·검증 명령: §17 명령 모두 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고). 작업 밖 원인 없음(main 비교는 checkout 금지로 안 함, 실제 크롬 대신 Playwright Chromium).

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
