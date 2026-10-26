# 011 태그 25자 상한과 말풍선 안내, 넘친 태그 정리
상태: 병합 가능

## A 1차

대상 커밋: 9832bc0 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 칩 9개에서 "p q " → p만 칩(10개), q 지워짐, 10개 말풍선. 칩 10개에서 Enter·스페이스·쉼표도 입력란 비움·말풍선(기존 e2e). 대소문자만 다른 중복(T0)은 말풍선 없이 지워짐. `src/gallery/tag-editor.ts:125-135`
- R2 참: `#`+26자 친 그대로 남고 25자 말풍선, `#`+이모지 25개 칩, 한 자 지우면 칩, 붙여넣기는 짧은 낱말만 칩, 칩 10개에 "긴 낱말 + extra" → 25자 안내
- R3 참: Escape로 닫으면 긴 낱말 둘 버리고 칩 10개만 저장, 칩 8개에서 "n1 LONG n2 n3" 뒤 밖 누름 → [..t7, n1, n2]만 저장
- R4 참: 말풍선이 상자 위·카드 안, `role=status`, 3초 뒤 사라짐, 붉은 테두리·흔들림, 움직임 줄이기면 animation none, 옛 안내 줄 삭제(`gallery.css:283-330, 445-447`). 떠 있는 동안 상자가 커지는 경우는 ISSUE-001
- R5 참: `normalizeTags` 25자 초과 삭제·앞 10개(`metadata-store.ts:71-90`), `applySnapshot` 정리·dirty·저장(`:211-230`). 갤러리 연 상태에서 옛 형식(13개, 40자 1개)을 storage.sync에 직접 쓰자 칩 10개, manifest r이 'oldpc'에서 새 리비전으로, 저장값 r0~r9. 로컬 미저장 편집 유지는 단위 시험
- R6 참: 기존 e2e(tags, rename 포함) 45개 통과
- R7 참: `npm run check` 종료 코드 0

실행한 확인:
- 다시 읽기: 작업 트리의 DESIGN.md·IMPLEMENTATION.md, `docs/DECISIONS.md`(011 기록이 실제 동작과 맞음), `.workflow/PROJECT_CONTEXT.md` 17절, package.json
- diff: `git diff --stat main...9832bc0` → 11개 파일, +456 -115. `git diff --name-status main...9832bc0` → A 기록 3개, M docs/DECISIONS.md·src/gallery/gallery.css·src/gallery/tag-editor.ts·src/gallery/tags.ts·src/storage/metadata-store.ts·tests/e2e/tags.spec.ts·tests/unit/metadata-store.test.ts·tests/unit/tags.test.ts, 변경 표 8개 파일 모두 있음. `git diff main...9832bc0`는 경로 없이 실행하지 않고 `-- src docs`, `-- tests/e2e/tags.spec.ts`, `-- tests/unit`로 나눠 읽음
- 빌드·시험: `npm run check` → typecheck 통과, vitest 10 files / 158 tests passed, build 뒤 playwright 45 passed (1.2m), exit=0
- 경계 값: `npx esbuild <scratch>/entry.ts --bundle --format=esm --platform=node --outfile=<scratch>/lib.mjs` 뒤 `node <scratch>/b.mjs` → 'a'×25 유지, 'a'×26 삭제, 😀×25 유지·×26 삭제, NFD e+◌́ ×25 → NFC 25자 유지, 앞뒤 zero-width+'a'×25 유지, tagOfWord('#') → '', tagOfWord('##abc') → 'abc', tagOfWord('#'+25자) → 25자, tagWords('# , ##  a') → ['a'], normalizeTags([]) → [], 11개 → 10, ['A','a',t0..t10] → A, t0..t8, 긴 것+10개 → 10 모두 기대대로. `npx playwright test --config <scratch>/e2e/pw.config.ts`(첫 실행 import 오류로 실패, 경로 고쳐 다시 실행. 이전 세션이 scratch에 남긴 다른 spec도 함께 돌아 2개 실패, 판단에 안 씀), `npx playwright test --config <scratch>/e2e/pw.config.ts reflow` → 칩 10개+붙여넣기 "x y z"(정하지 않음) → x·y 지워짐·말풍선, z는 치는 중 글자로 남음(009 붙여넣기 규칙과 같음), 이어 Enter → z 지워짐 / 긴 낱말 남은 채 Enter → 닫히지 않고 남음 / "# " → 칩 늘지 않음. (<scratch> = 세션 scratchpad)
- 실행·검증 명령: 17절의 build·typecheck·test·test:e2e·check가 package.json scripts와 맞음

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고)

