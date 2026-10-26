# 012 폴더 창과 폴더 관리, 삭제 확인
상태: A 작업

## A 1차

대상 커밋: ffd4f55 (리뷰: 서브 에이전트)

- R1 참: `src/gallery/bookmarks.ts`의 `topLevel`과 `gallery.ts`의 `load`·`tilesOf`가 북마크바 내용을 크롬 순서로 놓고 그 뒤에 비어 있지 않은 다른 최상위 폴더를 둔다. 요약은 `folderSummary`. folders.spec:44 통과, E6에서 `폴더 2`, `북마크 1,001`. 모바일 북마크 부분은 사용자가 뺀 확인.
- R2 참: `renderFolderWindow`·`openFolder`·`folderTrail`과 `index.html`의 `<dialog>`. folders.spec:66 통과, E4에서 `기타 북마크 › M폴더`, E5에서 옮기면 경로가 바뀜.
- R3 거짓: 검색어가 없을 때와 폴더 창에서는 동작(folders.spec:110 통과). 검색 중 `+ 새 폴더`는 폴더만 만들고 타일·입력란이 나오지 않음(ISSUE-001).
- R4 참: `openEditor`의 `kind === 'folder'`, 버튼은 `isChangeable`. folders.spec:44·:138 통과. 관리 폴더는 사용자가 뺀 확인(코드의 `unmodifiable` 검사만 봄).
- R5 참: `confirmDelete`·`deleteFromButton`과 확인 창(`autofocus` 취소). folders.spec:153 통과, E2·E6 문구가 R5대로, E2에서 확인 창 Esc는 확인 창만 닫고 지우지 않음.
- R6 참: `render`와 `applyFilter`. folders.spec:240과 tags.spec 통과.
- R7 참: folders.spec:266 통과, E5에서 옮기면 경로가 바뀌고 지우면 창이 닫힘.
- R8 참: rename.spec, tags.spec, folders.spec:203 통과. `refreshTags`는 문서 전체에서 카드를 찾음.
- R9 참: `npm run check` exit 0.

실행한 확인:

- 다시 읽기: `ls; ls branches/012-feature-folder-window/; cat branches/012-feature-folder-window/DESIGN.md branches/012-feature-folder-window/IMPLEMENTATION.md; git diff --name-status main...ffd4f55; git diff --stat main...ffd4f55` → 문서를 읽음, 14개 파일, 992줄 추가·45줄 삭제. `cat -n src/gallery/gallery.ts | sed ...`, `cat src/gallery/inline-edit.ts`, `grep -rn "이름 없는" ...`, `cat playwright.config.ts; ls tests/e2e; sed -n ... tests/e2e/folders.spec.ts`, `cat tests/e2e/fixtures.ts` → 코드를 읽음. `git log --oneline -8 -- docs/HANDOFF.md; git log --oneline -8 -- docs/DECISIONS.md; head -30 docs/HANDOFF.md; ls *.md; grep ...` → 규칙 문서는 `docs/DECISIONS.md`만 해당, "폴더 (012)" 절이 있음, CHANGELOG 없음
- diff: `git diff main...ffd4f55 -- src docs` → 본문을 읽음. 경로 없는 `git diff main...ffd4f55`는 실행하지 않고 `--name-status`·`--stat`(경로 없음)과 시험 파일 읽기로 대신함. 변경 표 11개 파일이 모두 `--name-status`에 있음
- 빌드·시험: `git rev-parse --short HEAD && npm run check` → ffd4f55, exit 0, typecheck 통과, 단위 10개 파일 159개 통과, e2e 53개 통과(1.5분, folders.spec 8개 포함). `git status --short` → 깨끗함
- 경계 값: `npx playwright test -c <scratchpad>/r012/edge.config.mjs` → 처음 두 번은 설정 문제로 실행되지 않음, 세 번째는 id 3(모바일 북마크)이 없어 5개 실패, 기타 북마크(id 2)로 바꾼 뒤 6개 실행. E1 검색어 `x`에서 `+ 새 폴더` → 입력란이 열려야 함 → 입력란 0개, 타일 0개, 폴더는 생성됨(틀림). E2 폴더 창 안 폴더 🗑에서 Esc → `‘재즈’ 폴더와 안의 북마크 1개를 모두 지울까요?`, 지워지지 않음 → 그대로, 폴더 창은 열린 채(맞음). E3 이름 `"   "`인 폴더와 빈 이름으로 바꾸기 → 정하지 않음 → `이름 없는 폴더`로 보이고 크롬 제목 `""`. E4 이름 편집 중 흐린 배경 누름 → 저장되고 닫힘 → `바뀜` 저장, 창 닫힘(맞음). E5 열린 `재즈`를 다른 곳에서 옮긴 뒤 지움 → 경로가 바뀌고 창이 닫힘 → `음악›재즈`가 `기타 북마크›재즈`, 지운 뒤 닫힘(맞음). E6 하위 폴더만 있는 폴더와 북마크 1001개 폴더 → 0인 부분 뺀 문구 → `폴더 2`, `북마크 1,001`, `‘F’ 폴더와 안의 폴더 2개를 모두 지울까요?`, `‘Big’ 폴더와 안의 북마크 1,001개를 모두 지울까요?`(맞음). 작업 밖 원인: 시험용 Chromium에 모바일 북마크(id 3)가 없음(`Can't find parent bookmark for id`), 관리자가 관리하는 북마크는 시험 환경에서 만들 수 없음 → 사용자 결정: 두 확인을 뺌("응 일단 PC만 하고, 개인 사용자로만 국한합니다.")
- 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md; cat package.json; ls docs` → §17 명령(`npm ci`, `build`, `typecheck`, `test`, `test:e2e`, `check`)이 package.json과 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
