# 042 ISSUES

## ISSUE-001 (차단) Alt+누르기는 열지 않고 내려받음

- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/dock.ts:178`, DESIGN.md R4, `docs/DECISIONS.md` 042
- 기대·실제: 기대 — "Ctrl·Cmd·Shift·Alt와 누르기는 바로 연다". 실제 — http 북마크를 Alt+누르면 새 탭 없이 크롬 기본 동작대로 링크를 내려받음(download 1회, 새 페이지 0).
- 근거: 경계 값(고르지 않은 A·고른 A 모두 탭 0개, 내려받기).

## ISSUE-002 (차단) `npm run screenshots`가 깨짐

- 상태: 확인됨
- 관련 R: R6
- 위치: `scripts/screenshots.mjs:64`, `:36-41`
- 기대·실제: 기대 — 다크 `release/screenshot-1.png`, 라이트 `release/screenshot-2.png`(PROJECT_CONTEXT §17). 실제 — 1280px에서 독이 보여 타일 버튼 막대가 숨어 `.card-tags-edit` 클릭이 30초 뒤 실패, 그림 없음. 고쳐도 `colorScheme`으로 테마를 정해 두 장 모두 다크.
- 근거: `npm run screenshots`·`node scripts/screenshots.mjs` → TimeoutError, 종료 1. DESIGN 영향 범위에 스크립트 빠짐.

## ISSUE-003 (권고) 시스템 테마가 남은 낡은 주석

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/gallery.css:1-2`, `src/gallery/palette.ts:232`, `tests/e2e/fixtures.ts:60`
- 기대·실제: 시스템 테마가 남아 있는 것처럼 적혀 있음.
- 근거: 042에서 시스템 테마를 뺌.

## ISSUE-004 (권고) 낮은 창에서 독 아래 버튼이 화면 밖

- 상태: 확인됨
- 관련 R: R1
- 위치: `gallery.css:849`, `:855`
- 기대·실제: 독 높이 620 고정·sticky라 화면 높이 약 636px 미만이면 아래 동작 버튼이 화면 밖(1280×560에서 마지막 버튼 아래끝 773px).
- 근거: 경계 값.

## ISSUE-005 (권고) HANDOFF의 024 줄이 시스템을 따른다고 적음

- 상태: 철회
- 관련 R: R2
- 위치: `docs/HANDOFF.md:27`
- 기대·실제: 기대 — 042 뒤 시스템을 따르지 않는 지금 상태와 맞는 서술. 실제 — "콘솔풍 UI(024): 라이트·다크 테마(크롬 모양 설정을 따름)".
- 근거: 같은 파일 `:16`은 "시스템 설정은 따르지 않음".
