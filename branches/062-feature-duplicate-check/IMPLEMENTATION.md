# 062 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/rail.ts` | 수정 | `duplicateGroups`(`:73`). `duplicatesOf`(`:89`)는 그 결과를 펼침. `keepOne`(`:98`)은 관리 북마크를 먼저, 없으면 첫 것을 남김. `pageLabel`(`:139`)과 `showLetters`(`:121`)로 머리 줄 주소를 읽기 쉽게 | R1, R3 |
| `src/gallery/render.ts` | 수정 | `DuplicateHeader`·`ListEntry`(`:353`, `:362`). `createGroupHeader`(`:406`)는 `div.dup-group`에 주소 `h3`, `N개`, `하나만 남기기`를 담음. `renderTiles`가 머리 줄을 열쇠 `g<key>`로 비교하고(`:368`, `:395`) 타일마다 `data-group`을 달고 지움 | R1, R5, R7 |
| `src/gallery/gallery.ts` | 수정 | `duplicatePages`(`:525`, 트리 순서로 남길 것), `duplicateTiles`(`:538`, 정렬 순서로 머리 줄과 타일), `showScope`(`:781`, 기준 줄과 `모두 정리`), `applyFilter`(`:1142`, `중복`에서는 숨기기만 하고 빈 묶음의 머리 줄을 숨김), `keepHeadingRoom`(`:1240`), `changeTogether`(`:1273`, 다시 그리기 한 번). 정리: `tidyOnce`(`:2024`), `keepOnePage`(`:2046`), `cleanAllDuplicates`(`:2064`), `deleteDuplicates`(`:2090`, 확인 뒤 다시 읽고 하나씩 지움), `focusAfterKeepOne`(`:2141`), `restoreAll`(`:2165`). `rememberFocus`(`:822`)가 머리 단추의 포커스를 지킴 | R1~R7 |
| `src/gallery/index.html` | 수정 | 구역 도구 맨 앞의 `#duplicates-clean`(`:77`), 구역 머리 아래 `#duplicate-rule`(`:105`) | R2, R4 |
| `src/gallery/gallery.css` | 수정 | `.tool-clean` 아이콘(`:781`), 기준 줄 상자(`:1183`), 머리 줄(`:1606`)과 목록 보기 여백(`:1629`), 단추(`:1669`), 등장 페이드와 움직임 줄이기 | R1, R2, R7 |
| `src/gallery/messages.ts` | 수정 | `dup.*` 글(기준, 유튜브, 개수, 단추와 설명, 질문, 알림), 한국어·영어(`:62`) | R8 |
| `tests/unit/rail.test.ts` | 수정 | `duplicateGroups`, `keepOne`(관리 북마크), `pageLabel`(한국어·영어, 유니코드 호스트, `%` 글자) | R1, R3 |
| `tests/e2e/duplicates.spec.ts` | 생성 | 머리 줄·기준 줄(`:95`), 하나만 남기기와 되돌리기(`:158`), 모두 정리와 검색(`:225`), 키보드(`:295`), 독·끌기·폴더 창(`:359`), 영어(`:396`), 확인 뒤 바뀐 트리와 정리 중 누르기(`:430`) | R1~R8 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md` | 수정 | 062 절, 현재 상태, 시험 수(단위 351, 브라우저 225), 다음 번호 063 | R9 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | R9 |

## 설계와 달라진 점

- 정리는 처음 설계처럼 그린 목록(`items`)이 아니라, 확인 뒤 다시 읽은 트리로 한다. 확인 창이 떠 있는 동안 다른 곳에서 남길 북마크가 지워지면, 묶음이 통째로 지워질 수 있었기 때문이다. 같은 이유로 정리가 도는 동안 다른 누르기를 막았다(`tidyOnce`).
- 한 번에 지우지 않고 하나씩 지운다. 이미 지워진 것은 건너뛰고, 다른 실패는 거기서 멈추며, 이미 지운 것에 대한 되돌리기를 준다.
- 하나만 남기기 뒤에는 남긴 북마크가 보통 `중복`에서 사라진다. 그래서 포커스는 다음 묶음의 `하나만 남기기`로 간다(R6을 그에 맞게 고침).
- 지울 것이 없으면 `하나만 남기기`와 `모두 정리`를 숨긴다(R1·R4에 더함).
- 좁은 폭에서 `모두 정리`가 구역 제목을 자르지 않게 `keepHeadingRoom`을 더했다.
- 머리 줄 주소를 읽기 쉽게 했다. 국제 도메인과 `%` 글자를 글자로 보인다.
- 기준 줄은 밝은 테마의 대비(2.11:1)가 낮아 타일 같은 상자 위에 올렸다(5.03:1).
- 위 결정과 글, 모양은 DESIGN "설계와 이유"에 더했다.
