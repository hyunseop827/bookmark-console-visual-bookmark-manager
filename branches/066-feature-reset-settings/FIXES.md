# 066 FIXES

## ISSUE-001

- 수정: `clear`가 준비되지 않은 상태(읽을 수 없음)면 `m`·`c*`를 직접 지우고 빈 상태로 다시 읽음(`src/storage/metadata-store.ts:161`, `SyncArea`에 `remove`). 모두 초기화는 태그 저장이 실패해도 이어감(`src/gallery/gallery.ts:2168`: 다음에 sync를 비우고, 나중의 저장도 빈 문서라 태그를 되살리지 않음). 단위 시험 `tests/unit/metadata-store.test.ts:79`. 커밋 074ed72(ISSUE-002, 003도).

## ISSUE-002

- 수정: 칸에서 Enter는 Space처럼 칸을 고르고 폼을 보내지 않음(`src/gallery/gallery.ts:2211`). `tests/e2e/reset.spec.ts`가 Enter로 첫 칸을 고르고 창이 남는지 확인.

## ISSUE-003

- 수정: 초기화 직후 연 때는 완료를 알리고 단축키 안내는 다음에 엶(`src/gallery/gallery.ts:473`, `sayResetDone`이 알렸는지 돌려줌).
