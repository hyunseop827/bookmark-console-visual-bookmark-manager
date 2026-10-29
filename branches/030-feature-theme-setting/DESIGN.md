# 030 테마 설정 — 설계

## 요청

> … 또한 지금 느낌이 콘솔 느낌이 아니라 그냥 lofi 느낌인데 최대한 라이트테마, 다크테마, 시스템 설정에 맞춰서 이렇ㄱ ㅔ나눠서 일단 해보자.. 테마는 아예 그냥 다른 작업으로 다 뺴게. … 일단 각각 작업을 브랜치로 나누고 해당 브랜치를 선형적으로 싹 마무리합니다. 이후 병합 후 메인에 푸쉬까지 합니다.

## 목표

테마를 따로 고를 수 있게 한다: 시스템 설정을 따르기, 라이트, 다크. (색과 분위기 자체를 바꾸는 테마 작업은 이 요청에서 "다른 작업으로 다 빼게"라고 했으므로, 이 작업은 고르는 장치와 세 가지 선택까지로 한다.)

## 완료 조건

- R1: 머리글 도구 줄에 테마 메뉴(`테마`)가 있고, 항목은 `시스템 테마`·`라이트`·`다크`이며 처음은 `시스템 테마`다.
- R2: `시스템 테마`면 크롬의 모양 설정(페이지에는 `prefers-color-scheme`)에 따라 라이트·다크가 보이고, 설정이 바뀌면 바로 따라간다. `라이트`·`다크`는 시스템 설정과 상관없이 그 테마다.
- R3: 고른 것은 이 PC에 기억되어(`localStorage` `gallery.theme`) 다시 열어도 그대로이고, 저장소를 쓸 수 없으면 그 페이지 동안만 기억한다. 다른 갤러리 탭에서 바꾸면 이 탭도 따라간다.
- R4: 페이지는 처음 그릴 때부터 고른 테마로 보인다(다른 테마로 잠깐 보였다가 바뀌지 않음).
- R5: 테마 색 값(024의 토큰)은 바뀌지 않는다. 페이지의 `color-scheme`은 보이는 테마와 같다(`light` 또는 `dark`).
- R6: `npm run check`가 통과한다.

## 설계와 이유

- 보이는 테마는 `<html data-theme="light|dark">` 하나로 정하고, CSS는 `:root`(라이트)와 `:root[data-theme='dark']`(다크) 두 토큰 묶음만 둔다. 이전의 `@media (prefers-color-scheme: dark)`는 스크립트(`theme.ts`)가 시스템 설정을 읽어 `data-theme`을 정하는 것으로 대신한다(같은 토큰 묶음을 두 번 쓰지 않으려고).
- 처음부터 고른 테마로 그리려면 그리기 전에 `data-theme`이 있어야 한다. 확장 페이지는 인라인 스크립트를 쓸 수 없으므로(MV3 CSP), 작은 별도 스크립트 `gallery/theme-boot.js`를 `<head>`에 모듈이 아닌 일반 스크립트로 넣어 동기로 실행한다(빌드 입력에 추가).
- 기억은 정렬·검색 범위와 같이 이 PC에만 둔다(`localStorage`). PC마다 화면 환경이 달라 따로 고르는 편이 자연스럽고, `storage.sync` 쓰기 한도를 쓰지 않는다.
- 메뉴는 정렬과 같은 모양의 선택 상자로 둔다(도구 줄의 모양을 맞춤).
- 저장된 값이 세 선택이 아니면(다른 버전·손으로 바꾼 값) `시스템 테마`로 본다(R1의 처음 값과 같음).
- 이 페이지에서 고른 값은 늘 `<html data-theme-choice>`에도 두고 저장된 값보다 먼저 본다(저장소를 아예 쓸 수 없거나 쓰기만 실패해도 그 페이지 동안 유지). 다른 탭이 저장한 값이 오면 이 표시를 지워 그 값을 따른다. 머리 스크립트(`theme-boot.js`)와 갤러리 스크립트는 따로 묶여 서로의 변수를 볼 수 없으므로, 둘 다 읽을 수 있는 이 자리에 둔다.
- 다른 탭에서 저장소를 통째로 지우면(`storage` 이벤트의 key가 null) 그 탭도 `시스템 테마`로 돌아간다.

## 영향 범위

- 생성: `src/gallery/theme.ts`, `src/gallery/theme-boot.ts`, `tests/unit/theme.test.ts`
- 수정: `scripts/build.mjs`(빌드 입력), `src/gallery/index.html`(머리 스크립트, 메뉴), `src/gallery/gallery.css`(다크 토큰을 `data-theme`으로, `color-scheme`), `src/gallery/gallery.ts`(메뉴), `tests/e2e/theme.spec.ts`, `tests/unit/release.test.ts`, `docs/DECISIONS.md`, `docs/HANDOFF.md`, `.workflow/PROJECT_CONTEXT.md`(상태 줄)

## R별 검증 방법

- R1~R4: 브라우저 시험 — 메뉴 항목과 처음 값, 시스템 라이트에서 `다크`, 시스템 다크에서 `라이트`, 강제 테마는 시스템이 바뀌어도 그대로, 다시 열어도 기억, `DOMContentLoaded` 때 이미 `data-theme`, `시스템 테마`로 돌리면 시스템을 따름. 기존 시험 "follows the system theme"(시스템 라이트·다크에 따라 배경색, `color-scheme`).
- R2: 단위 — `resolveTheme`, `isThemeChoice`.
- R5: diff에서 토큰 값이 그대로인지 확인.
- R6: `npm run check`.
