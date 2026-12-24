# 081 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `keepPlace`: 검색 결과의 첫 줄이 보일 때도(스크롤이 0이 아니면) 맞춤, 제 높이로 그리는 범위를 위아래 화면 한 개 반으로, 1px 차이도 맞춤 | R1~R5 |
| `tests/e2e/undo.spec.ts` | 수정 | 시험 둘을 더함: 조금 내려온 검색 결과에서 태그 줄이 나타나고 없어질 때와 맨 앞에 들어올 때, 위쪽 썸네일이 하나씩 잇따라 바뀔 때 | R1~R4 |
| `docs/DECISIONS.md` | 수정 | 081 절과 차례의 줄 | R1~R4 |
| `branches/081-fix-kept-place/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/081-fix-kept-place/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/081-fix-kept-place/REVIEW.md` | 생성 | 상태와 최종 확인 | - |

## 설계와 달라진 점

- 없음.

## 남은 일

끝나면 이 절을 지운다.

- 코드와 시험은 커밋했다(f6657f5). 그 코드로 2026-12-24에 타입 검사, 단위 시험 592개, 관련 브라우저 시험 125개(`undo`, `find-sort`, `tags`, `tag-view`, `custom-thumbnails`, `redraw`, `folder-windows`, `duplicates`, `drag-sort`)가 통과했다. 새 시험 둘은 고치기 전 빌드에서는 실패한다. 따로 100번을 잇따라 바꿔 재니 1.4px을 넘지 않았다.
- 아직 하지 않은 것(차례대로)
  1. 이 브랜치에 main을 병합한다. 083의 `CHANGELOG.md` 적는 법과 `docs/ROADMAP.md`의 '다음 업데이트'가 들어온다.
  2. `CHANGELOG.md`에 `## 다음 버전`을 만들어 한 줄을 적고, `docs/ROADMAP.md`의 이 작업 줄을 `[x]`와 (081)로 바꾸고, 위 변경 표에 두 파일을 더한다.
  3. 다시 그리는 시간을 잰다(`DESIGN.md`의 R별 검증 방법).
  4. 커밋하고 정식 리뷰를 맡긴다. 전체 확인은 리뷰가 돌린다.
  5. 나온 ISSUE를 처리하고, `REVIEW.md`의 차수·최종 확인·상태를 적고, 병합한다.
