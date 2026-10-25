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

- 상태: 확인됨
- 관련 R: R10(주변 동작), 기록 문서와 실제 변경의 불일치
- 위치: `src/gallery/gallery.ts:73-88`(`renameFromButton`이 편집 중인 카드인지 가리지 않음), `src/gallery/gallery.css:113-115`(`:focus-within`으로 버튼이 보임)
- 기대·실제: R10과 설계는 다른 카드만 다루고 자신의 버튼 동작은 정하지 않았다. 값을 바꿨으면 저장한 뒤 같은 카드 입력란이 새 이름으로 다시 열린다. 14254fd에서는 닫힌 채였다.
- 근거: 경계 값 e(A 값을 바꾼 뒤 A 버튼 → "A새" 저장, A 입력란 다시 열림).

## ISSUE-004 (차단) 저장을 기다리는 동안 여러 버튼을 누르면 처음 누른 카드만 열림(설계에 없음)

- 상태: 확인됨
- 관련 R: R10
- 위치: `src/gallery/gallery.ts:83-87`
- 기대·실제: 설계는 여러 번 눌렀을 때 어느 카드를 여는지 정하지 않았다. B를 누른 뒤 저장 중에 C를 누르면 B가 열리고 C는 열리지 않는다. 저장하는 동안 A 입력란은 비활성으로 남는다.
- 근거: 경계 값 f(`update`를 800ms 늦춤).

## ISSUE-005 (차단) pointerdown 표시가 남아 다음 키보드 누름을 무시함

- 상태: 확인됨
- 관련 R: R12("닫힌 뒤 다시 누르면 열린다"), R2
- 위치: `src/gallery/gallery.ts`의 `notePress`·`renameFromButton`(`pressOnEditingCard`는 click이 올 때만 지워짐)
- 기대·실제: 편집 중인 카드 버튼에서 pointerdown 뒤 click 없이 끝나면(누른 채 끌어 떼기, 터치 스크롤 pointercancel 등) 입력란은 저장·닫히지만 `pressOnEditingCard=true`가 남아, 다음 키보드(Enter·Space) 버튼 누름이 어느 카드든 한 번 무시된다.
- 근거: 경계 값 b(끌어 떼기 뒤 B 버튼 Enter → 안 열림), b2(A 버튼 Enter → 안 열림), 대조 ctrl1(Escape로 닫은 뒤 Enter → 열림).

## ISSUE-006 (차단) R12와 R13이 겹치는 경우를 설계가 정하지 않음

- 상태: 확인됨
- 관련 R: R12, R13
- 위치: `src/gallery/gallery.ts`의 `renameFromButton`(저장 중에도 `editingId`가 남아 자기 버튼 누름이 무시됨)
- 기대·실제: 저장 중 B를 누르고 이어서 편집 중인 A 버튼을 누르면 R13 글자대로는 A, R12로 보면 A 누름은 닫기일 뿐이다. 실제는 B가 열린다. 설계와 이유가 이 조합을 정하지 않았다.
- 근거: 경계 값 a(update 800ms 지연).

## ISSUE-007 (차단) 자기 버튼을 누르는 도중의 키 누름이 R12의 닫기를 깸

- 상태: 확인됨
- 관련 R: R12
- 위치: `src/gallery/gallery.ts:154`
- 기대·실제: 편집 중인 카드의 자기 버튼을 누르면 닫기만 해야 한다. pointerdown과 click 사이에 아무 keydown(Shift·Cmd, Windows의 수정 키 반복)이 오면 기록이 지워져 다시 열린다.
- 근거: 경계 값 d(값 안 바꿈) A가 다시 열림, d5(느린 저장) 저장 뒤 A가 다시 열림.

## ISSUE-008 (차단) 클릭이 오지 않은 누름의 기록이 마우스·키보드를 거치지 않는 클릭을 한 번 막음

- 상태: 확인됨
- 관련 R: R2, R12
- 위치: `src/gallery/gallery.ts:90-98`, `:154`
- 기대·실제: 기록이 남은 뒤 pointerdown·keydown 없이 오는 클릭(화면 낭독기·음성 제어의 누르기, `element.click()`)은 열려야 한다. 첫 클릭이 무시된다. 값을 바꾸고 보통 속도로 자기 버튼을 클릭해도 저장이 끝나 카드가 바뀌면 click이 오지 않아 기록이 남는다.
- 근거: 경계 값 a, k.

## ISSUE-009 (차단) 키보드로 누른 자기 버튼은 R12·R13의 닫기로 취급되지 않음

- 상태: 확인됨
- 관련 R: R13, R12
- 위치: `src/gallery/gallery.ts:95-105`(자기 버튼인지를 pointerdown에서만 판정)
- 기대·실제: 저장 중 B를 누르고 마지막으로 편집 중인 A의 자기 버튼을 키보드로 누르면 아무 카드도 열리지 않아야 한다(R13). A가 다시 열린다. 마우스로는 열리지 않는다.
- 근거: 경계 값 i, i2, j.

## ISSUE-010 (차단) 값을 바꾸지 않고 두 번 누르면 다시 열리거나 링크가 열림

- 상태: 확인됨
- 관련 R: R12
- 위치: `src/gallery/rename.ts:49-68`(값이 같으면 `finish`가 mousedown 안에서 바로 끝나 `card--editing`과 disabled를 즉시 풂), `src/gallery/gallery.css:127-131`
- 기대·실제: R12 "한 번·두 번… 누르면… 입력란을 다시 열지도 링크를 열지도 않는다". 값 그대로 자기 버튼 두 번 누름 → 입력란이 다시 열림(3번 중 3번), 값 그대로 썸네일 두 번 누름 → 닫히지만 링크가 새 탭으로 열림(2번 중 2번).
- 근거: 첫 누름에서 편집이 동기로 끝나 누름 대상 제외가 풀려 둘째 누름이 버튼·링크에 닿음. 값을 바꾼 경우는 저장이 비동기라 생기지 않음. 시험의 두 번 누름은 값을 바꾼 경우만 봄(`tests/e2e/rename.spec.ts:217`부터).

## ISSUE-011 (권고) R13의 여러 카드 경우를 보던 시험이 지워짐

- 상태: 확인됨
- 관련 R: R13
- 위치: `tests/e2e/rename.spec.ts:281`
- 기대·실제: DESIGN.md·IMPLEMENTATION.md는 R13("여러 번 누름")을 `rename.spec.ts`로 검증한다고 적었다. 111cc3a에서 B→C 시험이 지워지고 남은 시험은 다른 카드를 B 하나만 누른다.
- 근거: 동작은 경계 값 f로 참.
