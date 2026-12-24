# 086 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `askMoveTarget`: 창을 갤러리의 폴더로 바로 열고, 크롬에서 새로 읽은 것이 다르면 제목과 목록을 바꿈. 고른 폴더와 이름을 함께 돌려주고 `moveToFolder`의 알림이 그 이름을 씀. 갤러리 읽기와 중복 정리는 `nodesOf`를 씀(하는 일은 같음) | R1, R2 |
| `src/gallery/move-picker.ts` | 수정 | `startFolderPicker`: 목록을 바꿀 때 ↑↓로 고른 폴더를 그대로 둘 수 있음(`show`의 `keepMark`). 누르고 있는 Enter는 고르지 않음(빠른 추가의 작은 창도) | R1, R2 |
| `src/gallery/bookmarks.ts` | 수정 | `nodesOf`: 트리의 북마크와 폴더를 id로 | R1 |
| `src/gallery/quick-add.ts` | 수정 | `nodesOf`를 씀(하는 일은 같음) | - |
| `tests/e2e/find-sort.spec.ts` | 수정 | 바뀐 직후에 누르는 시험과, 크롬이 답하지 않거나 늦거나 실패할 때의 시험을 더함. 실패한 시험은 B를 누르지 않고 `focus()`로 고름 | R1, R2, R3 |
| `tests/unit/bookmarks.test.ts` | 수정 | `nodesOf`의 시험 | R1 |
| `CHANGELOG.md` | 수정 | '다음 버전'에 한 줄 | R4 |
| `docs/ROADMAP.md` | 수정 | '다음 업데이트 (0.1.1)'에 끝낸 일로 | R4 |
| `docs/DECISIONS.md` | 수정 | 086 절, 표의 줄, 047과 078 줄의 나중에 바뀐 것 | R4 |
| `docs/HANDOFF.md` | 수정 | 코드 지도의 작업 번호 | - |
| `branches/086-fix-fresh-move-list/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/086-fix-fresh-move-list/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/086-fix-fresh-move-list/REVIEW.md` | 생성 | 상태, 차수, 최종 확인 | - |
| `branches/086-fix-fresh-move-list/ISSUES.md` | 생성 | 리뷰가 낸 문제 | - |
| `branches/086-fix-fresh-move-list/FIXES.md` | 생성 | 그 문제를 고친 곳 | - |

## 설계와 달라진 점

- 첫 설계(읽은 뒤에 창을 엶, be0bb7c)는 1차 리뷰의 ISSUE-001·002로 버렸다. `DESIGN.md`는 지금 설계로 고쳐 썼다.
