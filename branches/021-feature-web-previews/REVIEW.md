# 021 웹 미리보기
상태: 병합 가능

## A 1차

- 대상 커밋: c51a301 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: 버튼(src/gallery/index.html:17), 클릭 핸들러가 다른 await 없이 `permissions.request({origins:[http,https]})`, 허락하면 끄기로 바뀌고 가져오기 시작, 거절 문구. e2e web-previews.spec.ts:104 통과.
  - R2 참(ISSUE-001 경계는 따로): wantsPreview가 http(s)만, 유튜브·사진·지정 주소·캐시 있는 것 뺌, `credentials:'omit'`, 6개 후보 순서, 최종 주소(response.url) 기준, http(s)만. 단위·e2e.
  - R3 참: text/html·xhtml만, ok 아니면 null. 1048576바이트는 찾고 1048577바이트는 null. AbortController 10초.
  - R4 참: `og:<키>` 30일/7일/1일, 미래 시각 만료, 읽을 때 http(s) 재검사, 오프라인이면 받지 않음(e2e), 다시 열면 요청 0(e2e). 저장 형식의 `e?:1`은 ISSUE-003.
  - R5 참: pending Map으로 같은 키 한 요청, RequestLimiter(4). 단위.
  - R6 참: thumbnailSources에서 웹 미리보기가 재생목록 뒤, 깨진 이미지면 대체 아트(e2e).
  - R7 참: 끄면 permissions.remove → setPreviewsOn(false)로 카드 다시 만듦, 캐시 남김(e2e). onAdded/onRemoved 리스너는 코드로만 확인.
  - R8 참: optional_host_permissions만, host_permissions 없음(단위).
  - R9 참: `npm run check` exit 0.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...c51a301` → 16개 파일, 변경 표 파일 모두 있음. `git diff main...c51a301 -- . ':!branches' ':!docs' ':!tests'`, `git diff main...c51a301 -- tests docs`, `git diff main...c51a301 | wc -l`(1222줄), `git diff main...c51a301 > scratchpad/full.diff`로 전체 읽음.
  - 빌드·시험: `npm run check`(typecheck + vitest + build + playwright) → exit=0, Test Files 16 passed, Tests 229 passed, 브라우저 84 passed(3.2m). HANDOFF 수(229/84)와 같음.
  - 경계 값: `npx esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/edge/wp.mjs` 뒤 `node run.mjs`, `node run2.mjs`. F1 `property="OG:IMAGE"` → /x.png → /x.png. F2 `content="https://a.example/x.png?a>b"` → `https://a.example/x.png?a%3Eb` → `https://site.example/a/%22https://a.example/x.png?a`(틀림). F3 닫히지 않은 `<!--` 뒤 meta → undefined → /c.png. F4 image_src가 javascript:이고 twitter:image 있음 → /t.png → /t.png. F5 og:image 공백뿐, image_src 있음 → /l.png → 같음. F6 http 페이지의 `//c.example` → http://c.example/i.png → 같음. F7 `<title>` 안 meta 글자 → undefined → /t.png. F8 body 안 meta → body.png → 같음. F9 ftp만 → undefined → 같음. F10 `&#0;` → (정하지 않음) → 그대로 남음. F11 잘못된 URL → undefined → 같음. F12 name과 property 함께 → np.png → 같음. F13 `<textarea>` 안 → undefined → /ta.png. W1 content-type 없음 → null 7일 → `{u:null,t:0}`. W2 `TEXT/HTML ; charset=UTF-8` → 찾음 → 찾음. W3 알 수 없는 charset → UTF-8로 찾음 → 찾음. W4 500 → null 7일 → 같음. W5 204 빈 본문 → null 7일 → 같음. W6 1048576바이트 → 찾음 → 찾음. W7 1MB+1 → null → null. W8 storage.set 실패 → 이미지 반환 → 같음(메모리). W9 본문 읽다 오류 → 실패 1일 → `{u:null,e:1}`. W10 자격 증명 든 URL 실제 fetch → 실패 1일 → 같음. W11 text/plain, W12 image/svg+xml → null 7일 → 같음. C1 t=NaN → 만료 → undefined. C2 t=now → 유효. C3 t=now+1 → 만료. C4 30일-1 → 유효. C5 30일 → 만료. C6 t 문자열 → 무시. C7 t=Infinity → 만료. C8 없음 7일-1 → null. C9 필드가 더 있음 → 받아들임. C10 e=2 → 무시 → undefined.
  - 실행·검증 명령: §17이 package.json의 build·typecheck·test·test:e2e·check와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고), ISSUE-005(권고)

## A 2차

