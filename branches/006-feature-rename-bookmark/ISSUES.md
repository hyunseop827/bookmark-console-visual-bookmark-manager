# 006 ISSUES

## ISSUE-001 (차단) 편집 중 다른 카드 버튼의 결과가 값 변경 여부에 따라 다름

- 상태: 수정됨
- 관련 R: 설계와 이유의 "한 번에 하나"(기록 문서와 실제 변경의 불일치)
- 위치: `src/gallery/gallery.ts`의 `renameFromButton`, `src/gallery/rename.ts`의 `finish`
- 기대·실제: DESIGN.md "한 번에 하나"대로면 편집 중 다른 카드의 버튼을 누르면 앞 입력란은 저장·닫히고 새 입력란은 열리지 않는다. 값을 바꾸지 않았으면 blur의 `finish`가 동기로 끝나 click보다 먼저 `editing=false`가 되어 두 번째 카드의 입력란이 열린다. 값을 바꿨으면 `await commit` 동안 editing이 참이라 열리지 않는다.
- 근거: 경계 값 `switch unchanged: inputs 1 in card5 1`, `switch changed: inputs 0`.

## ISSUE-002 (권고) IME 조합 중 Enter 처리가 확인되지 않음

- 상태: 수정됨
- 관련 R: R3
- 위치: `src/gallery/rename.ts`의 submit 처리
- 기대·실제: 한국어 IME 조합 중 Enter(isComposing)의 처리가 시험에 없다. 마지막 글자가 빠지거나 두 번 처리되는지 확인이 필요하다.
- 근거: Playwright로는 실제 IME를 재현할 수 없어 확인하지 못함.
