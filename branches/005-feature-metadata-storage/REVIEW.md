# 005 메타데이터 저장 계층
상태: 병합 가능

## A 1차

대상 커밋: c2cd06d (리뷰: 서브 에이전트)

R별 판정:
- R1 거짓: `https://user:pw@example.com/a` → `https://example.com/a`로 사용자 정보를 뺌, 대소문자 다른 추적 매개변수도 지움(ISSUE-001, `src/storage/url-key.ts:33-37`)
- R2 참: `example.com`과 `www.example.com/#x`가 같은 키 `EAaArVRs`, 빈 값·10만 자 URL도 8자 키
- R3 참: codec·store 단위, e2e(실제 `storage.sync` 3,000개, 항목 크기) 통과, `"`·`\` 바이트 계산 맞음
- R4 참: 1001ms마다 편집 → 저장 1000, 3002, 5004, 7006, 9008, 11008ms. `flush` 바로 씀
- R5 참: 단위·e2e 통과, 조각 덜 온 상태 편집 → 저장 0회, 다 온 뒤 → 1회, 로컬 `["x"]`·원격 `["y"]` 둘 다 남음
- R6 거짓: 조각 손상·`v:2` 문서는 `unreadable`, 목록(`m`) 손상은 오류 없음(ISSUE-002)
- R7 거짓: 한도 초과는 맞음(`quota` 208450바이트, 쓰기 0회, 줄인 뒤 `m,c0`), `remove` 실패 시 조각이 영구히 남음(ISSUE-003)
- R8 참: `getBytesInUse(null)`, 90% 이상 `nearLimit`
- R9 참: 공백 정리, 50자(이모지 51개 → 50개), 대소문자 중복 제거(유니코드 일부는 ISSUE-005)
- R10 참: `["bookmarks","storage"]`
- R11 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 11개), IMPLEMENTATION.md(변경 표 11개 경로), README-workflow.md(규칙 문서 아님), `.workflow/PROJECT_CONTEXT.md` §17
- diff: `git diff --name-status main...c2cd06d` 12개(변경 표 11개 모두) / `git diff --stat main...c2cd06d` 12 files +1005 −8 / `git diff main...c2cd06d -- . ':!branches' ':!tests/unit/metadata-store.test.ts' ':!tests/unit/codec.test.ts'`(경로를 붙여 읽음, 뺀 파일은 `git show c2cd06d:<경로>`로 읽음, 경로 없는 diff는 실행 안 함) / `git show c2cd06d:src/storage/url-key.ts`·`codec.ts`·`metadata-store.ts` / `git diff c2cd06d HEAD --name-only` DESIGN.md·IMPLEMENTATION.md만
- 빌드·시험: `npm run build` built dist/ / `npm run check` typecheck 통과, vitest 9파일 117개 통과, Playwright 13개 통과
- 경계 값: `npx vitest run --config <scratchpad>/vitest.config.mjs --silent=false --reporter=verbose` 임시 시험 10개(첫 실행에서 `assemble({m:null})` TypeError로 1개 실패): 정규화 `https://user:pw@example.com/a` → 사용자 정보 유지 → `https://example.com/a`(ISSUE-001) / `?UTM_Source=x&Si=1&utm_=k` → 설계 없음 → `?utm_=k` / `?a` → `?a=`, `?q=a%20b` → `?q=a+b` / `https://例え.jp/パス` → `https://xn--r8jz45g.jp/%E3%83%91%E3%82%B9` / `HTTPS://WWW.EXAMPLE.COM` → `https://example.com` / `http://example.com:443/` → `http://example.com:443` / `https://www.www.example.com/` → `https://www.example.com` / `www2` 그대로 / `?b=2&a=1&a=0` → `?a=1&a=0&b=2` / `/a/`·`//` 그대로 / ftp:·file: 그대로 / 공백만 → `""` / embed·`#t` → `youtube:dQw4w9WgXcQ` / playlist → 일반 URL. 태그 `[]`·`['']` → `[]`, NBSP 두 개 → 공백 하나, 50자 넘는 태그 자른 뒤 공백 제거, `Ǆ`·`ǆ` → `["Ǆ"]`, 정해지지 않음: `ß`/`SS`·`İ`/`i`·NFC/NFD `é` 둘 다 유지, ZWSP 하나 유지(ISSUE-005). codec: 범위 밖 번호·빈 키·`v:"1"` → throw, 같은 키 두 번 → 뒤가 이김, `;`·`.` 태그 문제없음, `n:-1` → ready 빈 글, `m:null` → TypeError, `m:"str"`·`m:5`·`m:{r:1,n:1}` → incomplete, `m:{v:2,…}` → v 안 봄. store: `m=null` 열기 → `open()` TypeError, `m="garbage"` → `ready=false` 오류 없음, `{v:2, parts:[…]}` → 오류 없음(ISSUE-002) / 조각 7개 → 1개 중 `remove` 한 번 실패 → `write` 오류 1회, set 3회, 키 `m,c0,…,c6` 그대로(ISSUE-003)
- 실행·검증 명령: §17 명령이 package.json scripts와 맞음
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-001~003(차단), ISSUE-004~005(권고)