- 대상 커밋: f22de8e (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 c51a301, ISSUE-001·002·004)
  - ISSUE-001 고쳐짐(예): F2 → `https://a.example/x.png?a%3Eb`, 작은따옴표 변형 → `https://site.example/y.png?q=%3E`. 같은 정규식 변경에서 ISSUE-007 생김.
  - ISSUE-002 고쳐짐(예): DESIGN.md R1·R7에 두 문구와 "상태 안 바꿈", 코드 동작, e2e 확인.
  - ISSUE-004 고쳐짐(예): F3·F7·F13 모두 undefined. 이 수정에서 ISSUE-006 생김.
  - R1 참: 권한 호출 실패 시 `웹 미리보기를 바꾸지 못했습니다: <오류>`, 상태 그대로(켜기 e2e 82번, 끄기도 같은 `failed`).
  - R2 거짓: 따옴표 속성 값 안에 `<title>`·`<script>`·`<!--` 글자가 있으면 뒤의 og:image를 찾지 못함(ISSUE-006).
  - R7 참: `remove`가 false면 켜진 채 `웹 미리보기 권한을 돌려주지 못했습니다.`, 카드 이미지 그대로(e2e 82번).
  - R9 참: `npm run check` 통과(단위 231, 브라우저 85).
  - R3~R6, R8: 이번 diff에서 바뀌지 않아 범위 밖.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff c51a301...f22de8e --stat` 및 `git diff c51a301...f22de8e -- src tests` → 7개 파일(소스 gallery.ts·web-previews.ts, 시험 e2e 1개·단위 2개 늘어남). `git diff --name-status main...f22de8e` → 변경 표 파일 모두 있음. `git diff c51a301...f22de8e -- docs/HANDOFF.md` → 시험 수만 229/84 → 231/85, 실제와 맞음.
  - 빌드·시험: `npm run check 2>&1 | tail -40` → exit 0, 브라우저 85 passed (3.4m). `npx vitest run 2>&1 | tail -6`, `npx vitest run 2>&1 | grep -E "Test Files|Tests "` → 16 files, 231 tests passed.
  - 경계 값: `npx esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/wp.mjs --log-level=warning` 후 `node <scratchpad>/edge.mjs`(성능 측정이 오래 걸려 `pkill -f edge.mjs`로 멈춤). `git show c51a301:src/gallery/web-previews.ts`·`request-limiter.ts`를 scratchpad에 꺼내 묶어 `node edge-new.mjs`, `node edge-old.mjs`. `for n in 5000 10000 20000; do node <scratchpad>/perf.mjs $n; done`(처음 `timeout`이 없어 exit 127, 빼고 다시 실행). F2 → `https://a.example/x.png?a%3Eb` → 같음. F3·F7·F13 → undefined → undefined. `<TITLE>x</Title ><meta og:image /u.png>` → `/u.png` → 같음. `<script>"<title>"</script>` 뒤 meta → `/sc.png` → 같음. script 안 `</scr"+"ipt>` 뒤 meta → `/ok.png` → 같음. `<noscript>` 안 meta → `/ns.png` → 같음. 빈 문자열 → undefined → 같음. 닫히지 않은 따옴표 → undefined → 같음. og:description 값에 `<title>` 뒤 og:image → `/img.png` → undefined(틀림). 값에 `<script>` → `/img.png` → undefined(틀림). 값에 `<!--` → `/img.png` → undefined(틀림). `content=/it's.png` 뒤 `content='y'` → `/it's.png` → undefined(틀림). `<title-x>` 뒤 og:image → `/td.png` → undefined(틀림). 1MB 닫히지 않은 따옴표 → 끝남 → 7ms. PREVIEW_TAG 시간(`<meta ` n회, `>` 없음): 5000 이전 383ms·새 421ms, 10000 1405ms·1603ms, 20000 5844ms·5589ms. 새 NOT_MARKUP은 `<!--`·`<script` 반복에서 0~1ms(이전 최대 820ms).
  - 실행·검증 명령: 없음
- 발행한 ISSUE: ISSUE-006(차단), ISSUE-007(권고), ISSUE-008(권고)

## A 3차

