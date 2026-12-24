# 086 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `moveToFolder`: 창을 열 때 북마크를 새로 읽어 옮길 것·폴더 목록·알림의 폴더 이름을 거기서 얻고, 그 사이 다른 창이 열렸으면 열지 않음. 갤러리 읽기와 중복 정리는 `nodesOf`를 씀(하는 일은 같음) | R1, R2 |
| `src/gallery/bookmarks.ts` | 수정 | `nodesOf`: 트리의 북마크와 폴더를 id로 | R1 |
| `src/gallery/quick-add.ts` | 수정 | `nodesOf`를 씀(하는 일은 같음) | - |
| `tests/e2e/find-sort.spec.ts` | 수정 | 바뀐 직후에 누르는 시험을 더함. 실패한 시험은 B를 누르지 않고 `focus()`로 고름. 두 시험은 창이 보인 뒤에 목록을 읽음 | R1, R2, R3 |
| `CHANGELOG.md` | 수정 | '다음 버전'에 한 줄 | R4 |
| `docs/ROADMAP.md` | 수정 | '다음 업데이트 (0.1.1)'에 끝낸 일로 | R4 |
| `docs/DECISIONS.md` | 수정 | 086 절, 표의 줄, 047 줄의 나중에 바뀐 것 | R4 |
| `docs/HANDOFF.md` | 수정 | 코드 지도의 작업 번호 | - |
| `branches/086-fix-fresh-move-list/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/086-fix-fresh-move-list/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/086-fix-fresh-move-list/REVIEW.md` | 생성 | 상태, 차수, 최종 확인 | - |

## 설계와 달라진 점

- 없음.
