# 006 ISSUES

## ISSUE-001 (차단) 편집 중 다른 카드 버튼의 결과가 값 변경 여부에 따라 다름

- 상태: 확인됨
- 관련 R: 설계와 이유의 "한 번에 하나"(기록 문서와 실제 변경의 불일치)
- 위치: `src/gallery/gallery.ts`의 `renameFromButton`, `src/gallery/rename.ts`의 `finish`
- 기대·실제: DESIGN.md "한 번에 하나"대로면 편집 중 다른 카드의 버튼을 누르면 앞 입력란은 저장·닫히고 새 입력란은 열리지 않는다. 값을 바꾸지 않았으면 blur의 `finish`가 동기로 끝나 click보다 먼저 `editing=false`가 되어 두 번째 카드의 입력란이 열린다. 값을 바꿨으면 `await commit` 동안 editing이 참이라 열리지 않는다.
- 근거: 경계 값 `switch unchanged: inputs 1 in card5 1`, `switch changed: inputs 0`.

## ISSUE-002 (권고) IME 조합 중 Enter 처리가 확인되지 않음

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/rename.ts`의 submit 처리
- 기대·실제: 한국어 IME 조합 중 Enter(isComposing)의 처리가 시험에 없다. 마지막 글자가 빠지거나 두 번 처리되는지 확인이 필요하다.
- 근거: Playwright로는 실제 IME를 재현할 수 없어 확인하지 못함.

## ISSUE-003 (차단) 편집 중인 카드 자신의 버튼을 누르면 저장한 뒤 다시 엶(설계에 없음)

- 상태: 수정됨
- 관련 R: R10(주변 동작), 기록 문서와 실제 변경의 불일치
- 위치: `src/gallery/gallery.ts:73-88`(`renameFromButton`이 편집 중인 카드인지 가리지 않음), `src/gallery/gallery.css:113-115`(`:focus-within`으로 버튼이 보임)
- 기대·실제: R10과 설계는 다른 카드만 다루고 자신의 버튼 동작은 정하지 않았다. 값을 바꿨으면 저장한 뒤 같은 카드 입력란이 새 이름으로 다시 열린다. 14254fd에서는 닫힌 채였다.
- 근거: 경계 값 e(A 값을 바꾼 뒤 A 버튼 → "A새" 저장, A 입력란 다시 열림).

## ISSUE-004 (차단) 저장을 기다리는 동안 여러 버튼을 누르면 처음 누른 카드만 열림(설계에 없음)

- 상태: 수정됨
- 관련 R: R10
- 위치: `src/gallery/gallery.ts:83-87`
- 기대·실제: 설계는 여러 번 눌렀을 때 어느 카드를 여는지 정하지 않았다. B를 누른 뒤 저장 중에 C를 누르면 B가 열리고 C는 열리지 않는다. 저장하는 동안 A 입력란은 비활성으로 남는다.
- 근거: 경계 값 f(`update`를 800ms 늦춤).
