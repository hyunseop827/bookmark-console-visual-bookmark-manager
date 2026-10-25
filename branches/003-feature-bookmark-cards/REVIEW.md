# 003 북마크 카드 렌더링
상태: 병합 가능

## A 1차

대상 커밋: 2b237de (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 트리 깊이 우선 평탄화(`src/gallery/bookmarks.ts:12-25`), 폴더를 북마크바 index 0으로 옮기면 순서 [B, A], 12,345개 → `북마크 12,345개`
- R2 참: 16:9 그라데이션·첫 글자 대문자·제목·`호스트 · 폴더`(호스트가 빈 경우는 ISSUE-002)
- R3 참: 공백 제목 → 호스트 → URL, 빈 첫 글자 `?`, 국기·피부색 이모지·결합 문자·한글 자모 한 글자
- R4 거짓: `chrome://settings/`, `file:///tmp/a.html`, `data:text/html,hi` 카드가 링크로 그려지지만 눌러도 열리지 않음(ISSUE-001). https·about:blank는 정상, 북마클릿은 링크 없이 흐림
- R5 참: `<img …>`·`<b>x</b>` 제목 모두 요소 0개
- R6 참: 빈 상태 메시지, 다시 추가하면 사라짐
- R7 참: 생성·삭제·제목/URL 변경·폴더 이동·폴더 이름 변경·하위 삭제·12,345개 한꺼번에 생성 모두 다시 그림
- R8 참: 3,000개 1.3s, 12,345개 827ms
- R9 참: `permissions` `["bookmarks"]`뿐, host 권한 없음
- R10 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 10개), IMPLEMENTATION.md(변경 표 11개 경로), `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절, README-workflow.md(규칙 문서 아님)
- diff: `git diff --name-status main...2b237de` 12개 파일(변경 표 11개 모두, 그 밖은 REVIEW.md) / `git diff main...2b237de` 전체 읽음 / `git diff --stat 2b237de HEAD` 기록 문서만
- 빌드·시험: `npm run check` typecheck 통과, vitest 4파일 29개 통과, playwright 9개 통과
- 경계 값: `npx esbuild <scratchpad>/edge.ts --bundle --platform=node --outfile=<scratchpad>/edge.cjs --log-level=warning && node <scratchpad>/edge.cjs`: 제목 ` 　`·`https://www.a.com/` → `a.com` → `a.com` / 제목 ZWSP → 정해지지 않음 → 보이지 않는 제목·첫 글자(ISSUE-005) / `ß…` → 대문자 첫 글자 → `SS`(ISSUE-004) / `ﬁle` → 대문자 첫 글자 → `FI`(ISSUE-004) / 결합 `é` → `É` → `É` / 🇰🇷 → 🇰🇷 → 🇰🇷 / 👍🏽 → 👍🏽 → 👍🏽 / 한글 자모 조합 → `힙` → `힙` / 제목·url 빈 값 → `''`·`?` → `''`·`?` / `https://한국.kr/` → 호스트 → `xn--3e0b707e.kr`(ISSUE-003) / `https://www./` → 정해지지 않음 → `''` / `https://WWW.Example.com/` → `example.com` → `example.com` / `http://localhost:3000/` → 정해지지 않음 → `localhost` / `http://[::1]:8080/` → 정해지지 않음 → `[::1]` / file:·data: → `''` → `''` / `chrome://settings/` → 정해지지 않음 → `settings` / `\tjavascript:` → false → false / vbscript:·data:·빈 URL → 정해지지 않음 → true / hueOf(100만 자) → [0,360) → 333 / 10만 개 평탄화 → 10만 개 → 100000개 20ms / 폴더 깊이 5000 → 정해지지 않음 → RangeError(크롬 북마크 깊이 제한상 생기기 어려워 문제로 쓰지 않음). `npx playwright test --config <scratchpad>/e2e/pw.config.mjs` 통과: 카드 클릭 `https://example.com/` → 열림 → 열림, `chrome://settings/`·`file:///tmp/a.html`·`data:text/html,hi` → 열림 → 열리지 않음(ISSUE-001), `about:blank` → 열림 → 열림, 갤러리 탭은 늘 남음 / 갱신: 폴더 이동·URL 변경·공백 제목·폴더 이름 변경·하위 삭제·빈 상태에서 추가 → 모두 반영
- 실행·검증 명령: package.json 스크립트와 맞음, 빠진 명령 없음
- 작업 밖 원인: 없음(다른 PC 동기화는 기기가 없어 같은 이벤트 경로로 판단)

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003~006(권고)

