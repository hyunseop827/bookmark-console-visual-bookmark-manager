# 009 태그 칩 입력과 깜빡임 없는 태그 반영 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/tag-editor.ts` | 생성 | 태그 칩 편집기(`startTagEdit`): 칩·`×`, 공백·쉼표·Enter로 칩 만들기, 입력기 조합 뒤 나누기, 빈 입력란 Backspace, 칩 변화마다 저장, Enter(빈 입력란)·Escape·포커스 잃음으로 닫으며 남은 글자 저장 | R1~R5, R8 |
| `src/gallery/inline-edit.ts` | 수정 | 편집 중 카드 잠금을 `lockCard`로 빼서 이름 입력란과 태그 편집기가 함께 씀 | R3, R8 |
| `src/gallery/tags.ts` | 수정 | 태그 구분자에 공백 더함, 입력 중 글을 마지막 구분자에서 나누는 `splitTypedTags`, 쓰지 않게 된 `formatTagInput` 삭제 | R2, R6 |
| `src/gallery/render.ts` | 수정 | 카드의 태그 줄만 바뀐 때 고치는 `setCardTags`(카드 만들 때도 씀) | R7 |
| `src/gallery/gallery.ts` | 수정 | 태그 편집을 `startTagEdit`로, 태그 변화는 전체 다시 그리기 대신 `refreshTags`(카드 태그 줄·태그 목록·필터만) | R4, R7, R8 |
| `src/gallery/gallery.css` | 수정 | 편집기 칩·`×`·줄바꿈·스크롤 | R1, R3 |
| `tests/unit/tags.test.ts` | 수정 | 공백 구분, `-`·`_` 유지, 50자, `splitTypedTags` 시험. `formatTagInput` 시험 삭제 | R2, R6 |
| `tests/e2e/tags.spec.ts` | 수정 | 시험 보조를 칩 편집기로 바꿈. 칩 만들기·바로 저장·중복·붙여넣기, Backspace·`×`, 닫기와 남은 글자, 조합 중 공백·Backspace, 공백 든 옛 태그, 다시 그리지 않음 시험 더함 | R1~R8 |
| `docs/DECISIONS.md` | 수정 | 009 태그 칩 입력 동작 절 더함, 007 입력 줄에 바뀜 표시(ISSUE-001) | — |
| `docs/HANDOFF.md` | 수정 | 편집 규칙 위치에 `lockCard`·`tag-editor.ts` 더함(ISSUE-001) | — |

## 설계와 달라진 점

없음.
