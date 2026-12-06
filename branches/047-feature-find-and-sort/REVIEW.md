# 047 찾기와 정리 돕기
상태: A 작업

## A 1차

대상 커밋: f64099b (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `search.ts:73-96` `searchScore`, `applyFilter`의 `data-search-order` 정렬. 단위 경계 18건과 브라우저 시험에서 점수·동점·머리글 정렬 바꾼 뒤 다시 맞춤 모두 기대대로.
- R2 참: 결과 없음·공백만·조합 중 Enter → 열린 탭 0, 그냥 Enter → 첫 결과.
- R3 참: 북마크·폴더 독에 `폴더로 옮기기`, 최상위 `북마크바`는 `열기`만. 지금 폴더·자신·안의 폴더 빠짐, 경로·트리 순서, 최근 먼저.
- R4 문구상 참: 거르기·순서·대소문자 무시·↑↓ 순환·처음 첫 폴더·빈 결과 문구·빈 결과 Enter 무시·Esc·취소 시 안 옮김. Esc 동작 문제는 ISSUE-002.
- R5 참: "‘B’을(를) ‘Jazz’ 폴더로 옮겼습니다." + `되돌리기`, 되돌리면 `["음악","공부","A","B","C"]`, `gallery.recentFolders` `["6"]`, 깨진 저장값에도 정상.
- R6 거짓: ISSUE-001. 그 밖(많이 쓴 순, 5개, 시작 먼저, 대소문자 무시, 누르기, ↑↓ Enter, Tab, 없으면 숨김)은 기대대로.
- R7 참: `tag-editor.ts:79-89` 식, `find-sort.spec`·`tags.spec` 말풍선 시험 통과.
- R8 참: `gallery.css:2377-2384` 구체성이 같고 뒤에 옴, `home.spec` 새 시험 통과.
- R9 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, 규칙 문서(README·CONTRIBUTING·CHANGELOG 없음)
- diff: `git diff --name-status main...f64099b` → 18개 파일, 변경 표 모두 포함. `git diff --stat main...f64099b` → +851 −28. `git diff main...f64099b -- src docs .workflow`(잘려 저장된 파일로 읽음, 경로를 붙여 실행), `git diff main...f64099b -- tests/e2e/home.spec.ts tests/e2e/tags.spec.ts`, `tests/e2e/find-sort.spec.ts`는 파일로 읽음. 단위 시험 두 파일과 기록 폴더 diff는 읽지 않음
- 빌드·시험: `git rev-parse --short HEAD` → f64099b. `npm run check` → exit 0(단위 28개 파일 325개, 브라우저 165개 5.5m)
- 경계 값: `npx esbuild <scratchpad>/edge/unit-edge.ts --bundle --platform=node --log-level=warning | node` → searchScore 18건 기대와 같음(제목 시작 5, 사이트 1.5, 한글 인코딩 경로 1, 제목 시작+태그 5, "jazz bar" 9, "#jazz" 3, 태그 범위 jazzy 2, 한 낱말 안 맞음 0, 빈 검색어 0), folderChoices·filterChoices·readRecent·withRecent(잘못된 JSON·객체 → [], 7개 → 문자열 5개, 중복 맨 앞, rootId 없음 → []). `npx playwright test --config <scratchpad>/edge/pw.config.ts`(edge.spec 5 passed): 동점 → 정렬 순서, "a jazz" → Alpha, Jazz top, Mid, Zeta, 창 거르기 "음악" → [음악, Jazz], "JAZZ" → [Jazz], "zzz" → 빈 문구·Enter에 창 남음, 첫 폴더 ↑ → 마지막, 안쪽 폴더 북마크 → 지금 폴더 빠짐, 태그 제안 비었을 때 ["#rock","#hardrock","#lofi","#Lofi","#rockabilly"], "rock" → rock, rockabilly, hardrock, "ROC" 같음, "#roc" → 없음(ISSUE-004), 쓰는 태그 없음 → 숨김. edge2.spec 1 passed로 ISSUE-001 재현
- 실행·검증 명령: package.json 스크립트와 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고). 작업 밖 원인 없음.

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
