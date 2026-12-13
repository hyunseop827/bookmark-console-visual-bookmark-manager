# 077 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `showSection`(:1487): 검색어가 없으면 `scopeCount()`를 씀(:1494). 새 `scopeCount`(:1504): `전체`이면 `items.length`, 아니면 타일 수. `keepHeadingRoom`(:1513)도 `scopeCount()`로 잼(:1520). 주석 고침 | R1, R2, R3 |
| `src/gallery/gallery.css` | 수정 | `.section-count`(:1281)에 `display: inline-block`(:1284)과 이유 주석 | R4 |
| `tests/e2e/folders.spec.ts` | 수정 | 바깥 보기 시험에 숫자 `4`와 `inline-block` 기대(:57-60), 검색 시험에 검색어를 지운 뒤 `4`(:361-362), 다른 곳에서 바꾸는 시험에 `5`·`2`(:378-379, :384-385) | R1, R2, R3, R4 |
| `docs/DECISIONS.md` | 수정 | 050 줄(:261)에 077부터의 숫자 뜻과 말줄임을 덧붙임 | R1, R4 |
| `docs/HANDOFF.md` | 수정 | 제목(:1)을 077 이후로, 병합한 작업에 077과 076 안내(:3), 구역 제목 개수의 뜻(:8), 다음 번호 078(:53) | R1 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄(:8)에 077 | R1 |

## 설계와 달라진 점

없음.

## 확인

- `npm run typecheck`: 통과.
- `npm run test:e2e -- tests/e2e/folders.spec.ts tests/e2e/home.spec.ts:1058 tests/e2e/duplicates.spec.ts:396 --reporter=line`: 15개 통과.
- 화면 확인(임시 스크립트): 숫자 `1,234`, 제목 칸 170px에서 `inline`은 `전체 북마크 1…`, `inline-block`은 `전체 북마크…`. 600px에서는 둘이 똑같이 보인다.
