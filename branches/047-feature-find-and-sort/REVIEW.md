# 047 찾기와 정리 돕기
상태: 병합 가능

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

## A 2차

대상 커밋: 610f2eb (리뷰: 서브 에이전트)

R별 판정:
- R4 참: `#move-filter` `type="text"`(index.html:148). 글을 친 채('공'·'zzz'·공백) Esc 한 번에 창이 닫히고 안 옮겨짐, 다시 열면 빈 입력란.
- R6 거짓: 제안·붙이기·Tab·Enter·`#` 무시·이미 붙은 태그 빼기는 맞으나, 대소문자만 다른 태그를 합친 뒤 순서를 철자별 개수로 정함(ISSUE-005).
- ISSUE-001 고쳐짐: submit 끝 `drawSuggestions()`(:270). 'new' Enter → "", ["#new"], ["#힙합"], 이어 ↓ Enter → 열린 채 ["#new","#힙합"].
- ISSUE-002 고쳐짐: 위 R4, DESIGN에 적힘.
- ISSUE-003 고쳐짐(보고된 증상 기준): Lofi 카드에 lofi 제안 없음(빈 칸 ["#jazz"], 'lo' []), 빈 입력란에 lofi·Lofi가 함께 안 나옴.
- ISSUE-004 고쳐짐: `#`·`##`를 떼고 거름(:187), '#roc'·'##roc'·'#OC' → ["#rock"], '#roc' Tab → #rock.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md·ISSUES.md·FIXES.md, PROJECT_CONTEXT.md 실행·검증 명령 절, package.json
- diff: `git log --oneline -5`, `git status --short` → HEAD 72ae3f9, 깨끗함. `git diff --stat f64099b...610f2eb && git diff f64099b...610f2eb` → 5개 파일 +52/-10. `git diff --name-status main...610f2eb` → 변경 표 파일 모두 포함. `git diff main...610f2eb -- src/gallery/gallery.ts | grep -n "tagCounts"`, `git show main:src/gallery/gallery.ts | grep -n "function tagCounts"` → `tagCounts`는 main에 있던 함수, 이 작업이 `suggestions`로 씀(gallery.ts:1262)
- 빌드·시험: `npm run build` → exit 0. `npm run check` → typecheck 통과, 단위 28개 파일 325개, 브라우저 164 통과·1 실패(`web-previews.spec.ts:163` "while the browser is offline, no page is fetched", `Tearing down "context" exceeded the test timeout of 30000ms`), exit 1. `npx playwright test tests/e2e/web-previews.spec.ts --repeat-each=3` → 12개 통과. `npm run test:e2e`(다시) → 165개 통과, exit 0. 이 작업이 건드리지 않은 시험의 브라우저 닫기 시간 초과로, 다시 나오지 않아 일시적 실패로 봄
- 경계 값: `…/node_modules/.bin/playwright test --config pw.config.mjs boundary.spec.ts`(scratchpad/e2e, 4개 통과). 1) 'new' Enter → "", ["#힙합"](맞음), ↓ Enter → ["#new","#힙합"] 열림(맞음), 26자 Enter → 남음·제안 []·숨김(맞음), 빈 칸 Enter → 닫힘(맞음), '#' → ["#힙합","#new"](맞음), '#' Enter → 정하지 않음, "" 칩 [] 열린 채(main과 같은 submit 경로). 2) '공'/'zzz'/'   ' Esc → 닫힘·안 옮김, 다시 열기 → ""(맞음). 3) lofi 2·Lofi 2·jazz 3, 빈 카드 → 기대 ["#lofi", "#jazz"] → ["#jazz","#lofi"](틀림), 'LO' → ["#lofi"], Tab → ["#lofi"]·["#jazz"](맞음), Lofi 카드 빈 칸 ["#jazz"]·'lo' [](맞음). 4) '#roc'/'##roc'/'#OC' → ["#rock"], '#zz' → [], '#' → ["#pop","#rock"], '#roc' Tab → #rock, '#po' Enter → ["#rock","#po"]·["#pop"](모두 맞음)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: ISSUE-005(차단). ISSUE-001~004 확인됨. 작업 밖 원인 없음(web-previews 일시 실패는 다시 나오지 않음).

## A 3차

대상 커밋: b9f6634 (리뷰: 서브 에이전트)

R별 판정:
- R6 참: `gallery.ts:713-726` `suggestedTags`가 `tagCounts`를 `fold` 열쇠로 묶어 횟수를 더하고, 처음 넣는 철자가 가장 많이 쓴 철자, 합친 횟수로 다시 정렬해 `suggestions: suggestedTags()`(`:1277`)로 넘김. 편집기는 붙은 태그를 대소문자 없이 빼고 `#`를 떼고 거름(`tag-editor.ts:177-191`). `find-sort.spec` 새 확인 통과.
- R9 참: 전체 시험 통과(나머지 R은 볼 것이 아니어서 다시 판정하지 않음, 바뀐 소스는 `suggestedTags`와 `fold` import뿐).
- ISSUE-005 고쳐짐: E1(lofi 2 + Lofi 2, jazz 3) → `["#lofi","#jazz"]`(고치기 전 `["#jazz","#lofi"]`), E2·E3·E5도 기대대로, DESIGN·IMPLEMENTATION·FIXES 맞음, 변경 표 파일 모두 diff에 있음.

실행한 확인:
- 다시 읽기: `ls branches/047-feature-find-and-sort/ && git log --oneline -6 && git status --short` → 문서 5개, HEAD b6fa184, 깨끗함. `cat DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md` → 읽음
- diff: `git diff 610f2eb...b9f6634 --stat && git diff 610f2eb...b9f6634` → 7개 파일 +99 −6(gallery.ts +19 −2, find-sort.spec.ts +12 −1, 나머지 기록). `git diff --name-status main...b9f6634` → 20개 항목, 변경 표와 맞음. `git rev-parse --short HEAD` → b6fa184, `git diff b9f6634 HEAD --stat` → 기록 폴더 3개만
- 빌드·시험: `npm run check` → exit 0(단위 28개 파일 325개, 브라우저 165개 4.2m)
- 경계 값: `npx playwright test --config <scratchpad>/edge/pw.config.ts`(첫 실행은 `__dirname` 오류, `testDir` 절대 경로로 다시 → 3 passed). E1 lofi×2·Lofi×2·jazz×3 → lofi 먼저 → `["#lofi","#jazz"]`. E4 "LO" → `["#lofi"]`. E4b "#lo" → `["#lofi"]`. E2 Lofi×3·lofi×1·jazz×3 → `["#Lofi","#jazz"]`. E3 LOFI가 붙은 카드 → `["#jazz"]`. E3b 다른 카드 → `["#Lofi","#jazz"]`. E5 a1~a5 각 2·zed·ZED·Zed 각 1 → `["#zed","#a1","#a2","#a3","#a4"]`. E5b a1~a5가 붙은 카드 → `["#zed"]`. 모두 기대와 같음(같은 횟수 철자 중 보이는 철자는 tagCounts 이름 순)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-005 확인됨. 작업 밖 원인 없음.
A 확인: `git diff --name-only b9f6634 HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: b9f6634

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