## A 2차

대상 커밋: f390cac (리뷰: 서브 에이전트)

R별 판정:
- R4 참: 칩 변경은 모두 `setTags`를 거치고(`src/gallery/tag-editor.ts:138` addWords, `:198` Backspace 두 번, `:211` ×) `setTags`가 `drawChips()` 뒤 `placeBubble()`(`:122-124`). 경계 값에서 상자 높이가 바뀌어도 간격 14.42px 그대로, 3초 뒤 사라짐
- R5 참: 저장 예약은 `this.dirty.size > 0 && (!wasReady || cleaned)`일 때만(`src/storage/metadata-store.ts:217-233`). 처음 불러올 때·정리했을 때 저장, 정리할 것 없는 받기는 저장을 미루지 않고 quota 상태에서 다시 시도하지 않음. 정리 동작 그대로
- R1·R2·R3·R6: 이번 diff에서 바뀐 곳 없음, 기존 e2e 45개 통과
- R7 참: `npm run check` 종료 코드 0
- ISSUE-001 고쳐짐(예): `placeBubble`로 빼고 `setTags`에서도 부름, 자체 e2e에서 Backspace로 줄일 때·경고 없이 칩 붙여 늘릴 때·×로 줄일 때 간격 그대로, DESIGN.md·IMPLEMENTATION.md 반영
- ISSUE-002 고쳐짐(예): 조건 `!wasReady || cleaned`, 이유는 DESIGN.md, 변경은 IMPLEMENTATION.md, 단위 시험 `tests/unit/metadata-store.test.ts:351-360`, quota 상태 자체 시험으로 확인

