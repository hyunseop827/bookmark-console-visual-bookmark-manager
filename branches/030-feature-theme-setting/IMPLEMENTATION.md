# 030 테마 설정 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/theme.ts | 생성 | `THEME_CHOICES`, `THEME_KEY`, `isThemeChoice`, `readTheme`, `saveTheme`, `resolveTheme`, `applyTheme`, `startTheme`(시스템 변화·다른 탭·저장소 지움 따라가기), 이 페이지에서 고른 값은 `data-theme-choice`에 두고 먼저 읽음(다른 탭 저장 때 지움) | R1~R4 |
| src/gallery/theme-boot.ts | 생성 | 머리에서 `startTheme()` | R4 |
| scripts/build.mjs | 수정 | 빌드 입력에 `gallery/theme-boot.ts` | R4 |
| src/gallery/index.html | 수정 | `<head>`의 `theme-boot.js`, 도구 줄의 테마 메뉴 | R1, R4 |
| src/gallery/gallery.css | 수정 | 다크 토큰을 `:root[data-theme='dark']`로(값 그대로), `color-scheme` light/dark, 머리 주석 | R2, R5 |
| src/gallery/gallery.ts | 수정 | 테마 메뉴 채우기·바꾸기·다른 탭 따라가기 | R1, R3 |
| tests/unit/theme.test.ts | 생성 | `resolveTheme`, `isThemeChoice` | R2 |
| tests/unit/release.test.ts | 수정 | 기본 빌드의 source map 목록에 `gallery/theme-boot.js.map` | R6 |
| tests/e2e/theme.spec.ts | 수정 | 시스템 따라가기 시험 이름과 `color-scheme`, 테마 메뉴 시험(다른 탭 저장소 지움 포함), 저장소 없이·쓰기만 실패해도 고른 테마 유지 시험 | R1~R5 |
| docs/DECISIONS.md | 수정 | 테마 줄 | - |
| docs/HANDOFF.md | 수정 | 030 상태, 시험 수(단위 253, 브라우저 92) | - |
| .workflow/PROJECT_CONTEXT.md | 수정 | 상태 줄 | - |

## 설계와 달라진 점

없음.
