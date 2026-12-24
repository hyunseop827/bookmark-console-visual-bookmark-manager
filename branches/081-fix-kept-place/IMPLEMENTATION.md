# 081 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `keepPlace`: 검색 결과의 첫 줄이 보일 때도(스크롤이 0이 아니면) 맞춤, 제 높이로 그리는 범위를 위아래 화면 한 개 반으로, 1px 차이도 맞춤 | R1~R5 |
| `tests/e2e/undo.spec.ts` | 수정 | 시험 둘을 더함: 조금 내려온 검색 결과에서 태그 줄이 나타나고 없어질 때와 맨 앞에 들어올 때, 위쪽 썸네일이 하나씩 잇따라 바뀔 때 | R1~R4 |
| `docs/DECISIONS.md` | 수정 | 081 절과 차례의 줄 | R1~R4 |
| `CHANGELOG.md` | 수정 | '다음 버전'을 만들고 한 줄 | R1, R2, R4 |
| `docs/ROADMAP.md` | 수정 | 이 일을 끝냄으로, 올린 zip과 `main`의 코드가 달라짐 | - |
| `docs/HANDOFF.md` | 수정 | 코드 지도의 작업 번호 | - |
| `branches/081-fix-kept-place/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/081-fix-kept-place/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/081-fix-kept-place/REVIEW.md` | 생성 | 상태와 최종 확인 | - |

## 설계와 달라진 점

- 없음.
