# 002 FIXES

## ISSUE-001

- 수정: `src/background/open-gallery.ts`에 요청 큐를 두어 열기 요청을 하나씩 처리하고, 새 탭을 연 요청은 그 탭이 로드 완료·닫힘·3초 중 먼저 오는 때까지 큐를 잡게 함(`waitForTabLoad`). 단위 시험 5개(동시 요청, 로드 대기, 닫힘, 시간 초과, 실패 뒤 계속)와 브라우저 시험(실제 크롬에서 동시 2회 → 탭 1개, `--repeat-each 8` 모두 통과) 추가. DESIGN.md에 R8과 설계 이유 추가. 커밋 b6b2e56.

## ISSUE-002

- 수정: `tests/e2e/fixtures.ts`에 `installModule`(소스 모듈을 esbuild로 묶어 서비스 워커에 넣음)을 더하고, `tests/e2e/entry.spec.ts`가 실제 `openGallery`로 새 탭·포커스·동시 요청을 확인하게 바꿈(시험 안의 따로 구현한 찾기 제거). 커밋 b6b2e56.
