# 086 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `askMoveTarget`: 창을 갤러리의 폴더로 바로 열고, 앞선 옮기기(`lastMoveDone`)가 끝난 뒤 크롬에서 새로 읽은 것이 다르면 제목과 목록을 바꿈(언제 바꿀지는 `update`가 정함). `moveToFolder`는 그 차례를 잇고 `moveToChosen`이 옮김(취소하면 앞선 옮기기가 끝날 때 끝남). 알림의 두 이름은 옮길 때 크롬에서 읽고, 최상위 폴더는 갤러리의 이름을 씀. `recentFolders`: 최근 폴더 읽기를 모음. 갤러리 읽기와 중복 정리는 `nodesOf`를 씀(하는 일은 같음) | R1, R2 |
| `src/gallery/move-picker.ts` | 수정 | `startFolderPicker`의 `update`: 늦게 온 목록을 바로, 또는 글자를 쳤거나 ↑↓나 창을 눌렀으면 다음 글자부터 씀. 창을 누른 뒤에는 제목도 다음 글자부터. 글자가 그대로인 `input`은 다음 글자로 보지 않음. 누르고 있는 Enter는 고르지 않음(빠른 추가의 작은 창도) | R1, R2 |
| `src/gallery/bookmarks.ts` | 수정 | `nodesOf`: 트리의 북마크와 폴더를 id로 | R1 |
| `src/gallery/quick-add.ts` | 수정 | `nodesOf`를 씀(하는 일은 같음) | - |
| `tests/e2e/find-sort.spec.ts` | 수정 | 바뀐 직후와 고르자마자 다시 누르는 시험, 크롬이 답하지 않거나 실패할 때의 시험, 고르는 중이나 누르고 있는 중에 늦게 온 목록과 제목의 시험을 더함. 실패한 시험은 B를 누르지 않고 `focus()`로 고름 | R1, R2, R3 |
| `tests/e2e/folders.spec.ts` | 수정 | 북마크바가 둘일 때 옮긴 뒤의 알림도 '(이 기기에만)'을 말하는지 봄 | R1 |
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

- 첫 설계(읽은 뒤에 창을 엶, be0bb7c)는 1차 리뷰의 ISSUE-001·002로, 목록을 늘 바꾸고 표시만 옮기던 것(88b4ea3)은 2차 리뷰의 ISSUE-003으로 버렸다. 3차 리뷰의 ISSUE-006·007·008(조합을 끝내는 Enter, 취소한 창, 최상위 폴더의 이름)과 4차 리뷰의 ISSUE-009(손가락으로 누른 줄), 5차 리뷰의 ISSUE-010·011(누르는 동안 움직이는 창)을 더했다. 6차 리뷰의 ISSUE-012(때를 타는 시험)는 시험만 고쳤다. `DESIGN.md`는 지금 설계로 고쳐 썼다.
