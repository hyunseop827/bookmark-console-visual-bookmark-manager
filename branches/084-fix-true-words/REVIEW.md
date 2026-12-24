# 084 저장소의 새 주소와 방침에 맞춘 말
상태: 병합 가능

## A 1차

대상 커밋: cd1ca85 (리뷰: 서브 에이전트)

차단 0, 권고 3. 권고 1~3은 ISSUE-001~003이다. 아래는 리뷰가 돌려준 말을 옮긴 것이다.

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | 빌드한 `dist/`를 Chromium에 올려 두 링크를 직접 눌렀다. 'GitHub에서 보기'는 새 주소를, '바뀐 점'은 그 아래 `/blob/main/CHANGELOG.md`를 열었다(ko-KR·en-US·ja-JP). 두 새 주소는 로그인 없이 200, 옛 주소 둘은 301로 새 주소에 넘어간다. `LICENSE:1`은 새 주소다. `branches/` 밖에 남은 옛 주소는 `docs/DECISIONS.md:502`(068 절) 하나다 |
| R2 | 참 | `origin`의 fetch·push가 모두 새 주소다. `git fetch --dry-run origin`과 `git ls-remote`가 exit 0이다(원격 참조를 바꾸지 않으려고 `--dry-run`으로 함) |
| R3 | 참 | 두 언어의 `previews.only`가 방침의 문장을 글자 그대로 담는다. `index.html`에 박힌 글은 `messages.ts`의 한국어와 같다. 두 언어의 화면을 찍어 보았다 |
| R4 | 참 | 환영 셋째 안내의 제목(두 언어)과 영어 짧은 설명의 끝 문장이 방침 첫 줄과 같다. 영어 설명은 125자이고 `docs/STORE.md:9`와 같다. 크롬 언어가 en-US·en-GB·ja면 새 영어 설명이, ko면 기존 한국어 설명이 나온다 |
| R5 | 참(사용자가 뺀 노트북 전체 시험은 빼고 판정) | `src/`에서 바뀐 것은 파일 5개의 글과 주소뿐이다. manifest, 권한, 저장, 요청 코드는 그대로다. 뺀 것을 대신하는 GitHub의 확인은 cd1ca85에서 성공으로 끝났다(실행 51601719068) |
| R6 | 참 | 로드맵 세 줄이 `[x]`와 (084)이고 `CHANGELOG.md` '다음 버전'에 세 줄이 있다. `storage` 사유 줄은 main과 같다. 3절에 GitHub 확인 결정이 `[x]`로, 작업 방식 문서에 적는 일이 `[ ]`로 있다 |

기록과 규칙: `IMPLEMENTATION.md` 변경 표의 17개 파일이 `--name-status`의 17개와 같다. README·CHANGELOG·ROADMAP·DECISIONS·HANDOFF에 적힌 쓰는 법을 지켰다. CONTRIBUTING은 없다.

### 실행한 확인

