# 081 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `keepPlace`: 검색 결과의 첫 줄이 보일 때도(스크롤이 0이 아니면) 맞춤, 제 높이로 그리는 범위를 위아래 화면 한 개 반으로, 1px 차이도 맞춤 | R1~R5 |
| `tests/e2e/undo.spec.ts` | 수정 | 시험 둘을 더함: 조금 내려온 검색 결과에서 태그 줄이 나타나고 없어질 때와 맨 앞에 들어올 때, 위쪽 썸네일이 하나씩 잇따라 바뀔 때 | R1~R4 |
| `docs/DECISIONS.md` | 수정 | 080의 '보던 곳'을 고친 동작에 맞춤 | R1, R4 |
| `branches/081-fix-kept-place/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/081-fix-kept-place/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/081-fix-kept-place/REVIEW.md` | 생성 | 상태와 최종 확인 | - |

## 설계와 달라진 점

- 없음.

## 남은 일

끝나면 이 절을 지운다.

- 코드와 시험은 커밋했다(f6657f5). 그 코드로 2026-12-24에 타입 검사, 단위 시험 592개, 관련 브라우저 시험 125개(`undo`, `find-sort`, `tags`, `tag-view`, `custom-thumbnails`, `redraw`, `folder-windows`, `duplicates`, `drag-sort`)가 통과했다. 새 시험 둘은 고치기 전 빌드에서는 실패한다.
- 아직 하지 않은 것: 기본 브랜치 병합(083에서 `CHANGELOG.md`의 적는 법이 바뀜), `CHANGELOG.md`의 `## 다음 버전`에 한 줄, 다시 그리는 시간 재기, 정식 리뷰, 전체 확인.
