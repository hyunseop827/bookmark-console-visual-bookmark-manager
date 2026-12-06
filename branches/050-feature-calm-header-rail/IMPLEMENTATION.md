# 050 상단 정보와 레일 정리 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/index.html` | 수정 | 상태 줄을 `.home-status` 판으로 묶고 `#count`·폴더·태그·저장 공간 숫자를 그 안에; 독 라이브러리의 숫자 판 삭제 | R1, R5 |
| `src/gallery/gallery.ts` | 수정 | `#count`는 늘 전체, 알림 문구는 따로; `showStats`(머리글 숫자, 레일 다시 그릴 때); 최근 추가 그리기 삭제; 태그 칩 title | R1~R3, R5 |
| `src/gallery/dock.ts` | 수정 | 숫자 훅(`stats`)·`DockStats` 삭제, 배경 누르기로 고른 것 풀기(키 안내는 누르기가 통과) | R4, R5 |
| `src/gallery/rail.ts` | 수정 | `recent` 카테고리, `newestFirst`·`RECENT_COUNT` 삭제 | R2 |
| `src/gallery/gallery.css` | 수정 | `--panel-bg`, `.home-status`·`.home-stats`(고정폭 숫자), 독·폴더 창 바탕과 블러 삭제, 태그 칩 고정 폭·높이·말줄임(720px 이하는 창 폭에 맞춘 40~112px 한 가지 폭), 상태 줄 숫자 줄바꿈, 독 숫자 판 스타일 삭제 | R1, R3, R5, R6 |
| `tests/unit/rail.test.ts` | 수정 | 카테고리 네 개, `newestFirst` 시험 삭제 | R2 |
| `tests/e2e/home.spec.ts` | 수정 | 카테고리·최근 추가 대신 태그 없음, 머리글 숫자, 시계 자리, 키보드 단계, 새 시험 4개(폭 유지, 불투명, 배경 누르기·키 안내, 태그 휠·이모지·300px) | R1~R6 |
| `tests/e2e/tags.spec.ts`, `tests/e2e/folders.spec.ts` | 수정 | 찾은 수는 `#section-count` | R1 |
| `tests/e2e/keyboard.spec.ts` | 수정 | 카테고리 네 개 | R2 |
| `docs/DECISIONS.md` | 수정 | "상단 정보와 레일 정리 (050)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 050 이후 상태, 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 050 | — |

## 설계와 달라진 점

없음.
