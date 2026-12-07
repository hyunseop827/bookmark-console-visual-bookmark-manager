# 053 한국어와 영어 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/messages.ts` | 생성 | 한국어·영어 사전(영어 단수 `enOne`, 크롬 표면 글 포함) | R1, R4, R5 |
| `src/gallery/i18n.ts` | 생성 | 언어 고르기·기억, `t`·`num`·`locale`, `applyI18n` | R1~R4 |
| `src/gallery/index.html` | 수정 | 고정 글에 `data-i18n*` 키, 설정 패널 언어 메뉴 | R1, R3 |
| `src/gallery/gallery.ts` | 수정 | 맨 먼저 `applyI18n()`, 알림·오류·개수·시계 등 `t`·`num`·`locale`, 같은 수 태그 이름 순 라틴 먼저 고정 | R1, R4, R6 |
| `src/gallery/palette.ts` | 수정 | 언어 메뉴(기억 후 다시 열기, 다시 열리면 설정을 열고 메뉴에 포커스), 색 이름·제목 `t`, 배경 짧은 이름 | R1, R3 |
| `src/gallery/gallery.css` | 수정 | 언어 메뉴 자리 | R3 |
| `src/gallery/{view,sort,theme,search,rail,dock,shortcuts,backdrop}.ts` | 수정 | 이름 목록을 읽을 때 번역(getter), 배경 `name` | R1, R4 |
| `src/gallery/{render,shortcuts-window,tag-editor,thumbnail-editor,folder-window,folder-name,photo-store}.ts` | 수정 | 글을 `t`로 | R1, R4 |
| `src/storage/thumbnail-store.ts` | 수정 | 주소 오류·용량 오류 `t` | R1 |
| `src/storage/metadata-store.ts` | 수정 | 같은 수 태그 이름 순 라틴 먼저 고정 | R6 |
| `src/background/capture.ts` | 수정 | 우클릭 메뉴·툴팁·결과를 `t`(크롬 언어) | R5 |
| `src/manifest.json` | 수정 | `__MSG_*__`, `default_locale: en` | R5 |
| `src/_locales/{ko,en}/messages.json` | 생성 | 이름·설명·툴바 제목 | R5 |
| `tests/unit/i18n.test.ts` | 생성 | 사전 완전성, HTML 키, 자동 언어, 채우기·단수, 목록 이름 영어 | R1, R2, R4 |
| `tests/unit/manifest.test.ts` | 수정 | 단축키 설명 `__MSG_actionTitle__`, `_locales` 시험 | R5 |
| `tests/unit/backdrop.test.ts` | 수정 | 테마 배경 예에 `name` | R6 |
| `tests/e2e/fixtures.ts` | 수정 | `locale: 'ko-KR'`·`--lang=ko`, `openPalette` 내보냄 | R2, R6 |
| `tests/e2e/palette.spec.ts` | 수정 | Tab 순서에 언어 메뉴 | R3, R6 |
| `tests/e2e/language.spec.ts` | 생성 | 영어 고르기·유지·남은 한글·한국어로 돌아옴 | R3, R4 |
| `docs/STORE.md` | 수정 | 이름 바꿀 곳(`_locales`의 `appName`)과 기본 언어 en 안내 | R5 |
| `docs/DECISIONS.md` | 수정 | "한국어와 영어 (053)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 053 이후 상태, 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 053 | — |

## 설계와 달라진 점

없음.