## A 2차

대상 커밋: b2a97c3 (리뷰: 서브 에이전트)

R별 판정:
- R1 거짓: 사용자 정보 유지·표준형 변환은 맞음, `utm_*` 규칙과 구현이 다름(ISSUE-006)
- R4 참: `src/storage`에 `remove` 호출 없음, 저장마다 `set` 한 번(`metadata-store.ts:238`)
- R6 참: null·문자열·숫자·`r` 없음·`n` 0·1.5·`v:2` 목록 모두 `unreadable`(처음 열 때와 `onChanged`), 올바른 스냅샷이 오면 다시 준비·보류한 편집 저장
- R7 참: 남는 자리를 같은 `set`에서 `0`으로 덮음, 다른 PC가 남긴 자리·`set` 실패 뒤 재시도도 같음, `remove` 0회
- R9 참: NFC, `trimBlank`, `toLowerCase` 비교
- R11 참: `npm run check` 통과
- ISSUE-001 고쳐짐: `url-key.ts:38-42`가 `user:pw@` 유지, 그 밖의 변환은 R1·설계에 적음
- ISSUE-002 고쳐짐: `isManifest`·버전 검사 → `invalid` → `unreadable`, `m=null` TypeError 없음
- ISSUE-003 고쳐짐: `remove` 없음, `toItems(text, revision, slots)`로 `0` 덮어쓰기, `chunkSlots`가 가장 큰 `cN`으로 셈
- ISSUE-004 고쳐짐: 쓰기가 `set` 하나
- ISSUE-005 고쳐짐: 대상 입력 모두 기대대로

실행한 확인:
- 다시 읽기: DESIGN.md, IMPLEMENTATION.md(변경 표 11개 경로), ISSUES.md·FIXES.md의 ISSUE-001~005
- diff: `git diff c2cd06d...b2a97c3 --stat`, `git diff c2cd06d...b2a97c3 -- src`, `git diff c2cd06d...b2a97c3 -- tests` 8개 파일 / `git diff --name-status main...b2a97c3` 변경 표 11개 모두 / `git diff --stat b2a97c3 33b0617` 기록 문서만 / `git rev-parse --short HEAD` 33b0617, `git status --short` 깨끗함 / `grep -rn "remove" src/storage/` 주석 두 곳만
- 빌드·시험: `npm run build` built dist/ / `npm run check` tsc 통과, 단위 9파일 136개 통과, 브라우저 13개 통과
- 경계 값: `npx vitest run --root <프로젝트> --config <scratchpad>/rv/vitest.config.mjs`(첫 시도는 설정 파일 시작 오류, 일반 객체 설정으로 다시 실행): `https://:pw@example.com/` → 같은 형태 → 같음 / `https://user@www.example.com:443/?b=1&a=2#x` → `https://user@example.com?a=2&b=1` → 같음 / `https://us%20er:p%40w@Example.COM/a` → 사용자 정보 그대로·호스트 소문자 → 같음 / `http://user:@example.com` → `http://user@example.com` → 같음 / `https://u@www.youtube.com/watch?v=…` → `youtube:dQw4w9WgXcQ` → 같음 / `:8080` → 유지 → 같음 / 앞뒤 공백 → 뺌 → 같음 / `''` → `''` / `?a=1&a=0` → 순서 유지 → 같음 / `?utm_=1&utm_a-b=2&SI=3&Fbclid=4&x=1` → `?x=1` → `?utm_=1&utm_a-b=2&x=1`(ISSUE-006). 목록: `v` 없음·`v:'1'`·`n:Infinity`·`[]`·`r:''` → invalid / `n:2` → incomplete / `n:1e9` → incomplete(ISSUE-007). 스토어: 원격 `m={v:3}` 뒤 편집 → `unreadable`·저장 없음 → 같음 / 그 뒤 올바른 스냅샷 → 준비·보류 편집 저장·원격 반영 → set 2회, `B=['b']`, `C=['r']`, `A=[]` / 원격 `m=5` → `unreadable` → 같음. 조각 자리: 2,000개(조각 3개) → 다른 스토어가 모두 지움 → `c1`·`c2` `0`, 108바이트, `remove` 없음 → 같음 / 늘렸다 줄이며 `set` 한 번 실패 → `write` 뒤 재시도로 비움 → 같음. 태그: `['ß','SS','ss']` → `['ß','SS']`·`['I','ı','i']` → `['I','ı']`(정해지지 않음, 설계상 `toLowerCase`), `[' a　　b​ ','A B']` → `['a b']`, `'a'*49+' b'` → a 49개, 조합형 120 코드 포인트 → 50자, `['﻿','⁠x','']` → `['x']`
- 실행·검증 명령: 볼 것에 없어 안 함
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-006(차단), ISSUE-007(권고)