실행한 확인:
- 다시 읽기: `ls branches/011-feature-tag-limits-bubble/ && cat .../DESIGN.md .../IMPLEMENTATION.md .../ISSUES.md .../FIXES.md`, `sed -n 40,180p src/gallery/tag-editor.ts`, `grep -n "scheduleSave..." src/storage/metadata-store.ts`, `grep -n "setTags(\|drawChips()" src/gallery/tag-editor.ts`, `sed -n 260,296p src/storage/metadata-store.ts`, `git rev-parse --short HEAD && git status --short` → 662c1dc·깨끗, `git diff --stat f390cac 662c1dc` → 기록 폴더 FIXES.md·ISSUES.md만, `cat playwright.config.*; sed -n 1,80p tests/e2e/tags.spec.ts; sed -n 660,700p tests/e2e/tags.spec.ts`, `cat vitest.config.ts; sed -n 1,80p tests/unit/helpers/fake-sync-area.ts`, `sed -n 1,60p tests/unit/metadata-store.test.ts`, `grep -n "old data|opening old|cleans" -A16 tests/unit/metadata-store.test.ts` → 읽음
- diff: `git diff 9832bc0...f390cac --stat` → 8개 파일 +92 -9(기록 4개, tag-editor.ts, metadata-store.ts, tags.spec.ts, metadata-store.test.ts), `git diff 9832bc0...f390cac` → 경로 없이 읽음
- 빌드·시험: `npm run check` → exit=0, typecheck 통과, vitest 10 files / 159 tests passed, playwright 45 passed (1.2m)
- 경계 값: `npx playwright test --config <scratch>/rr/pw.config.ts`(앞 4번은 config import 오류로 실행 안 됨, import 없는 객체로 바꾼 5번째 1 passed) → 26자로 경고, 칩 8개 상자 82.4px → 간격 14.42px / 경고 없이 Backspace로 1개(상자 33px) → 14.42px, 말풍선 y 145→195 / 경고 없이 "p q r s t u v "로 8개 → 14.42px / × 6번으로 2개 → 14.42px / 3.2초 → hidden true. `npx vitest run --config <scratch>/rr/vt.config.ts`, `... --silent=false --reporter=verbose`, `... -t "first open"`(처음엔 items 인코딩 잘못이라 2·4번 결과 안 씀, 고친 뒤 4 passed) → quota로 로컬 편집 남은 상태에서 정리할 것 없는 받기 → 오류 1번뿐·set 0회·A=['local']·B=['remote'] / 로컬 편집 대기 중 정리 필요한 받기(26자+'ok') → set 1회, 다시 열면 A=['local']·B=['ok']·isSaved true / 로컬 편집 없이 정리할 것 없는 받기 → set 0회 / 처음 열 때 옛 데이터(26자 1개+11개) → set 1회, C=t0..t9. (<scratch> = 세션 scratchpad)
- 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md` → 읽음(볼 것 아님)

발행한 ISSUE: ISSUE-003(권고)

## A 3차

대상 커밋: 0f8a011 (리뷰: 서브 에이전트)

R별 판정:
- R1~R3, R5, R6 참: f390cac...0f8a011은 시험 파일과 기록 문서만 바꿨고 소스 변경 없음, 전체 시험 통과
- R4 참: 말풍선이 떠 있는 동안 상자가 커지고 줄 때 위치 맞춤을 e2e가 검증하고 돌연변이 시험에서도 잡음
- R7 참: `npm run check` 통과
- ISSUE-003 고쳐짐(예): `tests/e2e/tags.spec.ts:702-713`은 26자 경고를 처음 한 번만 띄우고 칩 8개 붙인 뒤 Backspace 두 번씩 7회로 7개를 지워, 말풍선이 보이는지·상자가 줄었는지·`lowered.y > moved.y`·간격 0 이상 20 미만을 잼. 칩이 늘 때만 `placeBubble()`를 부르는 돌연변이에서 711행 실패(Expected > 145.436…, Received 145.436…)

실행한 확인:
- 다시 읽기: 작업 트리의 DESIGN.md·IMPLEMENTATION.md·ISSUES.md·FIXES.md(ISSUE-003 수정됨, 커밋 0f8a011, d11f889에서 커밋)
- diff: `git diff f390cac...0f8a011` → tags.spec.ts 줄어드는 부분 시험 바꿈, FIXES.md(ISSUE-001·002) 추가, ISSUES.md ISSUE-001·002 수정됨, IMPLEMENTATION.md tags.spec.ts 줄 문구. `git diff --name-status f390cac...0f8a011` → A FIXES.md, M IMPLEMENTATION.md·ISSUES.md·tests/e2e/tags.spec.ts
- 빌드·시험: `npm run build` → `built dist/`, `npm run check` → `tsc --noEmit` 통과, 단위 10 files / 159 tests 통과, e2e 45 passed (1.2m)
- 경계 값: `sed -i '' '844s/.*/    const grew = next.length > tags.length; tags = next;/; 847s/.*/    if (grew) placeBubble();/' dist/gallery/gallery.js && npx playwright test tests/e2e/tags.spec.ts -g "warning bubble shows above"` → 1 failed(711행), `npm run build` → `built dist/`(되돌림), `npx playwright test tests/e2e/tags.spec.ts -g "warning bubble shows above"` 3회 → 매번 1 passed (1.5s), `git status --short` → 비어 있음. 경고 1회 뒤 칩 8개 붙이고 7개 지움 → 말풍선 보이고 상자 바로 위로 내려옴 → 통과
- 실행·검증 명령: 볼 것 아님
- A 확인: `git diff --name-only 0f8a011 HEAD -- . ':!branches/'` → 비어 있음

발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 0f8a011

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
