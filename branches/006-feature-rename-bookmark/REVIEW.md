# 006 북마크 이름 바꾸기
상태: A 작업

## A 1차

대상 커밋: 14254fd (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `item.editable`일 때만 `.card-edit`, aria-label `이름 바꾸기: <표시 제목>`(빈 제목은 `이름 바꾸기: empty.example`), opacity 평소 0·hover 1, `:focus-within`(CSS), 관리 북마크 `editable:false` 단위 시험
- R2 참: 포커스·선택 [0,4] 시험, 빈 제목 `""`, `"  sp  "` 그대로 열림
- R3 참: Enter·밖 누름 저장, 크롬 제목 바뀜, 탭·공백 trim
- R4 참: 포커스가 버튼으로 돌아옴
- R5 참: 같은 값 onChanged 0회, `"  sp  "` → `sp` update 안 함, 빈 값 → 제목 `''`·호스트 표시
- R6 참: 입력란 왼쪽·가운데 클릭에 탭이 늘지 않음
- R7 참: 시험 확인
- R8 참: `이름을 바꾸지 못했습니다: Can't find parent bookmark for id.`, 다시 그림(카드 4개), 6.5초 뒤 비워짐
- R9 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 9개), IMPLEMENTATION.md(변경 표 9개 경로), README-workflow.md(규칙 문서 아님), `.workflow/PROJECT_CONTEXT.md` §17
- diff: `git diff --name-status main...14254fd` 10개(변경 표 9개 모두, 그 밖은 REVIEW.md) / `git diff main...14254fd` 읽음 / `git rev-parse --short HEAD && git diff --name-status 14254fd HEAD && git status --short` 4af6295, DESIGN.md·IMPLEMENTATION.md만, 깨끗함
- 빌드·시험: `npm run check` typecheck 통과, vitest 9파일 139개 통과, playwright 19개 통과(rename.spec 6개 포함)
- 경계 값: `npx playwright test --config /private/tmp/claude-501/rv006/playwright.config.ts`(첫 실행은 `import.meta` 모듈 오류로 0개, package.json `type: module` 더해 1개 통과): 버튼 opacity 평소·hover → 0·1 → 0·1 / 빈 제목 aria-label → `이름 바꾸기: <호스트>` → `이름 바꾸기: empty.example` / 제목 `"  sp  "` 입력란 → 실제 제목 → `"  sp  "` / `"  sp  "` → `sp` Enter → update 안 함 → 0회 / 빈 제목 그대로 Enter → 안 함 → 0회 / `"\t <b>x</b> 😀 \t"` → trim 저장·글자 표시 → `<b>x</b> 😀`, `<b>` 0개 / 5000자 → 그대로 저장 → 5000, 상태 줄 빔 / `javascript:` 북마크 → 이름 바꾸기 가능 → 버튼 1개, `js2` 저장 / requestSubmit 2번+blur → update 1회 → 1회 / 편집 중(값 그대로) 다른 카드 ✎ → 설계상 새로 안 열림 → 다른 카드 입력란 열림(ISSUE-001) / 편집 중(값 바꿈) 다른 카드 ✎ → 앞 저장·안 열림 → `c4new`, 입력란 0개 / 편집 중 같은 카드 썸네일 클릭 → 정해지지 않음 → 링크 열림·탭 1개 증가·입력 저장(기존 동작과 R3) / 편집 중 삭제 후 Enter → R8 → 메시지, 카드 4개, 6.5초 뒤 `""`
- 실행·검증 명령: §17이 package.json scripts와 일치
- 작업 밖 원인: 없음(IME 입력은 자동화 도구 한계로 확인 못 함, ISSUE-002)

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
