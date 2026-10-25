# 007 태그 붙이기와 태그 검색
상태: 병합 가능

## A 1차

대상 커밋: 4c19166 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `createCard`가 모든 카드에 `.card-tags-edit`(`#`, `태그 편집: <제목>`), `inline-edit.ts`가 입력란을 열고 전부 선택, e2e(북마클릿 포함) 통과
- R2 참: `parseTagInput`이 `, ， 、 \n`으로 나누고 앞 `#` 빼고 `normalizeTags`, 같으면 commit이 저장 안 함, 경계 값 맞음
- R3 참: 태그가 없으면 `.card-tags` 없음, 비우면 칩 0개
- R4 참: `keysByUrl`(`urlKey`)·`store.setTags`, 공유·새로 고침·storage.sync e2e 통과
- R5 참: 북마크 0개 경우만 ISSUE-002
- R6 거짓: 공백이 든 태그에서 깨짐(ISSUE-001), 정렬·숨김·한 낱말 칩은 맞음
- R7 참: 편집 중 `renderPending`으로 미뤘다 `end`에서 그림, `render`가 `applyFilter` 다시 부름, 원격 반영 e2e 통과
- R8 참: `checkUsage`·`onStoreError`·`#storage-warning`, 공간 경고 e2e 통과
- R9 참: `visibilitychange`(hidden)·`pagehide`에서 `store.flush()`(코드로 확인, 따로 다룬 e2e 없음)
- R10 참: `rename.spec.ts` 전부·입력기 조합 시험 통과
- R11 참: `getBytesInUse(null) - getBytesInUse(ownKeys)`, `QUOTA_BYTES` 거부는 재시도 없이 `quota`(`QUOTA_BYTES_PER_ITEM`·`WRITE_OPERATIONS` 제외), 단위 시험 통과
- R12 참: `npm run check` 종료 코드 0

실행한 확인:
- 다시 읽기: DESIGN.md(R 12개), IMPLEMENTATION.md(변경 표 12개 경로), README-workflow.md(규칙 문서 아님), `.workflow/PROJECT_CONTEXT.md` §17, `package.json`, `playwright.config.ts`, `tests/e2e/tags.spec.ts` 일부, `tests/e2e/fixtures.ts`, `src/storage/metadata-store.ts`
- diff: `git diff --name-status main...4c19166` 13개(변경 표 파일 모두, REVIEW.md 포함) / `git diff main...4c19166 --stat` 13개 +900 −178 / `git diff main...4c19166` 전체 읽음 / `git diff main...4c19166 -- src/` 소스 따로
- 빌드·시험: `npm run check` 종료 코드 0, 타입 검사 통과, 단위 10파일 149개 통과, Playwright 32개 통과
- 경계 값: `npx esbuild src/gallery/tags.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/tags.mjs --log-level=warning` 뒤 `node <scratchpad>/edge.mjs`: `"#힙합, lofi ,  #재즈"` → [힙합,lofi,재즈] → 같음 / `""`·`"   "`·`"#"`·`",,,"` → [] → [] / `"a\nb"` → [a,b] → 같음 / `"a，b、c"` → [a,b,c] → 같음 / `"C#, ##x"` → [C#, x] → 같음 / `" # 힙합"` → [힙합] → 같음 / `"Lofi, lofi, LOFI"` → [Lofi] → 같음 / `"lo   fi"` → [lo fi] → 같음 / NFD é → NFC → NFC / 51자 → 50자 → 50 / ZWSP 섞인 태그 → 지워짐 → [a,b] / `"123, -1, 0.5"` → 문자열 → 같음 / 검색어 `""`·`"#"` → 낱말 없음 → [] / `"  #힙합  LoFi,재즈 "` → [힙합,lofi,재즈] → 같음 / [힙합클래식]에 `힙` → true → true / [Hiphop]에 `HIP` → true → true / [힙합]에 `힙합 lofi` → false → false / [힙합,lofi]에 `힙합 lofi` → true → true / []에 `""` → true → true / []에 `a` → false → false / [é]에 NFD é → true → true / [C#]에 `#c#` → true → true. `npx playwright test --config <scratchpad>/e2e/pw.config.ts`(처음엔 config 문제로 실패, 다시 실행하자 예전 임시 spec도 돌아 판정에 안 씀) 뒤 `npx playwright test --config <scratchpad>/e2e/pw.config.ts edge.spec` 1개 통과: 태그 목록 → 많이 쓰인 순·이름순 → `#fi 1, #lo 1, #lo fi 1, #힙합 1` / `#lo fi` 칩 → 검색란 `lo fi`·pressed=true → `lo fi`·pressed=false·`북마크 3개 중 2개`(A, B)(ISSUE-001, ISSUE-003) / `#lo fi` 다시 → 검색 지움 → `lo fi` 그대로(ISSUE-001) / `#힙합` 칩 → pressed=true → true, 다시 → `""` → `""` / 검색 `#` → 모두·`북마크 3개` → 같음 / `없는태그` → `북마크 3개 중 0개`·결과 없음 문구 → 같음 / 공백만 Enter → 칩 0개·목록에서 사라짐 → 같음
- 실행·검증 명령: §17이 package.json scripts·`scripts/build.mjs`·`playwright.config.ts`와 맞음
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고)