## A 2차

대상 커밋: 4433779 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: e2e `shows every bookmark as a card…` 통과
- R2 참: `한국.kr`, `호스트 · 폴더 / 하위 폴더` 형식 단위·e2e 확인, 호스트 없는 file: 카드는 폴더 경로만
- R3 참: ZWSP·BOM·ZWJ·U+00AD·U+2060만 있는 제목 → 호스트, 첫 글자 `?`. ß·ŉ·ﬁ 그대로, 이모지·국기·NFD 한글 한 글자
- R4 참: 왼쪽 클릭·Enter·Shift 클릭·제목 span 클릭 앞에서 열림, Ctrl/Cmd·가운데 클릭 뒤에서 열림, 오른쪽 클릭 열리지 않음, https 링크 기본 동작, 갤러리 탭 유지
- R5·R6·R8·R9 참: 전체 시험 통과
- R7 참: e2e 통과, 140~160ms 간격 이름 30번 변경 뒤 `t30`
- R10 참: `npm run check` 통과
- ISSUE-001~006 고쳐짐: `openWithTabsApi`(`src/gallery/gallery.ts:37-48`), `displayMeta`(`src/gallery/bookmarks.ts:51-53`), `hostToUnicode`(무작위 IDN 1954개가 Node `domainToUnicode`와 모두 같음), `ß`·`ﬁ` 그대로·`ǆ` → `Ǆ`, `trimBlank`, `loadSeq`(`src/gallery/gallery.ts:15-21`, 겹침 직접 재현은 못 함)

실행한 확인:
- 다시 읽기: DESIGN.md(R 10개), IMPLEMENTATION.md(변경 표 13개 경로), ISSUES.md, FIXES.md
- diff: `git diff --stat 2b237de...4433779`, `git diff 2b237de...4433779 -- src`, `git diff 2b237de...4433779 -- tests`(경로 없는 diff에서 더 있는 것은 기록 문서 2개, 작업 트리 판으로 읽음) 11개 파일 / `git diff --name-status main...4433779` 변경 표 파일 모두 있음 / `git diff --stat 4433779 HEAD` 기록 문서만
- 빌드·시험: `npm run check` typecheck 통과, vitest 5파일 39개 통과, playwright 10개 통과
- 경계 값: 스크래치패드 esbuild 번들을 node로: `xn--3e0b707e.kr` → `한국.kr` → `한국.kr` / `www.xn--3e0b707e.xn--3e0b707e` → `한국.한국` → `한국.한국` / `[::1]` → `[::1]` → `[::1]` / `192.168.0.1:8080` → `192.168.0.1` → `192.168.0.1` / `xn--abc-.com` → (Node와 같음) → `abc.com` / 디코더 `-abc` → throw / 빈 문자열 → `""` / ZWSP 제목 → 호스트 → `x.example` / ZWSP+file: → URL → `file:///tmp/a` / ZWSP+빈 url → `""` → `""` / U+00AD, U+2060+U+180E → 호스트 → `x.example` / U+3164, U+2800, U+FE0F → 정해지지 않음 → 그 글자 그대로(ISSUE-008) / 첫 글자 ß → ß, ŉ → ŉ, ǆ → Ǆ, ΐ → Ϊ́, 가족 이모지 한 글자, 🇰🇷, NFD 각 → 각, ZWJ+a → A, e+U+0301 → É / `opensAsLink(' https://a/')` → true, `ftp://a/` → false. `npx playwright test --config <scratchpad>/e2e/pw.config.mjs b.spec` 3개 통과: `xn--pple-43d.com` → `аpple.com`(ISSUE-009), `xn--ww-.com` → `ww.com`, `xn--a.com` → `\u0080.com`(ISSUE-007), U+3164 제목 → 보이지 않는 카드(ISSUE-008). `node -e domainToUnicode(...)`: `xn--a.com` → `""`, `xn--ww-.com` → `ww.com`, `xn--pple-43d.com` → `аpple.com`
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-007(권고), ISSUE-008(권고), ISSUE-009(권고)

