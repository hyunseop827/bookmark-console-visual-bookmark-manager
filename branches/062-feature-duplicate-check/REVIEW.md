# 062 중복 검사
상태: 병합 가능

## A 1차

대상 커밋: 840c89f (리뷰: 서브 에이전트)

### R별 판정

- R1 참: duplicates.spec.ts:95가 통과했다. 이 시험은 머리 줄의 주소(https:// 숨김, `YouTube 영상 · ID`), `N개`, 단추, `title`(원래 주소를 줄마다), 순서, 모든 크기와 목록 보기에서 한 줄 전체를 쓰는지 본다. 경계 E3·E8·E9와 E13(관리 북마크만 있는 묶음은 단추가 숨음)도 맞았다.
- R2 참: 기준 줄은 `중복`에서만 보인다(:95, E1, E2). 기준 줄의 글은 실제 묶는 동작과 같다(E3).
- R3 참: :158이 통과했다(트리 순서의 첫 것을 남김, 취소, 되돌리기로 원래 자리, 태그와 썸네일 유지). E4(한 폴더에 여러 사본, 하위 폴더, 기타 북마크, 폴더가 지워진 뒤 되돌리기), E6(실패하면 멈춤), E13(관리 북마크를 남김)도 맞았다.
- R4 참: :225, E10(300곳), E13, E6b(실패하면 뒤 묶음도 멈춤)가 맞았다.
- R5 참: :225, E2, E7이 맞았다(머리 줄 숨김, 순서 유지, 개수는 보이는 타일 수, 하나만 남기기는 N개 전체에).
- R6 참: :295, E6(남긴 타일이 아직 보이면 그 타일), E7(다음 묶음이 숨어 있으면 앞 묶음), E14(다시 그려도 포커스 유지)가 맞았다.
- R7 참: :95, :359, E8(360px), E14(독의 고른 타일 유지)가 맞았다.
- R8 참: :396, E12(`Deleted 1 duplicate.`)가 맞았고, 단위 시험(i18n 포함)이 통과했다.
- R9 참: DECISIONS 062절과 HANDOFF가 실제로 본 동작과 맞다(0개 경우와 포커스 포함). 시험 수 351과 225도 실제와 같다.
- R10 참: `npm run check`가 EXIT 0으로 끝났다.

### 실행한 확인

`<S>`는 세션 scratchpad 폴더다. 명령은 모두 저장소 폴더에서 실행했다.

- 다시 읽기: Read로 `DESIGN.md`, `IMPLEMENTATION.md`, `.workflow/PROJECT_CONTEXT.md`, `src/gallery/dock.ts` 270~340줄을 읽었다. `ls branches/062-feature-duplicate-check/ && git status --short && git log --oneline -3 && ls` → 문서 셋이 있고, 작업 트리는 깨끗하며, HEAD는 840c89f다. `ls; ls docs; grep -n -i "changelog\|변경 내역\|CHANGELOG" -r README-workflow.md docs/*.md AGENTS.md | head; head -30 README-workflow.md` → CHANGELOG도, 따로 지킬 형식·이름 규칙 문서도 없다. 그 밖의 코드 읽기 grep·sed(`wireList`, `flattenBookmarks`, `showStatus`, `confirmDelete`, `restoreDeleted`, `createCard(`·`replaceWith(` 등) → 카드를 다시 만드는 곳에서 모두 data-group이 유지된다. IMPLEMENTATION의 `경로:줄`은 대체로 맞고 몇 줄 차이만 있다.
- diff: `git diff --name-status main...840c89f && git diff --stat main...840c89f` → 14개 파일, 1395줄 더함 / 45줄 지움. 변경 표의 파일이 모두 들어 있다. 파일별 `git diff main...840c89f -- <경로>`로 rail·render·messages·index.html·gallery.ts·gallery.css·docs·rail.test·duplicates.spec를 읽었다. `git diff main...840c89f > <S>/full.diff; wc -l <S>/full.diff; grep -n "^diff --git" <S>/full.diff` → 경로를 붙이지 않은 전체 diff다. 1824줄, 14개 파일이며 위에서 읽은 범위와 같다.
- 빌드·시험: `npm run check > <S>/check.log 2>&1; echo "EXIT $?" >> <S>/check.log` → tsc 통과, vitest 31개 파일 351개 통과, build 뒤 playwright 225개 통과(6.1분), EXIT 0. (`sleep 60; tail -5 <S>/check.log`는 하네스가 막아 실행되지 않았고, `until grep -q "^EXIT" <S>/check.log; do sleep 2; done; …`로 끝을 기다렸다.)
- 경계 값:
  - 단위: `npx vitest run --config <S>/unit/vitest.config.ts --root <S>/unit …` → pageLabel 입력 24가지가 기대와 같았다. 예외는 둘이다. `%CC%81`(결합 부호)은 기대가 정해지지 않았고, 앞 글자 위에 겹쳐 보인다. `%EB%8C%80%FF`는 묶음째로 남는다(ISSUE-002). keepOne과 duplicateGroups의 입력 4가지는 기대와 같았다.
  - e2e: `<S>/e2e`에서 `playwright test --config playwright.config.ts edge.spec.ts` 12개, `managed.spec.ts` 1개, `focus.spec.ts` 1개가 통과했다. E1~E14는 기대와 같았다. 다만 E5(확인 창이 떠 있는 동안 지울 사본이 사라짐)에서 `중복 0개를 지웠습니다.`가 되돌리기 없이 떴고, 이 동작이 DESIGN에 없었다(ISSUE-001).
- 실행·검증 명령: `.workflow/PROJECT_CONTEXT.md` §17의 npm ci, playwright install, build, typecheck, test, test:e2e, check, icons, package, screenshots가 모두 package.json scripts와 맞는다. 빠진 명령도, 틀린 명령도 없다.
- A 확인: `git diff --name-only 840c89f HEAD -- . ':!branches/'` → 빈 출력.

### 발행한 ISSUE

- ISSUE-001 (차단) 지운 것이 0개일 때의 동작이 DESIGN에 없다. DESIGN만 고쳐 확인됨.
- ISSUE-002 (권고) UTF-8이 아닌 바이트가 섞인 escape 묶음. 반박해 철회.

## 최종 확인

대상 커밋: 840c89f

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
