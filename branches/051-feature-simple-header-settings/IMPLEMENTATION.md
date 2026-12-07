# 051 단순한 머리글과 설정 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/index.html` | 수정 | 상태 줄은 시계·(숨은) 동기화 줄·숨은 `#count`만; `단축키` 단추 삭제, `테마` 단추를 `설정`으로, 패널 끝에 `#shortcuts-button` 줄; 독 빈 화면을 아이콘과 숨은 안내로 | R1, R3, R5 |
| `src/gallery/gallery.css` | 수정 | 상태 줄 판 삭제·날짜 글자색, 숫자 스타일 삭제, `.tool-settings` 톱니 아이콘, `.palette-shortcuts`, `--tile-bg`와 타일 상자, 타일 간격 12px, 끄는 빈칸은 상자 없이, 독 빈 화면 아이콘, `.home-sync[hidden]`, 쓰지 않는 `.gallery-count`·`.tool-shortcuts` 삭제 | R1, R3~R5 |
| `src/gallery/gallery.ts` | 수정 | `showStats` 삭제, 섞기 순위 삭제, 동기화 줄은 문제가 있을 때만 | R1, R2 |
| `src/gallery/shortcuts-window.ts` | 수정 | 단축키 창을 닫을 때 포커스가 사라졌으면 `설정` 단추로 | R3 |
| `src/gallery/dock.ts` | 수정 | 주석, 쓰지 않는 `percent` 삭제 | R5 |
| `tests/unit/rail.test.ts` | 수정 | `percent` 시험 삭제 | R5 |
| `src/gallery/palette.ts` | 수정 | 단축키 줄을 누르면 패널 닫기, 단추 title | R3 |
| `src/gallery/sort.ts` | 수정 | `shuffle` 삭제, `sortEntries` 인자 셋 | R2 |
| `src/gallery/shortcuts.ts` | 수정 | `T` 동작 이름·키 안내를 설정으로 | R3 |
| `tests/unit/sort.test.ts`, `tests/unit/shortcuts.test.ts` | 수정 | 정렬 세 가지, 동작 이름 | R2, R3 |
| `tests/e2e/home.spec.ts` | 수정 | 머리글(시간·날짜·설정만), 독 빈 화면 아이콘, 키 안내, 불투명 판 대상, 폴더 창 줄 개수 | R1, R3~R5 |
| `tests/e2e/palette.spec.ts` | 수정 | Tab 순서에 단축키 줄, 설정 패널 시험(닫은 뒤 포커스) | R3 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 설정을 연 뒤 단축키, 동작 이름 | R3 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 정렬 세 가지, 저장된 shuffle | R2 |
| `docs/DECISIONS.md` | 수정 | "단순한 머리글과 설정 (051)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 051 이후 상태, 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 051 | — |

## 설계와 달라진 점

없음.