## A 3차

대상 커밋: babf8f5 (리뷰: 서브 에이전트)

R별 판정:
- R2 거짓: U+2800만 담은 라벨 `xn--6ii.com`이 `⠀.com`으로 보임(ISSUE-011). 나머지 확인한 입력은 R2대로
- R3 거짓: 잉글랜드·스코틀랜드 깃발 이모지가 끝 다듬기로 깨짐(ISSUE-010). 나머지 보이지 않는 글자 입력은 R3대로
- R10 참: `npm run check` 통과
- 그 밖의 R은 다시 하는 리뷰 범위 밖
- ISSUE-007 고쳐짐: `isShowableLabel`(`src/gallery/punycode.ts:68-101`), `xn--a.com`·`xn--ww-.com`·ZWSP·소프트 하이픈·RLO·BOM·U+3000·NBSP·PUA·U+0378·U+3164 라벨 그대로(U+2800은 ISSUE-011)
- ISSUE-008 고쳐짐: U+3164·U+2800·U+FE0F·U+115F·U+1160·U+FFA0·CGJ·U+E0001·U+180E·U+00AD·U+2060만 있는 제목 → 호스트·`?`, ❤️ 유지(태그 이모지는 ISSUE-010)
- ISSUE-009 고쳐짐: 키릴·그리스·아르메니아·체로키 라벨 그대로(`xn--pple-43d.com`, `xn--80ak6aa92e.com`, `xn--mxahbxey0c.gr`, `xn--p1ai`, `xn--ebb`, `xn--g9d`, 키릴+한자)

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md(변경 표 13개 경로), ISSUES.md·FIXES.md의 ISSUE-007~009, `src/gallery/bookmarks.ts`, `src/gallery/fallback-art.ts`, `src/gallery/punycode.ts`, `src/gallery/render.ts`, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절, `package.json`
- diff: `git diff --stat 4433779...babf8f5` 9개 파일 / `git diff 4433779...babf8f5` 전체 읽음 / `git diff --stat babf8f5 HEAD` 기록 문서만 / `git diff --name-status main...babf8f5` 18개, 변경 표 13개 모두 / `git show 4433779:src/gallery/bookmarks.ts | grep -n "EDGE_BLANKS ="` 이전 정규식 확인
- 빌드·시험: `npm run check` typecheck 통과, vitest 5파일 41개 통과, built dist/, playwright 10개 통과
- 경계 값: `npx esbuild <scratchpad>/edge2.ts --bundle --platform=node --outfile=<scratchpad>/edge2.cjs --log-level=warning && node <scratchpad>/edge2.cjs`: `xn--a.com`·`xn--ww-.com`·`xn--k.com`·`xn--` → 그대로 → 그대로 / `xn--3e0b707e.kr` → `한국.kr` → `한국.kr` / `XN--3E0B707E.KR` → 정해지지 않음 → `한국.KR` / `xn--bcher-kva.de` → `bücher.de` → `bücher.de` / `xn--9a.com` → `£.com` → `£.com` / `xn--e28h` → 유니코드 → 😀 / 보이지 않는 글자·PUA·미할당·U+3164 라벨 → 그대로 → 그대로 / 키릴·그리스·아르메니아·체로키 → 그대로 → 그대로 / `www.xn--pple-43d.com` → `xn--pple-43d.com` → 같음 / `xn--6ii` → 그대로 → `⠀.com`(ISSUE-011) / `xn--pple-p5b`·`xn--ntel-kza`·`xn--pple-p25o`·`xn--pple-zg0y` → 설계상 유니코드 → `ɑpple.com`·`ıntel.com`·`ꓮpple.com`·`ａpple.com`(ISSUE-012) / `xn--lsa6188h` → 설계상 유니코드 → `́한.com`(ISSUE-013) / 제목: 보이지 않는 글자만 → 호스트·`?` → 모두 같음 / `ㅤaㅤ` → `a`·`A` → 같음 / ❤️·❤️ㅤ·1️⃣·👨‍👩‍👧 → 그대로 → 그대로 / `a`+ZWJ → `a` → `a` / `가ㅤ나` → 정해지지 않음 → `가ㅤ나`·`가` / `a`+U+034F·U+180B·U+FE0E → 정해지지 않음 → 끝 글자 남음 / U+FFFC → 정해지지 않음 → 그대로 / 잉글랜드·스코틀랜드 깃발, `England 🏴󠁧󠁢󠁥󠁮󠁧󠁿` → 깃발 그대로 → 🏴만(ISSUE-010). `node --input-type=module -e "$(cat <scratchpad>/urlcheck.mjs)"`: Chromium 156 `new URL`이 `xn--6ii.com`·`xn--lsa6188h.com`·`xn--pple-zg0y.com`·`xn--9a.com`·`xn--a.com`·`xn--vhk.com`·`xn--pple-p5b.com`·`xn--pple-p25o.com`·`xn--e28h.com`·`xn--zug1352e.com`을 받아들임(Node는 lsa6188h·pple-zg0y·a·vhk·zug1352e에서 오류)
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-010(차단), ISSUE-011(차단), ISSUE-012(권고), ISSUE-013(권고)

