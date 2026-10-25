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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
