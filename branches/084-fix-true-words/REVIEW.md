# 084 저장소의 새 주소와 방침에 맞춘 말
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