따로 적지 않으면 모두 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/webstore-publisher-setup-4628a9 &&` 뒤에 실행했다. `S`는 `/private/tmp/claude-501/s/621537764460/scratchpad`다.

- 다시 읽기: `DESIGN.md`, `IMPLEMENTATION.md`, 규칙 문서(README·CHANGELOG·ROADMAP·DECISIONS·HANDOFF)
  - `git show 3d73875:src/gallery/welcome.ts | grep -n "SOURCE_URL ="` → 올린 0.1.0에 옛 주소가 있다는 말이 맞음
  - `diff <(git show main:docs/ROADMAP.md | grep "대시보드의 \`storage\` 사유") <(git show cd1ca85:docs/ROADMAP.md | grep "대시보드의 \`storage\` 사유")` → 같음
  - `grep -n "전체 시험" AGENTS.md .workflow/agents/A.md | cut -c1-260`, `grep -n "^- \*\*시험:" docs/HANDOFF.md | cut -c1-300` → 로드맵의 새 `[ ]` 줄이 가리킨 세 곳이 맞음
  - 이 밖에 파일을 읽기만 한 `cat`·`sed`·`grep`·`ls`·`git show`·`git log`는 적지 않음
- diff:
  - `git diff main...cd1ca85` → 경로 없이 전체를 읽음
  - `git diff --name-status main...cd1ca85`, `git diff --stat main...cd1ca85` → 17개 파일, +138 −24
  - `git merge-base main cd1ca85` → e02a0e5(main의 끝)
  - `git log --format='%h %an <%ae> %ad%n  %s%n%b' --date=iso main..cd1ca85` → 커밋 2개, 메시지 형식 맞음
  - `git diff --check main...cd1ca85` → exit 0
  - `git diff main...cd1ca85 -- src`(전체를 읽은 뒤 다시 봄) → 글과 주소만 바뀜
  - `git diff --stat main...cd1ca85 -- .workflow package.json package-lock.json scripts .github playwright.config.ts tsconfig.json vitest.config.ts src/manifest.json` → 바뀐 것 없음
  - `git diff main...cd1ca85 --numstat -- docs/STORE.md docs/PRIVACY.md docs/PUBLISH_GUIDE.md README.md` → STORE.md 한 줄만
  - `git grep -n 'hyunseop827/chrome-bookmarker' cd1ca85 -- . ':!branches/' | cut -c1-260` → `docs/DECISIONS.md:502`만
  - `git grep -n 'hyunseop827/chrome-bookmarker' main -- . ':!branches/' | cut -c1-200` → 5줄(바꾸기 전)
  - `git remote -v`, `git config --show-origin --get-regexp '^(remote|branch\.(main|fix/084-true-words)|url)\.'` → 새 주소
  - `git fetch --dry-run origin` → exit 0
  - `git ls-remote --heads origin` → exit 0, 원격 브랜치가 cd1ca85
  - `git branch -r -v --no-abbrev | cut -c1-140` → `origin/fix/084-true-words`가 cd1ca85
  - `for url in https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager/blob/main/CHANGELOG.md https://github.com/hyunseop827/chrome-bookmarker https://github.com/hyunseop827/chrome-bookmarker/blob/main/CHANGELOG.md; do curl -sS -o /dev/null -m 20 -A 'link-check' -w '%{http_code} %{url_effective} -> %{redirect_url}\n' "$url"; done` → 200, 200, 301, 301
- 빌드·시험: 노트북의 전체 시험(`npm run check`, `npm run test:e2e` 전체)은 사용자가 GitHub의 확인으로 대신하기로 해 실행하지 않음(`DESIGN.md`의 요청)
  - `npm run typecheck 2>&1 | tail -20` → exit 0
  - `npm test > S/unit.log 2>&1` → exit 0, 44개 파일 593개 통과
  - `npm run build 2>&1 | tail -20` → exit 0. `dist/`에 옛 주소와 옛 글이 없음
  - `npx playwright test tests/e2e/welcome.spec.ts tests/e2e/web-previews.spec.ts > S/e2e-related.log 2>&1` → exit 0, 13개 통과
  - `npx playwright test tests/e2e/smoke.spec.ts tests/e2e/language.spec.ts tests/e2e/dock-editors.spec.ts -g "extension loads|the page follows the browser|the edit ends when the dock moves on|the dock’s editors in English" 2>&1 | tail -12` → exit 0, 4개 통과
  - GitHub의 확인(읽기만): `gh run list --branch fix/084-true-words --limit 5`, `gh run list --branch fix/084-true-words --limit 3 --json databaseId,headSha,status,conclusion,event,createdAt,updatedAt,url`, `gh run view 51601719068 --json status,conclusion,headSha,updatedAt --jq '.'` → cd1ca85, success. `gh run view 51601719068 --log`를 `grep`으로 거름 → 단위 593개, 브라우저 358개 통과(9.1분), failed·flaky 줄 없음