## A 4차

대상 커밋: 4df4fbc (리뷰: 서브 에이전트)

R별 판정:
- R2 거짓: `xn--a_-2p7k.com`(`a_한`)이 `xn--`로 남는데 R2 문구로는 ASCII라 유니코드여야 함(ISSUE-014). 그 밖에 R2에 적힌 경우는 모두 R2대로
- R3 참: 태그 깃발이 끝·처음·두 번 연속·뒤에 ZWSP·U+3164가 붙어도 남음, `initialOf`도 깃발 한 글자
- R10 참: `npm run check` 통과
- 변경 표 13개 파일 모두 `git diff --name-status main...4df4fbc`에 있음
- ISSUE-010 고쳐짐: `bookmarks.ts:40-52` `trimBlank`, `England 🏴󠁧󠁢󠁥󠁮󠁧󠁿` 그대로
- ISSUE-011 고쳐짐: `xn--6ii.com` 그대로
- ISSUE-012 고쳐짐: `ɑpple`·`ıntel`·`ａpple`·`ꓮpple` 모두 `xn--`(한자·가나 안 닮은 글자는 ISSUE-015)
- ISSUE-013 고쳐짐: `xn--lsa6188h.com` 그대로

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md(변경 표 13개 경로), ISSUES.md·FIXES.md의 ISSUE-010~013, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절
- diff: `git diff --stat babf8f5...4df4fbc` 10개 파일 / `git diff babf8f5...4df4fbc -- src tests` 읽음, `git diff --stat babf8f5...4df4fbc -- branches` 기록 문서 5개 / `git diff --name-status main...4df4fbc` 변경 표와 일치 / `git rev-parse --short HEAD && git status --short` 6a30f1a, 깨끗함
- 빌드·시험: `npm run build` built dist/ / `npm run check` 단위 5파일 42개 통과, 브라우저 10개 통과 / `npm run typecheck` 종료 코드 0
- 경계 값: `node_modules/.bin/esbuild <scratchpad>/edge.ts --bundle --platform=node --format=esm --outfile=<scratchpad>/edge.mjs --log-level=warning && node <scratchpad>/edge.mjs`: `England 🏴+태그` → 그대로 → 그대로 / 스코틀랜드 깃발+` Scotland` → 그대로 → 그대로 / `Flag 🏴+태그 ␠ZWSP U+3164 ␠` → `Flag 🏴+태그` → 같음 / 깃발 두 개+공백 → 깃발 두 개 → 같음 / `abc ZWSP` → `abc` → `abc` / `❤️ ZWSP` → `❤️` → `❤️` / 태그 글자만 → `''` → `''`(displayTitle `a.com`) / 공백만·빈 값 → `''` → `''` / U+3164+깃발 → 깃발 → 깃발 / `abc ␠U+E0067` → 설계대로 그대로 → 같음 / `abc ␠U+E007F ␠` → `abc ␠U+E007F` → 같음 / 호스트: `한국`·`日本語`·`ドメイン`·`abc한`·`한-`·`々`·`一`·U+20000 → 유니코드 → 유니코드 / `⠀`·`́한`·`bücher`·`한U+3164국`·`한ZWJ국`·`한국FE0F` → xn-- → xn-- / `a_한`(xn--a_-2p7k) → R2로는 `a_한.com` → `xn--a_-2p7k.com`(ISSUE-014) / `XN--3E0B707E.kr` → `한국.kr` / `xn--.com`·`.`·`''` → 그대로 / `xn--3e0b707e.xn--3e0b707e` → `한국.한국` / `g〇〇gle`·`丨ntel` → 설계 의도상 xn-- → 유니코드(ISSUE-015) / `aーb` → 유니코드(ISSUE-015) / Node URL이 무효로 본 `googㅣe`·`ㅇㅇ`·`ㄱ`·반각 `ｱ` → 유니코드(북마크로 들어오기 어려워 문제 아님)
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-014(차단), ISSUE-015(권고)

