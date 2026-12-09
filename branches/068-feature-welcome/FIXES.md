# 068 FIXES

## ISSUE-001

- 수정: 단축키 안내를 본 것으로 두는 것은 환영 창의 둘째 단계(단축키 줄)를 보일 때만(`src/gallery/welcome.ts:170`, `shortcutShown`). 환영 창이 열린 그 번에는 안내를 띄우지 않음(`src/gallery/gallery.ts:494`). `tests/e2e/welcome.spec.ts`가 건너뛴 뒤 `gallery.shortcutHint`가 없는지 확인. 커밋 3e7dae3(ISSUE-002, 003도).

## ISSUE-002

- 수정: 환영 창의 미리보기는 권한 요청 결과를 받아(`src/gallery/gallery.ts:2992`), 거절이나 오류를 그 줄의 설명 자리에 경고색으로 바로 말함(`src/gallery/welcome.ts:213`, `role="status"`). `tests/e2e/welcome.spec.ts`가 거절 문구를 확인.

## ISSUE-003

- 수정: 환영 탭을 주소의 페이지(`/gallery/index.html`)로 찾음(`tests/e2e/fixtures.ts:49`). 시험 준비 때는 갤러리 탭이 환영 탭뿐.
