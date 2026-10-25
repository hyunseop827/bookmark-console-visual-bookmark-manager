# 005 메타데이터 저장 계층
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
