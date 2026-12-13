# 075 설계 — 이름을 Bookmark Console로 바꾸고 스토어 등록 자료 준비

## 요청

> 그러면 지금 내가 해야할게 뭔데 정확하게? 그리고 너가 할건뭐고 딱딱 나눠봐

> 1. 이름은 북마크 매니저 느낌이 어떨까
> 2. 연락처 메일은 그냥 gustjq2580@gmail.com로 하고 만약 뭔가 더 커진다면 바꿀 수 있나?
> 3. 2단계는 일단 내가 할게 나ㅓㅁ지는

> Bookmark Console – Visual Bookmark Manager
> 이걸로 가고 싶어 내가 그동안 해야할꺼 ?

## 목표

사용자가 정한 이름 `Bookmark Console – Visual Bookmark Manager`로 확장과 문서를 바꾸고, A가 나눈 "제가 할 일(075)"을 한다. 사용자는 이를 받아 이름을 정하고 그동안 자기 일을 물었다.

- 확장 이름 바꾸기(확장·환영 문구·단축키 안내·문서)
- 스크린샷 다시 찍기와 작은 홍보 타일(440×280)
- 영어 등록 문안
- 방침에 메일 채우기
- 전체 시험과 올릴 zip

등록비·약관·계정 설정·방침 공개·대시보드 제출은 사용자 몫이라 이 작업에 없다.

## 완료 조건

- R1 확장 이름
  - `src/_locales/en/messages.json`의 `appName`이 `Bookmark Console – Visual Bookmark Manager`, `src/_locales/ko/messages.json`이 `북마크 콘솔 – 비주얼 북마크 매니저`이고 둘 다 75자 이하다.
  - `actionTitle`은 `Open Bookmark Console`·`북마크 콘솔 열기`다. 캡처 결과를 보인 뒤 돌아가는 툴바 툴팁(`messages.ts`의 `action.title`)도 같다.
  - `npm run build`로 만든 `dist/_locales`도 같다.
- R2 갤러리 안의 이름
  - 환영 제목이 `북마크 콘솔에 오신 것을 환영합니다`·`Welcome to Bookmark Console`이다.
  - 단축키 창 2단계는 한국어가 `‘북마크 콘솔’(영어 화면은 Bookmark Console) 아래`로, 영어가 `Under “Bookmark Console”,`로 시작한다(`index.html`의 처음 글도 한국어와 같다).
  - 갤러리 탭 제목·숨은 h1·설정 패널의 이름 칸은 갤러리 언어의 이름 부분이다(`북마크 콘솔`·`Bookmark Console`). 영어 갤러리에는 언어 이름 말고 한글이 없다(053).
  - 백업 내보내기 파일 이름은 `bookmark-console-backup-<날짜>-<시각>.json`이다. 파일 안의 표지 `app: "bookmark-gallery"`는 그대로다.
  - `src/`·`tests/`·`scripts/`에 `Bookmark Tile Gallery`·`북마크 갤러리`·`Bookmark Gallery`가 남지 않는다.
- R3 홍보 타일
  - `npm run screenshots`가 스크린샷 뒤에 `release/promo-small.png`를 440×280, 알파 없는 PNG(색 형식 2)로 만든다.
  - 그림에 앱 아이콘과 `Bookmark Console`, `Visual Bookmark Manager`가 잘리지 않고 보인다.
- R4 스크린샷: 같은 명령이 지금 화면으로 `release/screenshot-1.png`(다크)·`release/screenshot-2.png`(라이트)를 1280×800으로 다시 만든다.
- R5 등록 문안: `docs/STORE.md`에 다음이 있다.
  - 새 이름
  - 지금 기능에 맞춘 한국어 상세 설명(폴더 모양 넷 074, 백업 073, 한국어·영어 053 포함)
  - 영어 등록 문안(짧은 설명·상세 설명)
  - 짧은 설명은 manifest의 `appDescription`과 같고, 두 언어 모두 132자 이하다.
  - 개인정보 보호 탭의 영어 답(단일 목적·권한별 사유·원격 코드·데이터 사용)
- R6 개인정보처리방침: `docs/PRIVACY.md`의 한국어·영어 모두 다음과 같다.
  - 새 이름, 연락처 `gustjq2580@gmail.com`, 시행일 2026-12-13
  - `<연락처 이메일>`·`<contact email>` 자리표시가 없다.
- R7 배포 zip: `npm run package`가 `release/bookmark-console-0.1.0.zip`을 만든다.
  - zip 안의 `manifest.json` 이름은 `__MSG_appName__`이다.
  - `_locales/en|ko/messages.json`에 R1의 이름이 있다.
  - `.map` 파일이 없다.
- R8 문서
  - `docs/PUBLISH_GUIDE.md`: 이름 [x], zip 이름, 홍보 타일, 연락처 메일을 반영한다.
  - `.workflow/PROJECT_CONTEXT.md`: 제목, 상태 줄(075), 미정 사항의 확장 이름 [x], "실행·검증 명령"의 스크린샷 명령(홍보 타일)과 zip 이름을 반영한다.
  - `docs/DECISIONS.md`: 075 절이 있다.
  - `docs/HANDOFF.md`: 075와 다음 번호 076을 반영한다.
