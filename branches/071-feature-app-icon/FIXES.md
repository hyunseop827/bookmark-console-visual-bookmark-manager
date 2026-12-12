# 071 FIXES

## ISSUE-001

- 수정: 이름과 버전을 `chrome.runtime.getManifest()`의 `name`·`version`으로 채우고 `chrome.i18n.getMessage`를 쓰지 않음(`src/gallery/palette.ts:210`). getManifest의 이름은 크롬이 `_locales`의 `appName`으로 바꿔 둔 것이고, 리뷰에서 i18n 메시지가 빈 때에도 바른 값이었음. `DESIGN.md` 설계와 이유(설정), `docs/DECISIONS.md` 071 절을 맞춤. 커밋 f932bab.
- 확인: `npm run build` 뒤 `npx playwright test tests/e2e/top-bar.spec.ts -g "the settings end with" --repeat-each=10` → 10 통과(고치기 전 리뷰에서 2/5 실패).

## ISSUE-002

- 수정: `scripts/icons.mjs`가 넷을 모두 그린 뒤 한꺼번에 쓰고, 그림을 읽거나 그리지 못하면 `could not draw src/icons/<파일> at <크기> px: <원인>` 오류로 끝남(종료 코드 1, PNG 그대로). `DESIGN.md`의 R3·설계와 이유(PNG 그리기)·검증 방법에 적음. 커밋 f932bab.
- 확인: 임시 사본(`scripts/`, `src/icons/`, `node_modules` 링크)에서 빈 `icon.svg` → 종료 코드 1, `Error: could not draw src/icons/icon.svg at 48 px: page.evaluate: EncodingError: The source image cannot be decoded.`, PNG 그대로. 없는 `icon-small.svg` → 종료 코드 1, `Error: could not draw src/icons/icon-small.svg at 16 px: ENOENT: …`, PNG 그대로. SVG가 아닌 `icon-small.svg` → 종료 코드 1, EncodingError, PNG 그대로. 정상 → 종료 코드 0, PNG가 커밋본과 같음. 프로젝트의 `npm run icons` 뒤에도 PNG 그대로.

## ISSUE-003

- 수정: `.workflow/PROJECT_CONTEXT.md:7`을 `마지막 업데이트: 2026-12-12`로. 커밋 f932bab.
