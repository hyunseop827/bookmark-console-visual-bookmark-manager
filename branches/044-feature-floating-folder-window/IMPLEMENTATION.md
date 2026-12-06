# 044 따로 뜨는 폴더 창 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-window.ts` | 생성 | 자리 계산(`clampRect`·`defaultRect`·`maximizedRect`·`readSaved`: 자리와 크게 여부를 따로 읽고 0 이하 크기는 잘못된 자리)과 `frameFolderWindow`(제목 줄로 옮기기, 모서리 크기 조절 맞춤·기억(여기서 준 크기, 움직이지 않은 누르기, 크게/되돌리기는 자리를 기억하지 않음), 배치된 크기로 읽기, 크게/원래대로, 화면 크기 변화) | R1~R5 |
| `src/gallery/gallery.ts` | 수정 | `folderFrame` 만들기(독 왼쪽 공간, `gallery.ts:75`), `openFolder`가 열기 전에 `place()`(`gallery.ts:605`), 바깥 빈 곳 누르기로 닫기·`folder-panel-open` 클래스·`--home-top` 계산 제거 | R1, R5, R6 |
| `src/gallery/index.html` | 수정 | 제목 줄 `id="folder-window-bar"`, `크게` 버튼 `#folder-maximize`(`index.html:91`, `:94`) | R2, R4 |
| `src/gallery/gallery.css` | 수정 | 떠 있는 창 모양(`gallery.css:1768`~), 크게·옮기는 중 상태, 제목 줄(폴더 아이콘, 끌기 커서), 크게 버튼 아이콘(`:1897`), `--panel-width`·`--shadow-side`·`.folder-panel-open`·넓은 창 패널 칸 규칙과 170px 타일 고정 제거 | R1~R4, R7 |
| `tests/unit/folder-window.test.ts` | 생성 | 자리 계산과 기억 값 읽기(0 이하 크기, 자리 없는 크게 포함) | R1, R3, R4, R5 |
| `tests/e2e/fixtures.ts` | 수정 | `placeFolderWindow`(창 자리를 미리 기억시킴) | R8 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 패널 칸 시험을 떠 있는 창 시험으로 바꿈(움직임이 있을 때 다시 열기, 화면이 줄었다 커지기, 크게/되돌리기·움직이지 않은 누르기는 기억 없음 포함), 끌기 시험은 창을 타일 아래에 두고 실행(창 아래에서 들어오는 빈칸 순서 맞춤) | R1~R5, R8 |
| `tests/e2e/folders.spec.ts` | 수정 | 바깥 누르기는 창을 닫지 않음 | R6 |
| `tests/e2e/home.spec.ts` | 수정 | 두 줄 고정 시험을 보기 따르기 시험으로 바꿈, 바깥과 창에 함께 보이는 타일 시험은 창을 아래에 둠 | R7, R8 |
| `docs/DECISIONS.md` | 수정 | "따로 뜨는 폴더 창 (044)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 044 이후 상태(폴더·키보드·018 줄 포함), 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 044 | — |

## 설계와 달라진 점

없음.