- R9 빌드와 전체 시험(`npm run check`)이 통과한다.

## 설계와 이유

**이름**
- 영어는 사용자가 쓴 글자 그대로 쓴다. 엔 대시(–)이고 앞뒤에 빈칸이 있으며, 42자다.
- 한국어는 앞서 사용자에게 보인 제목 `북마크 콘솔 – 비주얼 북마크 매니저`이고, '비주얼'은 표준 표기다. 크롬과 스토어는 크롬 언어에 맞는 `_locales`의 이름을 보인다.
- 툴바 글(`actionTitle`, 단축키 명령 설명에도 쓰임)은 이름에 맞춰 `Open Bookmark Console`·`북마크 콘솔 열기`로 바꾼다.
  - 캡처 결과를 보인 뒤 툴팁을 되돌리는 글(`messages.ts`의 `action.title`)은 053부터 같은 글을 따로 들고 있다. 함께 바꾸고, 둘이 같은지 단위 시험으로 지킨다.

**환영 제목**
- 이름 부분만 넣는다(`북마크 콘솔`·`Bookmark Console`). 인사 문장에 설명(– Visual Bookmark Manager)까지 들어가면 너무 길다.
- 환영 창은 갤러리 언어를 따른다(053).

**탭 제목과 설정 패널 이름 칸(071)**
- 탭 제목·숨은 h1(`app.title`)은 이름을 정하기 전의 `북마크 갤러리`·`Bookmark Gallery`였다. `Bookmark Gallery`는 같은 이름의 확장이 있어 뺀 이름이기도 하므로 `북마크 콘솔`·`Bookmark Console`로 바꾼다.
- 설정 패널 이름 칸은 071부터 크롬이 보이는 이름(`chrome.runtime.getManifest().name`, 크롬 언어)을 보였다. 그때는 두 언어 이름이 같아 어느 언어를 따르든 같았다.
- 이제 한국어 이름이 한글이라, 크롬 언어를 따르면 영어 갤러리에 한글이 생겨 053의 규칙(영어 화면에는 언어 이름 말고 한글이 없음)을 어긴다. 그래서 탭 제목과 같은 `app.title`을 보인다(갤러리 언어). 크롬이 보이는 이름은 설명(– Visual Bookmark Manager)까지 있어 버전 옆에 너무 길기도 하다.

**단축키 2단계**
- 크롬 단축키 화면은 크롬 언어의 이름을 보인다.
- 그래서 한국어 글은 기존 "(영어 화면은 …)" 방식으로 두 이름을 함께 적고, 영어 글은 영어 이름만 적는다.
- 크롬이 보이는 전체 이름 대신 이름 부분만 적는다. 목록에서 전체 이름이 그 낱말로 시작해 찾을 수 있다.

**백업 파일 이름(073)**
- 내보내는 파일 이름은 사용자가 받는 이름이라 `bookmark-console-backup-<날짜>-<시각>.json`으로 바꾼다.
- 파일 안의 표지 `app: "bookmark-gallery"`와 사진 저장소(IndexedDB) 이름은 사용자에게 보이지 않고, 바꾸면 옛 백업 파일과 이 PC의 사진을 읽지 못하므로 그대로 둔다.
- 가져오기는 파일 이름을 보지 않으므로(`.json` 파일이면 고를 수 있음) 옛 이름의 백업 파일도 그대로 가져온다.

