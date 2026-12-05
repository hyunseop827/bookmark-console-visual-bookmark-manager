# 032 키보드 내비게이션
상태: 병합 가능

## A 1차

- 대상 커밋: 4948128 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: `tileTarget`(`src/gallery/keyboard-nav.ts:22`) ←→·Home·End, 끝에서 undefined. 단위·e2e 통과, 경계 E2·E6·E8·E12.
  - R2 참: ↑↓가 위·아래 줄(4px 허용)에서 가운데가 가장 가까운 타일로 감. 목록 보기·짧은 마지막 줄은 단위·e2e로 확인, 경계 E6·E8·E12.
  - R3 참: `'above'`이고 바깥 목록일 때만 `focusCategory`(눌린 칩, 없으면 `.tag-all`), 줄이 숨어 있으면 움직이지 않음. 패널 첫 줄 ↑ 무시(e2e, E5, E10).
  - R4 참: 칩 사이 이동과 ↓가 동작하고, `renderTagBar`(`gallery.ts:556`, `:585`)가 포커스를 유지(Enter 두 번 E9, 태그가 사라지면 `전체`, 다른 태그가 더해져도 유지 E11).
  - R5 참: `searchToTiles`가 보이는 첫 타일로 옮기고, 없으면 검색창에 남음(e2e, E5, E10).
  - R6 참: Enter로 새 탭. 폴더를 Enter·Space로 열면 패널 첫 타일(빈 폴더는 닫기 버튼). Esc·닫기 버튼(키보드)으로 닫으면 바깥 폴더 타일로, 중첩 폴더를 연 뒤 Esc도 바깥으로(e2e, E3, E4).
  - R7 참: 수식키(E1), `javascript:` 카드 건너뜀(E2), 숨은 카드 건너뜀, 편집란 방향키(e2e), `isComposing` 검사.
  - R8 참: `focusTile`이 머리글 아래 8px까지 스크롤, 60개 e2e 통과.
  - R9 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: `cat branches/032-feature-keyboard-navigation/DESIGN.md …/IMPLEMENTATION.md` → 읽음. 규칙 문서(CHANGELOG 등) 없음.
  - diff: `git diff --name-status main...4948128` → 11개 파일(변경 표 8개 + 기록 폴더 3개). `git diff main...4948128` → 읽음(출력이 커서 `-- src tests`와 `-- docs .workflow`로 나눠 읽음, 합하면 전체).
  - 빌드·시험: `git rev-parse --short HEAD` → 4948128. `npm run check` → exit 0, tsc 통과, Vitest 21 files·267 passed, Playwright 105 passed (2.7m).
  - 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.ts`(임시 spec) → 처음 두 번은 설정 문제(모듈 해석·ESM)로 로드 실패, 고친 뒤 9 passed와 3 passed. E1 수식키+→·Shift+End → 그대로 → A. E2 javascript: 카드 건너뜀 → C. E3 마우스로 열고 Esc → 바깥 폴더 타일로 → 모음; 마우스로 닫기 버튼 → 스크롤 변화 없음 → 0→0. E4 Space로 열기 → 안쪽, 중첩 폴더 Enter → Q, Esc → 바깥. E5 검색창 Ctrl+↓ → 검색창 유지; 빈 검색 ↓ → A. E6 목록 ←→ → C·B; 작은 타일 ↑↓ → B·E. E8 40개 마지막 ↓ → 그대로·스크롤 같음. E9 칩 Enter 두 번 → 포커스 유지. E10 `a.example` ↓ → A, ↑ → `전체`, ↓ → A. E11 포커스된 칩의 태그가 사라짐 → `전체`; 다른 태그가 더해짐 → 유지. E12 폴더 타일→ → A; 패널 End → P6, ↓ → P6, Home 뒤 ↓ → P3.
  - 실행·검증 명령: PROJECT_CONTEXT §17과 `package.json` scripts 일치, 미정·빠진 명령 없음.
  - A 확인: `git diff --name-only 4948128 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 4948128

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