## A 5차

대상 커밋: e9d2a22 (리뷰: 서브 에이전트)

R별 판정:
- R2 참: 구현(`src/gallery/punycode.ts:73-97`)이 R2 문구와 같음. 모든 글자가 한글·한자·가나 글자이거나 `-`일 때만 유니코드, ASCII 글자·숫자·`_`가 섞이면 그대로, 닮은 글자는 한자·가나만의 라벨에서만 허용. 경계 값 모두 R2 기대와 일치
- 그 밖의 R: 이번 diff가 건드리지 않음, R10(`npm run check`) 통과
- ISSUE-014 고쳐짐: R2 문구가 구현과 같아짐, `xn--a_-2p7k.com` 그대로
- ISSUE-015 고쳐짐: `xn--ggle-gx3ca`·`xn--ntel-9e5f`·`xn--ab-6n4a` 그대로, `한ー국`·`한一국`·`한丨국`·`한〇국`·`한丶국`·`한丿국`·`한ㅣ국`·`ㅡㅡ` 그대로

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-014·015, `src/gallery/punycode.ts`, `package.json` scripts
- diff: `git diff --stat 4df4fbc...e9d2a22`(기록 문서 5개, `src/gallery/punycode.ts`, `tests/unit/punycode.test.ts`) / `git diff 4df4fbc...e9d2a22 -- src tests` 읽음, 기록 문서는 원문으로 확인 / `git diff --name-status main...e9d2a22` 변경 표 파일 모두 있음
- 빌드·시험: `npm run build` built dist/ / `npm run check` 타입 검사 통과, 단위 5파일 42개 통과, 브라우저 10개 통과
- 경계 값: `npx esbuild src/gallery/punycode.ts --format=esm --outfile=<scratchpad>/p.mjs` 뒤 `node <scratchpad>/t.mjs`(입력은 `url.domainToASCII`로 만듦): `한국`·`한-국`·`-한`·`한國`·`日-本`·`그림`·`의`·`一番`·`ラーメン`·`らーめん`·`〇〇`·`日本ー`·`ーー`·`丨丨`·`丨〇丨`·`一一` → 보임 → 보임 / `a_한`·`abc한`·`123한`·`한1`·`한_`·`１한`·`ａ한`·`g〇〇gle`·`丨ntel`·`aーb`·`한ー국`·`한一국`·`ㅡㅡ`·`한ㅣ국`·`한丨국`·`한〇국`·`한丶국`·`한丿국`·`一-番`·`ー-ー`·`一ㅡ` → 그대로 → 그대로 / `xn--` → `xn--` / `xn--.com`·`xn---.com`·`xn--zz.com` → 그대로 / `XN--3E0B707E.KR` → `한국.KR` / `xn--3e0b707e.xn--3e0b707e` → `한국.한국` / 빈 문자열 → 빈 문자열 / 목록 밖 `한〡국`·`한亅국`·`한二국`·`한ニ국`·`한ロ국` → R2대로 보임 → 보임(〡은 ISSUE-016)
- 실행·검증 명령: 볼 것에 없어 안 함
- A 확인: `git diff --name-only e9d2a22 HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: ISSUE-016(권고, 반박 → 철회)

## 최종 확인

대상 커밋: e9d2a22

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
