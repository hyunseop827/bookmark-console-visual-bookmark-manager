# 006 북마크 이름 바꾸기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/rename.ts` | 생성 | 인라인 이름 입력란(Enter·포커스 잃음 저장, Escape 취소, 같은 값이면 저장 안 함, 입력기 조합 중 무시, 편집·저장 중 자기 버튼 비활성, 카드에서 입력란 밖 `mousedown` 취소) | R2~R6, R11, R12 |
| `src/gallery/render.ts` | 수정 | 카드를 `<article>` + `.card-link` + 이름 바꾸기 버튼으로 | R1, R6 |
| `src/gallery/bookmarks.ts` | 수정 | `BookmarkItem.editable`(`unmodifiable`이 없을 때 참) | R1 |
| `src/gallery/gallery.ts` | 수정 | 버튼 클릭 처리와 `bookmarks.update`, 앞 이름 바꾸기를 기다렸다 열기(마지막에 누른 카드만)와 저장한 카드 바로 바꾸기, 편집 중인 카드의 버튼 클릭은 무시, 편집 중 다시 그리기 미루기(타이머 때도 확인), 상태 줄 메시지, 열기 처리를 `.card-link` 기준으로 | R3, R7, R8, R10, R12, R13 |
| `src/gallery/index.html` | 수정 | 상태 줄 `#status`(`role="status"`) | R8 |
| `src/gallery/gallery.css` | 수정 | 카드 구조 스타일, 버튼 표시·비활성 모양, 편집 중 링크·버튼 누름 대상에서 빼기, 입력란 겹치기, 상태 줄 | R1, R2, R12 |
| `tests/unit/bookmarks.test.ts` | 수정 | `editable` 기대값, 관리 북마크 시험 | R1 |
| `tests/e2e/cards.spec.ts` | 수정 | 링크 속성·클릭을 `.card-link`로 | R9 |
| `tests/e2e/rename.spec.ts` | 생성 | 이름 바꾸기·취소·포커스 잃음·빈 이름·같은 값·편집 중 변경·실패·입력란 클릭·다른 카드로 옮기기·카드 위 누름(✎ 두 번 열기, 키보드·스크립트·마우스 한 번·두 번·키 누른 채·끌어 떼기·버튼·썸네일, 값 같음·바꿈, 저장 중 포함)·여러 카드 누름·입력기 조합 시험 | R1~R8, R10~R13 |

## 설계와 달라진 점

없음(ISSUE-001~011 수정 내용은 DESIGN.md에 반영).
