# 010 태그 편집기를 입력란 하나 모양으로와 Backspace 두 번 삭제 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/tag-editor.ts` | 수정 | 칩 목록과 입력란을 상자(`.card-tags-form-field`)에 담음, 첫 Backspace는 마지막 칩 강조(`--marked`, `aria-current`)·두 번째는 삭제(자동 반복은 강조만), 보조 키가 아닌 키·입력·조합 시작·칩 변화는 강조 풂, 태그 10개 상한(`MAX_TAGS`)과 넘친 글자 남기기·안내(`.card-tags-form-note`, `role="status"`, 3초), 입력란 안내 문구, 칩 `title` | R1~R4, R6, R7 |
| `src/gallery/gallery.css` | 수정 | 상자 테두리·배경, 테두리·배경 없는 입력란(기본 너비 대신 줄어들게), 강조된 칩 모양, 긴 칩 말줄임·`×` 고정, 상한 안내 | R1, R2, R6, R7 |
| `tests/e2e/tags.spec.ts` | 수정 | 시험 보조와 Backspace 시험을 두 번 누름으로, 강조 풀림·한 상자 모양(위치)·10개 상한·상한 넘게 저장된 태그·자동 반복·긴 칩 시험 더함, 저장 공간 경고 시험을 긴 태그 10개로 | R1~R4, R6, R7 |
| `docs/DECISIONS.md` | 수정 | 009 절의 편집기 모양·Backspace 줄을 010 동작으로, 상한·긴 칩 줄 더함 | — |

## 설계와 달라진 점

없음.
