# 006 FIXES

## ISSUE-001

- 수정: 동작을 하나로 정함 — 편집 중 다른 카드의 버튼을 누르면 앞 입력란을 저장·닫고 누른 카드의 입력란을 연다(값을 바꿨든 아니든). `src/gallery/gallery.ts`의 `openRename`이 앞 이름 바꾸기(`renameDone`)가 끝나기를 기다린 뒤 카드를 다시 찾아 열고, 저장한 카드는 바로 새 이름 카드로 바꿈. 미뤄 둔 다시 그리기는 타이머 때도 편집 중인지 확인. DESIGN.md에 R10과 설계(이전 "한 번에 하나" 문장 대체) 추가, 브라우저 시험 추가(`--repeat-each 4` 통과). 커밋 3a04f08.

## ISSUE-002

- 수정: `src/gallery/rename.ts`가 `compositionstart`~`compositionend` 사이의 제출과 Escape를 무시함. DESIGN.md에 R11 추가, 조합 이벤트를 보내는 브라우저 시험 추가(실제 입력기는 자동화 불가). 커밋 3a04f08.

## ISSUE-003

- 수정: 동작을 정함 — 편집 중인 카드 자신의 버튼은 저장하고 닫기만 한다. `pointerdown`에서 누른 버튼이 편집 중인 카드(`editingId`)인지 기록하고, 그 클릭은 다시 열지 않음(`src/gallery/gallery.ts`의 `notePress`·`renameFromButton`). DESIGN.md에 R12와 설계 추가, 브라우저 시험 추가. 커밋 a123bde.

## ISSUE-004

- 수정: 동작을 정함 — 저장 중 여러 버튼을 누르면 마지막에 누른 카드만 연다(`requestedId`). DESIGN.md에 R13과 설계 추가, `update`를 800ms 늦춘 브라우저 시험 추가(`--repeat-each 3` 통과). 커밋 a123bde.

## ISSUE-005

- 수정: `document`의 `keydown`(capture)에서 `pressOnEditingCard`를 지워, 클릭 없이 끝난 누름의 기록이 다음 키보드 누름을 막지 않게 함(마우스는 다음 `pointerdown`이 다시 정함). R12·설계 갱신, 끌어 떼기 뒤 Enter로 여는 브라우저 시험 추가. 커밋 3133e61.

## ISSUE-006

- 수정: 동작을 정함 — 마지막 누름이 편집 중인 카드 자신의 버튼(닫기)이면 그 앞의 열기 요청(`requestedId`)도 취소해 아무 카드도 열지 않음. R13·설계 갱신, `update`를 늦춘 브라우저 시험 추가(`--repeat-each 3` 통과). 커밋 3133e61.