- 경계 값: 직접 쓴 스크립트(`S/rv084/`, 인자는 모두 `<저장소 경로> S/rv084`)
  - `node S/rv084/words.mjs …` → 방침·앱·STORE·manifest의 글이 모두 일치, 고르지 않은 안은 148자(DESIGN과 같음)
  - `node S/rv084/reach.mjs …` → ISSUE-001의 근거
  - `node S/rv084/addresses.mjs …` → 60개 입력, 다른 것 0
  - `cd S/rv084 && node screens.mjs …` → 화면과 링크는 모두 맞음. 맨 끝의 크롬 언어 확인에서 Playwright가 스크립트의 인자를 거절해 exit 1
  - `cd S/rv084 && node requests.mjs …` → exit 0. 숫자 주소 확인은 됨. 크롬 언어 확인은 스크립트의 실행 방법 때문에 또 실패
  - `cd S/rv084 && node description.mjs …` → 두 번 실패한 뒤 실행 방법을 고쳐 네 언어 모두 성공
  - `cd S/rv084 && node more.mjs …` → exit 0
  - 미리보기가 요청하는 주소인가(`isPublicWebUrl`. 기대는 방침과 DESIGN에서 먼저 정했고 결과는 모두 같음)
    - `http://192.168.0.1/`, `https://192.168.0.1:8443/admin?x=1#y`, `http://user:pw@192.168.0.1/`, `http://192.168.0.1./`, `http://192.168.1/`, `http://3232235521/`, `http://0xC0A80001/`, `http://0300.0250.0.1/`, `HTTP://192.168.0.1`, 전각 숫자, `http://192.168.0.1%2e/` → 건너뜀 → 건너뜀
    - 사설 범위의 안쪽 끝 10.0.0.0, 10.255.255.255, 172.16.0.0, 172.31.255.255, 192.168.0.0, 192.168.255.255 → 건너뜀 → 건너뜀
    - 사설 범위의 바로 바깥 9.255.255.255, 11.0.0.0, 172.15.255.255, 172.32.0.0, 192.167.255.255, 192.169.0.0 → 요청함 → 요청함
    - 169.254.169.254, 100.64.0.1, 127.0.0.1:3000, `http://0/`, `http://127.1/` → 건너뜀 → 건너뜀
    - `[fd12:3456:789a::1]`, `[fc00::1]`, `[fe80::1]`, `[::1]`, `[::ffff:192.168.0.1]`, `[::]` → 건너뜀 → 건너뜀
    - 공인 숫자 8.8.8.8, 1.1.1.1, `[2606:4700:4700::1111]` → 요청함 → 요청함
    - `router`, `nas.local`, `wiki.corp.internal`, `printer.lan`, `localhost:8080` → 건너뜀 → 건너뜀
    - 보통 이름 `intranet.company.com`, `192.168.0.1.nip.io`, `wiki.회사.kr` → 가려내지 못함 → 가려내지 못함
    - 웹 주소가 아닌 것(빈 글, 공백, `192.168.0.1`(스킴 없음), chrome:, file:, javascript:, ftp:, `http://`, `http://999.1.1.1/`, undefined, null, 0, −1, 192.168, {}) → 건너뜀 → 건너뜀
  - 실제 확장에서 미리보기를 켬: 숫자 주소 북마크 10개, 공개 페이지 1개, 이미지가 `http://192.168.0.1/cam.png`인 공개 페이지 1개 → 공개 페이지 둘과 공개 이미지 하나만 요청 → 그대로
  - 화면: 폭 1280×860, 640×430, 380×700, 320×568에서 ko-KR·en-US·ja-JP로 두 창 → 옆으로 넘치지 않고 창 안에 있음 → 그대로(낮은 창에서는 창 안에서 스크롤)
  - `gallery.language`를 en, ko, auto, 빈 글, fr로 → en만 영어, 나머지는 한국어(크롬이 한국어) → 그대로
  - 라이트 테마와 고대비 → 글이 제대로 보임 → 그대로
- 실행·검증 명령: 프로젝트와 맞음. `package.json`의 명령, 빌드 진입점 넷과 스타일 부분 29개, `check.yml`의 조건, 아이콘·패키지·스크린샷의 결과 파일 이름, `.gitignore`를 대조함. 빠지거나 "미정"인 명령은 없음. `npm run icons`·`package`·`screenshots`는 있는 것만 확인하고 실행하지 않음

작업 밖 원인으로 막힌 확인: 없음.

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고), ISSUE-003(권고)

## A 2차

대상 커밋: 9ecca34 (리뷰: 서브 에이전트. 다시 하는 리뷰, 이전 대상 cd1ca85, 볼 것 ISSUE-001~003)

차단 0, 권고 1. 권고 1은 ISSUE-004다. 아래는 리뷰가 돌려준 말을 옮긴 것이다.

바로잡음(ISSUE-004): 1차의 R5에 적힌 '`src/`에서 바뀐 것은 파일 5개'는 4개가 맞다(`src/_locales/en/messages.json`, `src/gallery/index.html`, `src/gallery/messages.ts`, `src/gallery/welcome.ts`).

### 볼 것의 ISSUE