**홍보 타일**
- 440×280 작은 홍보 타일만 만든다. 대형 홍보 타일(1400×560)은 스토어 첫 화면에 뽑힐 때만 쓰이므로 만들지 않는다.
- 작은 홍보 타일은 언어마다 바꿀 수 없어 영어로 쓴다.
- 구성
  - 깊은 바다색 바탕에 아이콘의 바다색(#67E8F9 → #0EA5E9 → #2563EB) 빛을 둔다.
  - 왼쪽에 앱 아이콘(`src/icons/icon.svg` 그대로), 오른쪽에 `Bookmark` / `Console`(두 줄)과 `Visual Bookmark Manager`를 둔다.
  - 아래에 작은 타일 줄을 두어 타일 갤러리임을 보인다.
- 글꼴은 갤러리와 같은 시스템 글꼴이라 돌린 PC의 글꼴로 그려진다.

**홍보 타일을 만드는 방법**
- `scripts/screenshots.mjs`가 스크린샷 두 장 뒤에 Playwright의 Chromium으로 그린다(아이콘·스크린샷과 같은 도구라 새 의존성이 없다).
- `package.json`을 바꾸지 않으려고 새 npm 명령을 만들지 않고 `npm run screenshots`에 더한다. 둘 다 스토어 그림이라 한 명령이 맞다.
- 아이콘 파일을 읽지 못하면 오류로 끝나고 홍보 타일을 쓰지 않는다(스크린샷은 그 전에 저장돼 있다).
- 결과는 스크린샷처럼 커밋하지 않는 `release/`에 둔다.

**zip과 버전**
- zip 이름은 `bookmark-console-<버전>.zip`이다.
- npm 패키지 이름(`package.json`의 `name`)은 그대로 둔다. 사용자에게 보이지 않고, 바꾸면 `package-lock.json`까지 바뀌어 얻는 것 없이 설정 파일만 흔든다.
- 버전은 첫 출시라 0.1.0 그대로 둔다.

**방침과 등록 문안**
- 방침은 이름과 연락처가 바뀌므로 시행일을 이 판의 날짜(2026-12-13)로 한다.
- 연락처는 사용자가 정한 메일이다.
- 등록 문안은 대시보드에 붙여 넣을 글이다.
  - 스토어 기본 언어가 영어(`default_locale: en`)라 영어 설명이 필요하다.
  - 개인정보 보호 탭은 언어가 하나라 검토자가 읽기 쉬운 영어 답을 함께 둔다.
  - 짧은 설명(요약)은 대시보드에서 따로 쓰지 않고 manifest의 `appDescription`이 그대로 들어간다. 그래서 `appDescription`을 태그와 '개발자 서버 없음'을 담은 문장으로 다시 쓰고 132자 이하로 둔다.

**스크린샷**: 071~074가 화면을 바꿨으므로 스크립트 내용은 그대로 두고 다시 찍기만 한다.

## 영향 범위

- 확장 이름: `src/_locales/ko|en/messages.json`
- 갤러리 글: `src/gallery/messages.ts`, `src/gallery/index.html`, `src/gallery/palette.ts`, `src/gallery/backup.ts`(백업 파일 이름)
- 스크립트: `scripts/screenshots.mjs`, `scripts/package.mjs`
- 시험: `tests/unit/manifest.test.ts`, `tests/e2e/welcome.spec.ts`, `tests/e2e/top-bar.spec.ts`, `tests/e2e/shortcuts.spec.ts`, `tests/e2e/language.spec.ts`, `tests/e2e/capture.spec.ts`, `tests/e2e/entry.spec.ts`, `tests/e2e/smoke.spec.ts`, `tests/unit/backup.test.ts`, `tests/e2e/backup.spec.ts`
- 문서: `docs/STORE.md`, `docs/PRIVACY.md`, `docs/PUBLISH_GUIDE.md`, `docs/DECISIONS.md`, `docs/HANDOFF.md`, `.workflow/PROJECT_CONTEXT.md`
- 저장 데이터·권한·동작은 바뀌지 않는다.

## R별 검증 방법

- R1
  - `npx vitest run tests/unit/manifest.test.ts`: 두 언어의 이름·툴바 글 값, 75자 이하, `action.title`이 `actionTitle`과 같은지를 확인한다.
  - `npx playwright test tests/e2e/capture.spec.ts`: 캡처 결과를 보인 뒤 툴팁이 `북마크 콘솔 열기`로 돌아오는지 확인한다.
  - `npm run build` 뒤 `dist/_locales/*/messages.json`을 확인한다.
- R2
  - `npx playwright test tests/e2e/welcome.spec.ts tests/e2e/top-bar.spec.ts tests/e2e/shortcuts.spec.ts tests/e2e/language.spec.ts tests/e2e/entry.spec.ts tests/e2e/smoke.spec.ts`: 환영 제목, 탭 제목·h1 `북마크 콘솔`(영어 갤러리 탭 제목 `Bookmark Console`), 이름 칸(한국어 `북마크 콘솔`, 영어 `Bookmark Console`), 영어 갤러리에 언어 이름 말고 한글이 없음, 2단계 글을 확인한다.
  - `npx vitest run tests/unit/backup.test.ts`, `npx playwright test tests/e2e/backup.spec.ts`: 백업 파일 이름이 `bookmark-console-backup-`으로 시작하고 표지는 `app: "bookmark-gallery"`인지 확인한다.
  - `grep -rn "Bookmark Tile Gallery\|북마크 갤러리\|Bookmark Gallery" src tests scripts`의 결과가 없어야 한다.
- R3·R4: `npm run screenshots` 뒤 세 PNG의 크기·색 형식을 헤더로 확인하고, 그림을 열어 눈으로 확인한다.
- R5: `npx vitest run tests/unit/manifest.test.ts`로 두 언어의 `appDescription` 값과 132자 이하를 확인한다.
- R5·R6·R8: 문서를 읽고 `grep -n "<연락처 이메일>\|<contact email>\|Bookmark Tile Gallery" docs/*.md`로 남은 자리표시와 옛 이름을 확인한다. DECISIONS의 001 표 줄은 과거 기록이라 예외다.
- R7: `npm run package` 뒤 `unzip -l`과 `unzip -p`로 zip 안 목록·manifest·이름을 확인한다.
- R9: `npm run check`
