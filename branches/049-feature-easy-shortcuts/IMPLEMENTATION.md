# 049 쉬운 단축키 설정 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/manifest.json` | 수정 | `_execute_action`에 `suggested_key` Alt+Shift+B, `capture-thumbnail` 명령 삭제 | R1, R2 |
| `src/background.ts` | 수정 | 단축키 캡처(`commands.onCommand`) 삭제 | R2 |
| `src/background/capture.ts` | 수정 | `CAPTURE_COMMAND` 삭제, 설명 주석 | R2 |
| `src/gallery/shortcuts-window.ts` | 수정 | `openGalleryKey`, 어디서든 열기 칸(키 또는 세 단계), 포커스·보이기 때 갱신 | R3, R4 |
| `src/gallery/gallery.ts` | 수정 | `offerShortcut`(처음 한 번 알림, `gallery.shortcutHint`), 단축키 창 열기 | R6 |
| `src/gallery/index.html` | 수정 | 단축키 창 구성(어디서든 열기 칸과 크롬 화면 이름대로의 세 단계, "이 페이지에서", 접힌 바꿀 수 없는 키, 버튼) | R3, R5 |
| `src/gallery/gallery.css` | 수정 | 어디서든 열기 칸·단계·접힌 목록 | R3, R5 |
| `tests/unit/manifest.test.ts` | 수정 | 명령 기대값 | R1, R2 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 설치된 키, 키가 없을 때 세 단계(줄 이름)·갱신·알림 | R1, R3~R6 |
| `docs/STORE.md`, `docs/PRIVACY.md` | 수정 | 캡처는 우클릭 메뉴로만 | R2 |
| `docs/DECISIONS.md` | 수정 | "쉬운 단축키 설정 (049)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 049 이후 상태, 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄, §8 권한, §9 단축키 | — |

## 설계와 달라진 점

없음.