| ISSUE | 고쳐졌나 | 근거 |
| --- | --- | --- |
| 001 | 예 | `docs/DECISIONS.md:814`가 시험이 하는 일과 맞다. Chromium의 HTML 파서로 세면 `data-i18n`은 90곳(열쇠 72개)이고 시험의 패턴도 90곳을 모두 찾는다. 한 곳씩 바꾸면 `data-i18n`은 90곳 모두 알아채고, `data-i18n-attr` 33개와 `data-i18n-html` 2개는 하나도 알아채지 못한다. 실제 Vitest로 여섯 경우를 돌린 결과도 같다 |
| 002 | 예 | `src/gallery/messages.ts:240-241`의 첫 문장이 '개발자 서버가 없습니다.' / 'There is no developer server.'이고 방침(`docs/PRIVACY.md:11, 79`)의 말과 같다. 빌드한 확장의 환영 화면에서 두 언어 모두 그대로 보인다. '외부 서버'·'no server'라고 하는 앱 글은 `messages.ts` 전체에 없다. `DESIGN.md`의 R4와 설계, `DECISIONS.md:64, 812`도 이 변경과 맞다 |
| 003 | 예 | `CHANGELOG.md:11`이 '태그와 썸네일(사진 제외)이 구글 계정에도 저장'이라고 하고, 방침 12행과 맞다 |

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | 빌드한 확장(ko-KR, en-US)에서 환영 화면의 링크는 새 주소이고, 업데이트 알림의 단추는 그 아래 `/blob/main/CHANGELOG.md`를 연다. `LICENSE:1`도 새 주소다. `branches/` 밖에 남은 옛 주소는 `docs/DECISIONS.md:502`(068 절) 하나다 |
| R2 | 참 | `origin`의 fetch·push가 모두 새 주소다. `git fetch --dry-run origin`이 exit 0이다 |
| R3 | 참 | 두 언어의 `previews.only`가 방침의 문장을 담고, '내부망'·'local network'는 없다. `index.html`에 박힌 글은 `messages.ts`의 한국어와 같다. 두 언어의 창을 찍어 보았다 |
| R4 | 참 | 제목(두 언어)은 방침의 첫 줄과 같고, 본문은 ISSUE-002의 근거대로다. 영어 짧은 설명은 125자이고 `docs/STORE.md`와 같다. 본문을 지키는 자동 시험은 없어 `DESIGN.md`의 검증 방법대로 화면으로 보았다 |
| R5 | 참(사용자가 뺀 노트북 전체 시험은 빼고 판정) | `src/`에서 바뀐 것은 파일 4개의 글과 주소뿐이다. manifest, `package.json`, `scripts`, 설정 파일은 바뀌지 않았다. cd1ca85 뒤로 `src`·`tests`에서 바뀐 것은 `messages.ts` 두 줄뿐이다 |
| R6 | 참 | 로드맵 세 줄이 `[x]`와 (084)이고 `CHANGELOG.md` '다음 버전'에 084의 세 줄이 있다. `storage` 사유 줄은 main과 같다. 3절에 결정이 `[x]`로, 문서에 적는 일이 `[ ]`로 있다 |

기록: `IMPLEMENTATION.md` 변경 표의 19개 파일과 생성·수정 구분이 `--name-status`와 같다.

### 실행한 확인