## A 2차

대상 커밋: f1a5902 (리뷰: 서브 에이전트)

R별 판정:
- R6 참: 칩을 누르면 검색란이 그 태그·`aria-pressed="true"`, 다시 누르면 지워짐, 공백 든 태그도 같음(시험·경계 값)
- R5 참: 검색 규칙 안 바뀜(`parseQuery`/`matchesTags`는 diff에 없음), e2e 통과
- R12 참: `npm run check` 통과
- 다른 R은 이번 diff와 관련 없음, 전체 시험 통과
- ISSUE-001 고쳐짐: `src/gallery/gallery.ts:97-101` `isChipActive`를 `renderTagBar`(:113)·`applyFilter`(:136)가 같이 씀, `filterByChip`(:311-317)은 눌린 칩이면 검색 지움, DESIGN.md R6·설계 반영, `tests/e2e/tags.spec.ts:130-140` 통과

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md, ISSUES.md(001 수정됨·002 확인됨·003 철회), FIXES.md, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절, `playwright.config.ts`, `tests/e2e/tags.spec.ts` 1~60줄, `package.json` scripts
- diff: `git diff 4c19166...f1a5902 --stat && git diff 4c19166...f1a5902` 4개 파일(DESIGN.md, IMPLEMENTATION.md, `src/gallery/gallery.ts` +8/-4, `tests/e2e/tags.spec.ts` +12) / `git rev-parse --short HEAD && git diff --stat f1a5902 HEAD -- . ':!branches'` 2ac8633, 기록 폴더 밖 변경 없음
- 빌드·시험: `npm run check` built dist/, tsc 오류 없음, 단위 10파일 149개 통과, 브라우저 32개 통과
- 경계 값: `npx playwright test --config <scratchpad>/pw.config.ts chip.spec` 1개 통과(처음엔 설정 모듈 경로 문제, 같은 폴더의 다른 임시 시험 결과는 안 씀), 카드 A=`Lo Fi`, B=`lo fi`, C=`lo #fi`, D=`lo`: `#lo fi` 칩 → 검색란 `lo fi`·`lo fi`·`Lo Fi`·`lo #fi` 칩 눌림·`lo` 안 눌림 → 같음 / 다시 → 지워짐·모두 안 눌림 → 같음 / `#Lo Fi` → `Lo Fi`·세 칩 눌림 → 같음 / 그 상태에서 `#lo fi` → 지워짐 → 같음 / `#lo #fi` → `lo #fi`·세 칩 → 같음, 다시 → 지워짐 → 같음 / `fi lo` → 눌린 칩 없음 → 같음 / `#lo, FI` → 세 칩 → 같음, 그 상태 `#lo fi` → 지워짐 → 같음 / `lo` → `#lo`만 → 같음 / `lo fi x` → 없음 → 같음 / 공백만 → 없음 → 같음
- 실행·검증 명령: 볼 것에 없어 안 함
- A 확인: `git diff --name-only f1a5902 HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-001 확인됨)

## 최종 확인

대상 커밋: f1a5902

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