- 대상 커밋: 1e46585 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 f22de8e, ISSUE-006·007·008)
  - ISSUE-006 고쳐짐(예): 속성 값 안 `<title>`·`<script>`·`<!--`·`<style>`·`<textarea>`, 따옴표 없는 값 안 `<title>`이 있어도 뒤의 `/img.png`를 찾음. `<title-x>`·`<titlex>`·`<scripts>` 뒤 meta도 찾음.
  - ISSUE-007 고쳐짐(예): `content=/it's.png` → `https://site.example/it's.png`, `content=/a"b.png` → `https://site.example/a%22b.png`.
  - ISSUE-008 고쳐짐(예): 위치가 앞으로만 나아가 길이에 비례, 원래 입력(`<meta ` × 180000) 24ms.
  - R2 거짓: ISSUE-006·007 입력은 맞지만 빈 주석 `<!-->`·`<!--->` 뒤의 og:image를 찾지 못함(ISSUE-009). 나머지 경계 값 39건은 기대대로.
  - R3 참: 1MB 안팎 깨진 페이지 9가지 모두 60ms 이하.
  - R9 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `ls branches/021-feature-web-previews/ && cat .../DESIGN.md .../IMPLEMENTATION.md .../ISSUES.md .../FIXES.md` 읽음. `git diff f22de8e...1e46585 --stat && git diff f22de8e...1e46585 && sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → 6개 파일(web-previews.ts, 단위 시험, DESIGN, IMPLEMENTATION, DECISIONS, HANDOFF), §17. `git status --short && git rev-parse --short HEAD && cat package.json | head -30 && ls node_modules/.bin | grep -E 'esbuild|tsx|vite'` → HEAD 1e46585, 기록 폴더 문서만 바뀐 상태. `git diff --name-status main...1e46585` → 16개 파일, 변경 표 파일 모두 있음.
  - 빌드·시험: `npm run build` → `built dist/`. `npm run check` → 브라우저 85개 통과(3.1분). `npm run typecheck` → 오류 없음. `npm test` → Test Files 16 passed, Tests 234 passed.
  - 경계 값: `node_modules/.bin/esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/wp.mjs` 뒤 `node <scratchpad>/edge.mjs`. c51a301·f22de8e의 `src/gallery/*`를 `git show`로 꺼내 묶고 `node <scratchpad>/empty.mjs`로 비교. ISSUE-006 관련 15건(값 안 `<title>`·`<script>`·`<!--`, 작은따옴표 `'<style>'`·`'<textarea>'`, `content=<title>`, `<title-x>`·`<titlex>`·`<scripts>` → img, `<title/>` 뒤 img 뒤 `</title>` → undefined, `<title>a</title\n>` → img, `<title>a</titlex>` → undefined, `<script>x</SCRIPT>` → img, `<textarea>` 안 meta → undefined, `<title lang="en">` → img) 모두 맞음. 주석·선언: 조건부 주석·`<?xml?>`·`<!DOCTYPE html>`·`</div>`·`a <3 b` → img 맞음, `<!-->` → img → undefined(틀림), `<!--->` → img → undefined(틀림). ISSUE-007 관련 4건(`/it's.png`, `/a"b.png` → `%22`, `/a=b.png`, `content=/c.png/>` → `/c.png/`) 맞음. 속성 일반 10건(공백 없음, `=` 주위 공백, 대문자, `/>`, `&amp;`, 반복은 첫 것, link image_src, `javascript:` → undefined, `<meta =x ...>`, 닫히지 않은 따옴표 이름 뒤 img) 맞음. 빈 값 `''`·`<`·`<!`·`<!--` → undefined. 처리 시간(1MB 안팎, 모두 undefined): ` <meta x`×150000 27ms, `<title></title>`×70000 57ms, `<script></script>`×60000 42ms, `</`×500000 0ms, `<!x`×350000 0ms, `<a b="c" `×110000 27ms, `<meta `×180000 24ms, `<`×1000000 59ms, `<a `+`=`×1000000 36ms.
  - 실행·검증 명령: §17의 build·typecheck·test·test:e2e·check가 package.json scripts와 같고 실행해 모두 돎.
- 발행한 ISSUE: ISSUE-009(차단)

## A 4차

- 대상 커밋: 1bdf073 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 1e46585, ISSUE-009)
  - ISSUE-009 고쳐짐(예): `web-previews.ts:92-96` 주석 분기가 `<!--` 바로 뒤 `>`이면 4글자, `->`이면 5글자, 그 밖에는 다음 `-->`까지 건너뜀. `<!-->`·`<!--->` 뒤 og:image를 찾음. 단위 시험 `tests/unit/web-previews.test.ts:77-83`. DESIGN.md·IMPLEMENTATION.md가 수정과 맞고 HANDOFF 단위 시험 수 235도 실제와 같음.
  - R2 참(이번 수정 범위): 빈 주석 뒤 대표 이미지를 찾음. 단 `--!>`는 ISSUE-010.
  - R9 참: 빌드·타입 검사·단위 235·브라우저 85 통과.
  - 그 밖의 R: 이번 diff에서 바뀐 것 없음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 1e46585...1bdf073 --stat && git diff 1e46585...1bdf073` → 5개 파일(DESIGN.md, IMPLEMENTATION.md, docs/HANDOFF.md, src/gallery/web-previews.ts, tests/unit/web-previews.test.ts), +16 −5. `git diff --name-status main...1bdf073` → 16개 파일, 변경 표 파일 모두 있음.
  - 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run build 2>&1 | tail -5 && npm run check 2>&1 | tail -25` → HEAD 1bdf073, 작업 트리는 기록 폴더 파일만, `built dist/`, 브라우저 85 passed. `npm run check 2>&1 | grep -E "Test Files|Tests |tsc|error" | head` → tsc 통과, 단위 파일 16개·시험 235개 통과.
  - 경계 값: `esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/r3/wp-1bdf073.mjs` 뒤 `node <scratchpad>/r3/edge.mjs`(페이지 `https://site.example/a/b`, M = og:image `/img.png`). 1 `<!-->`+M → img → img. 2 `<!--->`+M → img → img. 3 `<!---->`+M → img → img. 4 `<!-- x -->`+M → img → img. 5 `<!---- x -->`+M → img → img. 6 `<!-- -> `+M+` -->` → undefined → undefined. 7 `<!-- > `+M+` -->` → undefined → undefined. 8 `<!--x->`+M+`-->` → undefined → undefined. 9 `<!--` → undefined. 10 `<!--`+M → undefined. 11 `<!-->`만 → undefined. 12 `<!--->`만 → undefined. 13 `<!-- x --!>`+M → img → undefined(틀림). 14 `<!--> <!--> `+M → img → img. 15 `<!--->-->`+M → img → img. 16 `<meta content="<!-->" property="og:image">`+M → `https://site.example/a/%3C!--%3E` → 같음. 17 `<title><!--></title>`+M → img → img. 18 `<script><!--></script>`+M → img → img. 13번 비교(`node -e "import(...)"`, `<scratchpad>/wp-c51a301.mjs`·`wp-f22de8e.mjs`·`r3/wp-1bdf073.mjs`): `<!-- x --!>`+M → c51a301 img, f22de8e undefined, 1bdf073 undefined. `<!-- x --!> -->`+M → 셋 모두 img.
  - 실행·검증 명령: 없음
- 발행한 ISSUE: ISSUE-010(차단)

## A 5차

- 대상 커밋: 360e4a0 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 1bdf073, ISSUE-010)
  - ISSUE-010 고쳐짐(예): `web-previews.ts:93-98`이 빈 주석이 아니면 처음 나오는 `-->`·`--!>` 가운데 앞선 것에서 끝냄. 경계 값 12개 모두 HTML 주석 규칙대로, `<!-- x --!>`+M → img. 이 수정에서 ISSUE-011 생김.
  - R2 참: `--!>`로 닫은 주석 뒤 og:image를 찾음.
  - R3: 이번 변경으로 처리 시간이 크게 늘어 주석이 많은 1MB 본문은 몇 분(ISSUE-011).
  - R9 참: 빌드, `npm run check` 단위 236·브라우저 85 통과.
  - 그 밖의 R: 이번 diff가 건드리지 않음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 1bdf073...360e4a0 --stat && git diff 1bdf073...360e4a0 -- src tests; grep -n "실행·검증" -A15 .workflow/PROJECT_CONTEXT.md` → 5개 파일(DESIGN.md, IMPLEMENTATION.md, docs/HANDOFF.md, src/gallery/web-previews.ts, tests/unit/web-previews.test.ts), +14 −6. `git diff 1bdf073...360e4a0` 전체 읽음(DESIGN·IMPLEMENTATION에 `--!>`, 단위 시험 수 235 → 236). `sed -n 60,140p src/gallery/web-previews.ts`로 코드 읽음. `grep -n "findPreviewImage\|Worker" src/gallery/*.ts` → `web-previews.ts:296`에서 바로 부름, 워커 없음(메인 스레드).
  - 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run build 2>&1 | tail -5 && npm run check 2>&1 | tail -25` → HEAD 360e4a0, 커밋 안 된 변경은 기록 폴더 REVIEW.md·ISSUES.md·FIXES.md뿐, `built dist/`, 브라우저 85 통과(3.2분). `npm run check 2>&1 | grep -E "Tests|Test Files|error" | head` → Test Files 16, Tests 236 통과.
  - 경계 값: `npx esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/wp.mjs` 뒤 `node <scratchpad>/edge.mjs`(M = og:image `/img.png`). `<!-- x --!>`+M → img → img. `<!----!>`+M → img → img. `<!---!>`+M → 없음 → undefined. `<!--!>`+M → 없음 → undefined. `<!-- --!-->`+M → img → img. `<!-- -- !>`+M → 없음 → undefined. `<!-- x --!`+M → 없음 → undefined. `<!-- x --!>`+(a.png)+`-->`+M → a → a. `<!-- x -->`+M+`--!>` → img → img. `<!-- x --!> <!-- y --!>`+M → img → img. `<!-- x --!>`만 → 없음 → undefined. `<!--x--!>`+M → img → img. `<!-- c -->` 10만 개(1MB, `--!>` 없음)+M → 길이에 비례하는 짧은 시간 → 323161ms(결과 img). `<!-- c --!>` 약 9만 개(1MB, `-->` 없음)+M → 같은 기대 → 261759ms(결과 img). 1bdf073 비교: `git show 1bdf073:src/gallery/{web-previews,request-limiter}.ts`를 scratchpad로 뽑아 묶고 `node <scratchpad>/time.mjs`. 1MB에 주석 n개: n=100 새 3ms·이전 1ms, n=1000 48ms·0ms, n=5000 815ms·1ms, n=100000 322234ms·13ms.
  - 실행·검증 명령: 없음(이번 볼 것이 아님)
- 발행한 ISSUE: ISSUE-011(차단)

## A 6차

- 대상 커밋: 0fe0c7c (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 360e4a0, ISSUE-011)
  - ISSUE-011 고쳐짐(예): `startTags`의 `find`가 글마다 마지막 찾은 자리를 `lastFound`에 기억(없으면 페이지 끝), 그 앞에서 시작하는 찾기는 다시 하지 않음. `i`는 줄지 않고 같은 글은 늘 `i`에서 같은 거리부터 찾으므로 `[from, 기억한 자리)`에 그 글이 없음이 보장되어 결과가 같음. 주석 10만 개 322초 → 19ms, 이전 판과 무작위 입력 30만 개 결과 차이 0개. DESIGN.md·IMPLEMENTATION.md 반영.
  - R3 참: 1MB 깨진 페이지·주석 많은 페이지도 수십 ms, 결과는 이전 판과 같음.
  - R9 참: 빌드·`npm run check` 통과.
  - 그 밖의 R: 이번 diff에서 바뀐 것 없음(`find`와 그 시험·기록 문서뿐).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git log --oneline -8` → HEAD 0fe0c7c. `git diff --stat 360e4a0...0fe0c7c` → 4개 파일(DESIGN.md, IMPLEMENTATION.md, `src/gallery/web-previews.ts` +11/-1, `tests/unit/web-previews.test.ts` +11/-1). `git diff 360e4a0...0fe0c7c` 읽음. `git status --short` → 기록 폴더 REVIEW.md(수정)·ISSUES.md·FIXES.md(추적 안 됨)뿐. `git rev-parse --short HEAD` → 0fe0c7c.
  - 빌드·시험: `npm run build` → `built dist/`. `npm run check` → typecheck 통과, Test Files 16 passed, Tests 236 passed, e2e 85 passed (3.1m)(요약 줄을 얻으려고 한 번 더 실행, 같음).
  - 경계 값: `git show 360e4a0:src/gallery/web-previews.ts`, `git show 360e4a0:src/gallery/request-limiter.ts`로 이전 판을 스크래치패드에 저장(처음 esbuild는 `request-limiter`를 찾지 못해 실패, 같이 꺼내 다시). esbuild로 새 판·이전 판을 묶어 `node cmp011.mjs newonly`와 `node -e …` 비교. `<!-- c -->`×10만 → 짧게·없음 → 19ms, undefined. `<!-- c --!>`×9만 → 18ms, undefined. `<!-- a --><!-- b --!>`×5만 → 19ms, undefined. `<a b="c">`×11만+닫히지 않은 `"` → 44ms, undefined. 같은 모양 `'` → 43ms, undefined. `<a b="'" c='"'>`×6만+열린 따옴표 → 40ms, undefined. `<!x`×25만 → 0ms, undefined. 주석 10만 개 뒤 og:image → 그 이미지 → 18ms, `https://example.com/i.png`. `--!>` 주석 9만 개 뒤 메타 → 21ms, 같은 이미지. 빈 문자열 → 0ms, undefined. 5000개 비교(새/이전): `-->` 2.9ms/786ms, `--!>` 1.9ms/764ms, 열린 따옴표 6.1ms/4.9ms. 무작위 조각 30만 개 새·이전 판 결과 차이 0개.
  - 실행·검증 명령: 없음
- A 확인: `git diff --name-only 0fe0c7c HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음).
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 0fe0c7c

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
