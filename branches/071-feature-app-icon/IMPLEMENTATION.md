# 071 구현 — 바다 앱 아이콘 적용

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/icons/icon.svg` | 생성 | 바다 아이콘 원본(08-sea와 같은 도형·색, viewBox `4 4 120 120`로 판이 상자를 채움, 120×120) | R1, R5~R7 |
| `src/icons/icon-small.svg` | 생성 | 16·32px용 그림(16px 격자, 판이 꽉 참, 큰 배지·굵은 체크) | R1 |
| `src/icons/icon-{16,32,48,128}.png` | 수정 | `npm run icons`로 다시 그림(16·32는 작은 그림, 48·128은 원본, 128만 16px 투명 여백) | R1, R2 |
| `scripts/icons.mjs` | 수정 | 손으로 쓴 래스터라이저를 지우고 Playwright Chromium 캔버스로 SVG를 그려 node:zlib PNG로 씀(크기·그림·여백 표 `ICONS`). 넷을 모두 그린 뒤 한꺼번에 쓰고, 못 그리면 파일 이름·크기를 담은 오류(ISSUE-002) | R1~R3 |
| `src/gallery/index.html` | 수정 | 파비콘 링크 둘(16·32px PNG), 상단 바 첫 요소 `img.gallery-brand`, 설정 `.palette-credit` 맨 앞에 아이콘과 이름·버전 줄 | R4~R6 |
| `src/gallery/gallery.css` | 수정 | `.gallery-brand`(34px, 모서리 23.3%, 그림자, 1000px 이하 숨김), `.palette-credit` 두 칸 격자와 `.palette-about-icon`·`.palette-about`·`.palette-app-name`, `.welcome-icon` 모서리 23.3% | R5~R7 |
| `src/gallery/palette.ts` | 수정 | 이름과 버전을 `chrome.runtime.getManifest()`의 `name`·`version`으로 채움(버전은 `t('settings.version')`). 처음의 `chrome.i18n.getMessage('appName')`은 ISSUE-001로 바꿈 | R6 |
| `src/gallery/messages.ts` | 수정 | `settings.version`(버전 {version} / Version {version}) | R6 |
| `src/gallery/welcome.ts` | 수정 | 머리 그림을 `../icons/icon.svg`로 | R7 |
| `tests/unit/release.test.ts` | 수정 | PNG를 풀어 128px 여백·가장자리·색, 16·32·48px 채움을 보는 시험 하나 | R1, R2 |
| `tests/e2e/top-bar.spec.ts` | 수정 | 설정 시험에 아이콘·이름·버전(한국어·영어)·배치, 새 시험(파비콘, 상단 바 아이콘 자리·폭별 숨김) | R4~R6 |
| `tests/e2e/welcome.spec.ts` | 수정 | 환영 창 아이콘의 주소·불러옴·72px | R7 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 마지막 업데이트 날짜(ISSUE-003), 상태 줄에 071, §17 아이콘 명령 | R9 |
| `docs/HANDOFF.md` | 수정 | 071 이후, 앱 아이콘 줄, 시험 수(단위 392·브라우저 250), 다음 번호 072 | R9 |
| `docs/DECISIONS.md` | 수정 | `바다 앱 아이콘 (071)` 절 | R9 |
| `docs/PUBLISH_GUIDE.md` | 수정 | 0단계 아이콘 줄을 정함으로 | R9 |
| `design/logo-ios/README.md` | 수정 | `고른 안 (071)` 절 | R9 |

## 설계와 달라진 점

- 상단 바 아이콘이 보이는 폭: 처음 설계는 721px 이상이었으나, 기존 시험(`tests/e2e/language.spec.ts`의 저장 경고 확인)에서 721px 바가 28px 넘쳐 재 보니 긴 영어 날짜와 저장 경고가 함께면 749px부터 들어갔다. 독과 같은 기준(1001px 이상)으로 바꾸고 `DESIGN.md`의 R5·설계와 이유·검증 방법을 고쳤다.
- 32px PNG도 작은 크기용 그림을 쓴다(설계에 적은 대로, 툴바·탭의 2배 화면용).
- 리뷰 A 1차의 ISSUE-001(설정의 이름이 빈칸), ISSUE-002(`npm run icons`의 실패 동작), ISSUE-003(마지막 업데이트 날짜)을 고치고 `DESIGN.md`의 R3·R9·설계와 이유·검증 방법을 맞췄다.

## 확인

- `npm run typecheck` 통과, `npm test` 단위 392개 통과.
- `npm run build` 뒤 `npx playwright test tests/e2e/top-bar.spec.ts tests/e2e/welcome.spec.ts tests/e2e/smoke.spec.ts` 8개 통과, `tests/e2e/language.spec.ts tests/e2e/home.spec.ts tests/e2e/palette.spec.ts`는 1001px 기준으로 바꾼 뒤 `language.spec.ts`·`top-bar.spec.ts` 6개 통과(바꾸기 전 home·palette 통과).
- `npm run icons` 두 번째 실행에서 PNG 넷이 바뀌지 않음(shasum 같음).
- 화면: 다크·라이트 1440px 상단 바·설정, 환영 창, 721·720·360px 바를 찍어 봄.
- ISSUE 수정 뒤: `npm run typecheck` 통과, `npx playwright test tests/e2e/top-bar.spec.ts -g "the settings end with" --repeat-each=10` 10개 통과, `npm run icons` 뒤 PNG 그대로, 임시 사본에서 빈 `icon.svg`·없는 `icon-small.svg`·SVG가 아닌 `icon-small.svg`는 종료 코드 1과 파일 이름 오류, PNG 그대로(정상 입력은 종료 코드 0, PNG 같음).