모두 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/webstore-publisher-setup-4628a9 &&` 뒤에 실행했다. `S`는 `/private/tmp/claude-501/s/621537764460/scratchpad/rv084b`이고, 실제로는 전체 경로로 실행했다. 출력을 나누는 `echo`는 뺐다.

- 다시 읽기: `DESIGN.md`, `IMPLEMENTATION.md`, `ISSUES.md`, `FIXES.md`, 그리고 `cat`·`sed -n`·`grep -n`·`ls`로 `PRIVACY.md`, `CHANGELOG.md`, `README.md`, `DECISIONS.md`(관련 절), `PROJECT_CONTEXT.md`, `welcome.ts`, `i18n.ts`, 관련 시험과 설정을 읽음. `ROADMAP.md`는 앞부분과 바뀐 줄만, `HANDOFF.md`는 바뀐 줄만 읽음
  - `git grep -n '외부 서버\|서버가 없\|서버 없\|no server\|There is no server\|developer server\|개발자 서버\|개발자의 서버' 9ecca34 -- . ':!branches/' | cut -c1-330` → 앱 글은 모두 '개발자 서버'. `src`·`tests`에 남은 'no server'는 코드 주석 3곳
  - `git grep -n '내부망\|local network\|내 크롬에\|in your Chrome\|크롬에만\|your Chrome' 9ecca34 -- . ':!branches/' | cut -c1-330` → 앱 글에 옛말 없음
  - `grep -rn "index.html" tests/unit/*.ts | cut -c1-220`, `git grep -n "settingsNote" main -- tests src/gallery/index.html | cut -c1-260`, `git show 9ecca34 --stat -- tests | tail -3`, `git diff cd1ca85 9ecca34 --quiet -- tests src/gallery/index.html` → 시험과 `index.html`은 두 커밋에서 같음
- diff:
  - `git diff cd1ca85...9ecca34` → 경로 없이 전체를 읽음. 8개 파일, +133 −12
  - `git diff -- branches/084-fix-true-words/FIXES.md`, `git diff --stat cd1ca85...9ecca34`, `git diff --name-status main...9ecca34`, `git show --stat --format='%h %an <%ae> %ad%n%B' 9ecca34` → 19개 파일, 커밋 메시지 형식 맞음
  - `git diff main...cd1ca85 --stat && git diff main...9ecca34 --stat && git diff main...9ecca34 | grep -v '^+.*REVIEW' | awk '/^diff --git a\/branches\/084-fix-true-words\/REVIEW.md/{skip=1} /^diff --git/{if($0 !~ /REVIEW.md/) skip=0} !skip' | sed -n '1,330p'` → 출력이 잘려 다음 명령으로 다시 읽음
  - `git diff main...9ecca34 -- CHANGELOG.md LICENSE docs src tests` → `src`는 글과 주소만 바뀜
  - `git status --short && git log --oneline -8 && git branch --show-current && ls -la branches/084-fix-true-words/ && git rev-parse 9ecca34 cd1ca85 main HEAD` → HEAD가 9ecca34
  - `git grep -n 'hyunseop827/chrome-bookmarker' 9ecca34 -- . ':!branches/' | cut -c1-200` → `docs/DECISIONS.md:502`만
  - `diff <(grep -o '^| `[^`]*`' branches/084-fix-true-words/IMPLEMENTATION.md | tr -d '|` ' | sort) <(git diff --name-only main...9ecca34 | sort)`, `git diff --name-only main...9ecca34 | wc -l` → 같음, 19
  - `diff <(grep '^| `' branches/084-fix-true-words/IMPLEMENTATION.md | awk -F'|' '{gsub(/[` ]/,"",$2); gsub(/ /,"",$3); print ($3=="생성"?"A":($3=="수정"?"M":"D")) " " $2}' | sort) <(git diff --name-status main...9ecca34 | awk '{print $1" "$2}' | sort)` → 같음
  - `git diff --check main...9ecca34` → exit 0
  - `diff <(git show main:docs/ROADMAP.md | grep '대시보드의 `storage` 사유') <(git show 9ecca34:docs/ROADMAP.md | grep '대시보드의 `storage` 사유')` → 같음
  - `git merge-base main 9ecca34`, `git log --format='%h %an %s' main..9ecca34` → e02a0e5, 커밋 3개
  - `git diff --stat cd1ca85...9ecca34 -- src tests LICENSE package.json` → `messages.ts` 두 줄
  - `git diff --stat main...9ecca34 -- src` → 4개 파일, +8 −8
  - `git diff --name-only main...9ecca34 -- src/manifest.json package.json package-lock.json scripts .github .workflow AGENTS.md playwright.config.ts vitest.config.ts tsconfig.json | wc -l` → 0
  - `git diff --name-only main...cd1ca85 -- src`, `git diff --name-only main...cd1ca85 -- src | wc -l`, `git diff --name-only main...cd1ca85 -- src tests | wc -l`, `grep -n '파일 5개\|17개\|19개' branches/084-fix-true-words/REVIEW.md | cut -c1-260` → `src` 4, `src`와 `tests` 8(ISSUE-004의 근거)
  - `git remote -v` → 새 주소. `git fetch --dry-run origin` → exit 0. `git ls-remote --heads origin` → exit 0, 원격 브랜치가 9ecca34
- 빌드·시험: 노트북의 전체 시험(`npm run check`, `npm run test:e2e` 전체)은 사용자가 GitHub의 확인으로 대신하기로 해 실행하지 않음(`DESIGN.md`의 요청)
  - `npm run typecheck > S/typecheck.log 2>&1` → exit 0
  - `npm test > S/unit.log 2>&1` → exit 0, 44개 파일 593개 통과
  - `npm run build > S/build.log 2>&1` → exit 0
  - `npx playwright test tests/e2e/welcome.spec.ts tests/e2e/web-previews.spec.ts > S/e2e.log 2>&1` → exit 0, 13개 통과(26.1초)
  - GitHub의 확인(읽기만): `gh run list --branch fix/084-true-words --limit 6 --json databaseId,headSha,status,conclusion,event,createdAt,updatedAt,url --jq '.[] | "\(.databaseId) \(.headSha[0:7]) \(.status) \(.conclusion) \(.event) \(.createdAt) \(.updatedAt)"'`, `gh run view 51604049764 --json databaseId,headSha,headBranch,event,status,conclusion,createdAt,updatedAt --jq '.'`, `gh run view 51604049764 --log > S/github.log 2>&1` → 9ecca34, success. 단위 593개, 브라우저 358개 통과(8.7분), failed·flaky 줄 없음
- 경계 값(입력 → 기대 → 결과):
  - `node S/words.mjs "$PWD"` → 방침·앱·STORE·CHANGELOG·LICENSE의 글 비교, 다른 것 0
  - `grep -rl 'hyunseop827/chrome-bookmarker' dist`, `grep -rlE '외부 서버가 없습니다|There is no server\.|내 데이터는 내 크롬에|stays in your Chrome' dist` → 없음. 이어서 한 `grep -c '개발자 서버가 없습니다' dist/gallery/gallery.js dist/background.js dist/gallery/quick-add.js`는 0. 빌드가 한글을 `\u`로 적기 때문이라 다음 명령으로 다시 확인함
  - `node S/dist-words.mjs "$PWD"` → 새 글과 새 주소는 있고, 옛 글과 옛 주소는 없음
  - `node S/reach.mjs "$PWD"`, `node S/mutate.mjs "$PWD"` → ISSUE-001의 근거, 모두 exit 0
  - `node S/welcome-body.mjs "$PWD" S` → 다른 것 0. 화면 다섯 장을 봄(두 언어의 1280·380 폭, 라이트 테마)
  - `node S/previews-dialog.mjs "$PWD" S` → 다른 것 0. 두 언어의 창을 봄
  - `grep -o 'data-i18n="' src/gallery/index.html | wc -l` → 90. `grep -o 'data-i18n-attr="' src/gallery/index.html | wc -l` → 26(속성은 33개). `grep -o 'data-i18n-html="' src/gallery/index.html | wc -l` → 2
  - ISSUE-001(기대는 `DECISIONS.md:814`와 `DESIGN.md:32`. 임시 폴더의 사본에서 실제 `i18n.test.ts`를 돌림): 그대로 → 통과 → 통과. `index.html`의 `previews.only`만 바꿈 → 실패 → 실패. 비움 → 실패 → 실패. `messages.ts`의 `previews.only`만 바꿈 → 실패 → 실패. `data-i18n-attr`의 `aria-label`을 바꿈 → 통과(보지 않음) → 통과. `data-i18n-html`의 글을 바꿈 → 통과(보지 않음) → 통과. 시험의 패턴으로 한 곳씩 90·33·2곳을 바꿈 → 90·0·0곳을 알아챔 → 90·0·0
  - ISSUE-002(기대는 R4와 방침): 크롬 언어 ko-KR, ko → 한국어 새 글 → 같음. en-US, en-GB, ja-JP → 영어 새 글 → 같음. 환영 화면에서 en → ko → auto로 바꿈 → 영어, 한국어, 한국어 → 같음. `gallery.language`가 en, ko, auto(크롬은 ko-KR) → 영어, 한국어, 한국어 → 같음. 빈 글, EN, fr, 0, -1, 1.5, 9를 400개 → 요청과 DESIGN이 정하지 않음 → 크롬 언어인 한국어 새 글(main에도 있는 규칙(053)이고 이 작업이 바꾼 동작이 아님). 창 1280×860, 640×430, 380×700, 320×568에서 위 다섯 언어 → 옆으로 넘치거나 잘리지 않음 → 그대로(낮은 창에서는 창 안에서 스크롤)
  - ISSUE-003은 문서의 글이라 넣을 입력이 없음
- 실행·검증 명령: 없음(다시 하는 리뷰의 볼 것에 들어 있지 않음)

작업 밖 원인으로 막힌 확인: 없음.

발행한 ISSUE: ISSUE-004(권고. 이 차수의 '바로잡음' 줄로 고치고 다시 읽어 확인함)

A 확인: `git diff --name-only 9ecca34 HEAD -- . ':!branches/'` → 비어 있음

## 최종 확인

대상 커밋: 9ecca34

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
