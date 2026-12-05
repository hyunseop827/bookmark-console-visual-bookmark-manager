# 036 테마 팔레트 미리보기
상태: A 작업

## A 1차

- 대상 커밋: 398392a (리뷰: 서브 에이전트)
- R별 판정:
  - R1 거짓: 열기·닫기·`aria-expanded`·밖 누르기·처음 포커스는 맞으나, Esc 리스너가 `#palette`에만 있어 패널 빈 곳을 눌러 포커스가 body로 가면 Esc로 닫히지 않음(ISSUE-001).
  - R2 참: 다크 페이지에서 라이트 미리보기 rgb(237, 241, 248)·다크 rgb(6, 9, 20), 시스템 미리보기 2개, 점 다섯 이름·색 맞음(palette.spec), `previewsOf` 단위 통과.
  - R3 참: 남색 견본 다크 rgb(11, 18, 41)·라이트 rgb(230, 235, 247), 기본 견본 radial-gradient, 시스템이 바뀌어도 따라감, `solid-theme` 라이트 rgb(237, 241, 248).
  - R4 참: 누르면 고르고 `aria-checked`, Tab은 묶음마다 한 번, 방향키 돌아감(시스템에서 ↑ → 다크, 기본 배경에서 ← → 먹색), Home·End.
  - R5 참: theme.spec의 다른 탭 `localStorage.clear`, backdrop.spec의 다른 탭 따라가기 통과, 시스템 색 변경도 따라감.
  - R6 참: `grep -rn "#theme\|#backdrop" src tests` 없음(exit 1), theme.spec·backdrop.spec 통과.
  - R7 거짓: 패널 안 포커스의 Esc는 폴더 패널을 닫지 않고 600·360px 폭은 창 안이나, 낮은 창(360×500·360×600·600×450)에서 패널 아래가 창 밖으로 나가고 마지막 배경 줄이 잘림(ISSUE-002).
  - R8 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: `ls branches/036-feature-theme-palette/ && cat …/DESIGN.md …/IMPLEMENTATION.md` → 읽음.
  - diff: `git diff --name-status main...398392a` → 15개, 변경 표 12개가 모두 있음. `git diff main...398392a` → 읽음.
  - 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo EXIT $?` → EXIT 0, 23 files·281 passed, 114 passed (3.3m).
  - 경계 값: `npx playwright test --config <scratchpad>/pw.config.ts`(첫 실행은 config의 모듈 경로 오류, 고친 뒤 8 passed; 이전부터 남은 `edge2.spec.ts` 1개는 없어진 `#sound`를 찾다 실패, 이 작업과 무관), `… edge3` → 1 passed. 360×800 → 창 안 → [16,144,344,619] 통과. 600×800 → [16,144,436,619] 통과. 360×500 → 창 안 → bottom 524, 마지막 견본 509 실패. 360×600 → bottom 619, 견본 604 실패. 600×450 → bottom 474, 견본 459 실패. 1280×400 → [828,60,1248,340] 통과. 폴더 패널 연 채 팔레트 → 가려지지 않음 통과. 1500px 스크롤 뒤 열기 → 버튼 bottom 52·패널 top 60 통과. 제목을 눌러 포커스 body 뒤 Esc → 닫힘 → 닫히지 않음. 같은 조작에 폴더 패널 열림 → 팔레트만 닫힘 → 팔레트 남고 폴더 패널 닫힘. 테마 누른 뒤 Esc → 닫히고 버튼 포커스 통과. Enter로 열기 → 고른 테마 포커스 통과. 테마 누른 뒤 → (정하지 않음) → 열린 채. Tab 두 번으로 떠남 → (정하지 않음) → 열린 채. Home → system. 첫 항목 ↑ → dark. Shift+↓ → (정하지 않음) → system으로 움직임(029 라디오와 같아 문제 아님). `gallery.theme`='bogus' → system 하나 통과. 연 채 시스템 다크 → 남색 rgb(11, 18, 41) 통과.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md; cat package.json` → §17이 scripts와 모두 맞음. `grep -n "theme\|backdrop" scripts/screenshots.mjs` → `#theme`을 쓰지 않음. STORE·PRIVACY 문안은 메뉴 형태를 말하지 않음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단), ISSUE-004(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
