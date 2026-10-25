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

## ISSUE-007

- 수정: 누름 기록(`pressOnEditingCard`, `notePress`, `keydown` 지우기)을 모두 없앰. 편집·저장 중에는 그 카드의 버튼을 `disabled`로 두고 CSS로 그 카드의 링크·버튼을 누름 대상에서 빼서(`.card--editing … { pointer-events: none }`), 그 자리의 어떤 누름이든(키를 누른 채 포함) 입력란 밖을 누른 것으로 처리됨(R3: 저장·닫기, 다시 열지 않음). 크롬 156이 비활성 버튼에도 `pointerdown`·`click`을 보내고 포커스가 `pointerdown`에 빠지는 것을 시험으로 확인해 이 방식을 택함. R12·설계 다시 씀, 브라우저 시험(한 번·두 번·Shift·끌어 떼기·썸네일·키보드·스크립트) 추가, `--repeat-each 4` 통과. 커밋 111cc3a.

## ISSUE-008

- 수정: ISSUE-007과 같이 누름 기록을 없애 남는 상태가 없음. 끌어 떼기 뒤 스크립트 클릭·키보드 누름이 바로 열리는 것을 시험으로 확인(닫힌 뒤 `element.click()`·Enter). 커밋 111cc3a.

## ISSUE-009

- 수정: 편집·저장 중인 카드의 버튼은 `disabled`라 키보드로 갈 수도 누를 수도 없어 요청이 되지 않음. 저장 중 그 버튼을 마우스·스크립트로 눌러도 마지막에 누른 다른 카드(B)가 열림을 시험으로 확인. R13 문구를 이에 맞게 정리. 커밋 111cc3a.

## ISSUE-010

- 수정: 편집·저장 중 그 카드에서 입력란 밖의 `mousedown`을 취소해(`src/gallery/rename.ts`의 `keepFocus`) 포커스가 입력란을 떠나지 않게 함. 그래서 카드 위 누름(버튼·썸네일, 한 번·두 번·키 누른 채·끌어 떼기, 값 같음·바꿈)은 모두 아무 일도 없고, ✎를 두 번 눌러 열어도 둘째 누름이 닫지 않음. 저장·닫기는 Enter·Escape·카드 밖 누름으로만. R12·설계 다시 씀, 브라우저 시험 바꿈(`--repeat-each 4` 통과). 커밋 15852bd.

## ISSUE-011

- 수정: 저장 중 B→C를 누르면 C가 열리는 브라우저 시험(`when several other cards are pressed during a slow save, the last one opens`)을 되살림. 커밋 15852bd.
