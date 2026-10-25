# 003 북마크 카드 렌더링
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
