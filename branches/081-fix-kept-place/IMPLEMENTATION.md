# 081 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `keepPlace`: 검색 결과의 첫 줄이 보일 때도(스크롤이 0이 아니고 태그 보기가 아니면) 맞춤, 제 높이로 그리는 범위를 위아래로 탭 높이의 한 배 반으로(위쪽은 그만큼을 채우는 줄 수보다 적지 않게, 한 줄 더), 1px 차이도 맞춤 | R1~R5 |
| `tests/e2e/undo.spec.ts` | 수정 | 시험 넷을 더함: 조금 내려온 검색 결과에서 태그 줄이 나타나고 없어질 때와 맨 앞에 하나가 들어올 때, 맨 앞에 여럿이 들어오거나 좁은 탭이거나 타일이 몇 개뿐일 때, 태그 보기에서 검색어가 있을 때, 위쪽이 하나씩 잇따라 바뀔 때(갤러리와 폴더 창) | R1~R5 |
| `docs/DECISIONS.md` | 수정 | 081 절과 차례의 줄 | R1~R4 |
| `CHANGELOG.md` | 수정 | '다음 버전'을 만들고 한 줄 | R1, R2, R4 |
| `docs/ROADMAP.md` | 수정 | 이 일을 끝냄으로, 올린 zip과 `main`의 코드가 달라짐 | - |
| `docs/HANDOFF.md` | 수정 | 코드 지도의 작업 번호 | - |
| `branches/081-fix-kept-place/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/081-fix-kept-place/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/081-fix-kept-place/REVIEW.md` | 생성 | 상태, 차수, 최종 확인 | - |
| `branches/081-fix-kept-place/ISSUES.md` | 생성 | 리뷰가 낸 문제 | - |
| `branches/081-fix-kept-place/FIXES.md` | 생성 | 그 문제를 고친 곳과 반박 | - |

## 설계와 달라진 점

- 없음.