## A 3차

대상 커밋: 11dfa7e (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 아래 경계 값이 모두 R1 문장과 같음, 단위 시험 통과
- R6 참: 조각 수가 범위 밖인 목록은 처음 열 때(`ready=false`)와 `onChanged`(`unreadable` 1회, 저장 0회) 모두 `unreadable`
- R11 참: `npm run check` 통과
- 나머지 R은 이번 diff가 코드를 바꾸지 않음(이전 차수 그대로), 전체 시험 통과
- ISSUE-006 고쳐짐: `src/storage/url-key.ts:10` `/^(utm_[\s\S]*|…)$/i`, 단위 시험 기대값 R1대로(`tests/unit/url-key.test.ts:37-40`)
- ISSUE-007 고쳐짐: `src/storage/codec.ts:149` `n < MAX_ITEMS(512)`, n=511·조각 511개는 `ready`

실행한 확인:
- 다시 읽기: DESIGN.md(R6 "1 이상 511 이하 정수"), IMPLEMENTATION.md(변경 표 11개 경로), ISSUES.md·FIXES.md의 ISSUE-006·007
- diff: `git diff --stat b2a97c3...11dfa7e` 9 files +118 −19 / `git diff b2a97c3...11dfa7e` 읽음 / `git diff --name-status main...11dfa7e` 16개, 변경 표 11개 모두 / `git status --short` 깨끗함 / `git diff 11dfa7e HEAD --name-only` 기록 문서만
- 빌드·시험: `npm run build` built dist/ / `npm run check` tsc 통과, Vitest 9파일 138개 통과, Playwright 13개 통과
- 경계 값: `npx vitest run --config <scratchpad>/rv/vitest.config.mjs --silent=false` 임시 시험 3개 통과: `utm_=1`·`UTM_=1`·`utm_a-b=1`·`utm_캠페인=1`·`utm_%20x=1`·`utm_+x=1`·`utm_%0A=1`·`utm_source`(값 없음)·`Utm_Source=1`·`SI=1` → 제거 → 제거 / `utm=1`·`utmsource=1`·`xutm_a=1`·`utm-source=1`·`sid=1`·`ＵＴＭ_a=1` → 남음 → 남음 / `fbclid=1&x=2` → `?x=2` → 같음 / `x=1&utm_=&y=2` → `?x=1&y=2` → 같음 / 정해지지 않음 `%75tm_source=1` → 빠짐(디코딩한 이름으로 비교) / `assemble`: n=511 조각 없음 → incomplete → 같음, n=511 조각 511개 → ready → 같음, n=512·1e9·Infinity·510.5·"3"·v:2 n=1000·v:2 n=1 → invalid → invalid / 스토어: 열 때 n=512·1e9 → `ready=false` → 같음, `onChanged`로 n=1e9 → `unreadable` → `[{"type":"unreadable","message":"malformed manifest"}]`, 이후 `setTags` 저장 없음
- 실행·검증 명령: 볼 것에 없어 안 함
- A 확인: `git diff --name-only 11dfa7e HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-006·007 확인됨)

## 최종 확인

대상 커밋: 11dfa7e

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
