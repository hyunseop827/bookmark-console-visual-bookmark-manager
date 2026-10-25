# 001 개발 기반 세팅 — 설계

## 요청

> 순차적으로 진행하되, 일단 끝까지 하는 걸 목표로합니다. 병합도 알아서 합니다. 원격도 설정했으니, 병합 후 푸쉬까지 합니다.
> 결정사항은 일단 추천안대로 하고, 이후 한번에 설명합니다.

작업 목록의 1번 항목: "개발 기반 세팅 (`build`): manifest(MV3) 뼈대, 폴더 구조, 빌드 방식, 시험 도구를 정하고 "실행·검증 명령" 절을 채웁니다."

## 목표

이후 MVP 작업(002~007)이 바로 코드를 더할 수 있도록, 빌드·타입 검사·단위 시험·실제 브라우저 시험이 명령 하나씩으로 돌아가는 기반을 만든다.

## 완료 조건

- R1: `npm ci` 뒤 `npm run build`가 `dist/`를 지우고 새로 만들며, 그 안에 `manifest.json`, `background.js`, `gallery/index.html`, `gallery/gallery.js`, `gallery/gallery.css`가 있다.
- R2: `dist/manifest.json`은 `manifest_version` 3, `background.service_worker`가 `background.js`이고 `type`이 `module`, `action`이 있고, `minimum_chrome_version`이 `"114"`이며, `permissions`·`host_permissions`가 없다.
- R3: `npm run typecheck`가 오류 없이 끝난다.
- R4: `npm test`(Vitest)가 통과하고, 시험이 1개 이상 실행된다.
- R5: `npm run test:e2e`(Playwright)가 `dist/`를 Chromium에 압축해제 확장으로 올려 서비스 워커가 뜨는 것과, `chrome-extension://<ID>/gallery/index.html`에서 제목 `북마크 갤러리`가 보이는 것을 확인하고 통과한다.
- R6: `.workflow/PROJECT_CONTEXT.md`에 "실행·검증 명령" 절이 있고, 설치·빌드·타입 검사·시험·브라우저 시험·실제 실행 방법과 빌드 결과물 경로가 적혀 있으며 "미정"이 없다.
- R7: 루트 `.gitignore`가 `node_modules/`, `dist/`, `test-results/`, `playwright-report/`를 뺀다.

## 설계와 이유

- **언어: TypeScript.** 크롬 API 형식(`@types/chrome`)으로 저장소 키·메시지 구조 실수를 줄인다. 추천안으로 정함.
- **번들러: esbuild + `scripts/build.mjs`.** Vite/CRXJS보다 의존성이 적고, 확장은 개발 서버가 필요 없다. 빌드 스크립트는 `dist/`를 지운 뒤 `src/` 안의 진입점(`background.ts`, `gallery/gallery.ts`)을 ESM으로 묶고, `src/`의 `.ts`가 아닌 파일(manifest, HTML, CSS, 이후 이미지·`_locales`)은 같은 경로로 복사한다. 그래서 정적 파일을 더할 때 스크립트를 고치지 않아도 된다. 디버깅을 위해 소스맵(`.js.map`)도 함께 낸다(스토어 패키징은 출시 작업에서 정한다).
- **단위 시험: Vitest.** 순수 함수(이후 URL 파싱·해시·저장 청크)는 여기서 시험한다. 이번에는 manifest 내용 시험을 둔다.
- **브라우저 시험: Playwright.** `launchPersistentContext`에 `--load-extension`으로 `dist/`를 올리고, 서비스 워커 URL에서 확장 ID를 얻는다. Playwright가 받는 Chromium(`npx playwright install chromium`, 헤드리스)을 쓴다. 실제 실행 확인(공통 지침 3절)은 이 시험으로 한다.
- **manifest 뼈대:** 이름은 미정(§14)이라 가칭 `Bookmark Tile Gallery`로 둔다. 권한은 아직 쓰지 않으므로 넣지 않는다(§4 권한 원칙: 권한은 쓰는 작업에서 이유와 함께 더한다). `minimum_chrome_version` 114는 §8의 `runtime.getContexts` 때문이다. 서비스 워커는 이번에는 빈 모듈이고 002에서 진입점을 넣는다.
- **갤러리 페이지:** `lang="ko"` HTML에 제목 `북마크 갤러리`와 카드가 들어갈 빈 영역만 둔다(요청에 없는 화면 동작은 만들지 않는다).
- **스크립트:** `build`, `typecheck`(tsc --noEmit), `test`(vitest run), `test:e2e`(빌드 후 playwright test), `check`(typecheck + test + test:e2e). `test:e2e`가 빌드를 먼저 하므로 낡은 `dist/`로 시험하지 않는다.

## 영향 범위

새 파일만 생긴다: `package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `scripts/build.mjs`, `src/**`, `tests/**`, `.gitignore`, `.workflow/PROJECT_CONTEXT.md`(절 추가). 기존 코드는 없다.

## R별 검증 방법

- R1: `rm -rf node_modules dist && npm ci && npm run build` 뒤 `find dist -type f`로 다섯 파일 확인. 빌드 전 `dist/stale.txt`를 만들어 두고 빌드 뒤 사라지는지 확인.
- R2: 단위 시험 `tests/unit/manifest.test.ts`가 `src/manifest.json`을 검사하고, `dist/manifest.json`이 원본과 같은지 `cmp`로 확인.
- R3: `npm run typecheck` 종료 코드 0.
- R4: `npm test` 출력에서 통과한 시험 수 확인.
- R5: `npm run test:e2e` 통과.
- R6: `.workflow/PROJECT_CONTEXT.md` 다시 읽기, `grep -n 미정`으로 그 절에 없는지 확인.
- R7: `git check-ignore -v node_modules/ dist/ test-results/ playwright-report/`.
