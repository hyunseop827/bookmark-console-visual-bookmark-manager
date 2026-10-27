# 019 유튜브 재생목록 썸네일
상태: 병합 가능

## A 1차

- 대상 커밋: ab1b857 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `requestPlaylistThumbnails`가 재생목록만 있는 북마크를 요청하고 `.card`(바깥·패널·검색)에 `setCardThumbnail`, `createCard`는 `extraThumbnail`로 캐시를 찾음. e2e `youtube.spec.ts:74`가 세 곳 확인·통과.
  - R2 거짓(작은 차이): 다른 호스트·`http:`·빈 값·JSON 아님·문자열 아님은 버리지만 접두어 없는 `https://ytimg.com/...`도 받아들임(ISSUE-001).
  - R3 참: 키 `ytpl:<ID>`, 찾음 30일·없음 1일(30일-1ms 유효, 30일 정각 만료), fetch 실패는 캐시 안 함, 다시 열면 요청 0(e2e).
  - R4 참: 같은 ID는 `pending` 공유, 동시 4개(단위), fetch 실패해도 자리 반환(경계 9건).
  - R5 참: `playlistOnlyId`는 videoId가 있으면 undefined. e2e에서 `watch?v=&list=`·일반 링크는 oEmbed 요청 없음.
  - R6 참: `git diff main...ab1b857 -- src/manifest.json` 0줄, manifest 시험 통과.
  - R7 참: oEmbed 404면 대체 아트·`#status` 빈 값(e2e). 이미지 오류는 004 `addThumbnail` 그대로.
  - R8 참: `npm run check` exit 0(타입 검사, 단위 197, 브라우저 79).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `cat branches/019-feature-youtube-playlist-thumbnails/DESIGN.md .../IMPLEMENTATION.md` 읽음. `git diff --name-status main...ab1b857` → 12개 파일, 변경 표 9개 파일 모두 있음. `git diff main...ab1b857 -- . ':!branches' ':!docs'`와 `git diff main...ab1b857 -- docs` 읽음. `git diff main...ab1b857 -- src/manifest.json | wc -l` → 0. `git show f515cbc:docs/HANDOFF.md`로 "병합·push됨" 미리 적는 관례 확인.
  - 빌드·시험: `npm run check` → exit 0, Test Files 13 passed, Tests 197 passed, Playwright 79 passed (2.9m).
  - 경계 값: scratchpad `edge.ts`를 esbuild로 묶어 node로 실행. `isYouTubeImageUrl`: `https://ytimg.com/a.jpg` → false → true, `https://I.YTIMG.COM/a.jpg` → true → true, `https://i.ytimg.com./a.jpg` → (정하지 않음) → false, `https://i.ytimg.com:8443/a.jpg` → true → true, `https://x@i.ytimg.com/a.jpg` → true → true, `https://i.ytimg.com.evil/a.jpg` → false → false, `data:`·`javascript:` → false → false, 앞 공백 → (정하지 않음) → true, null·`{}` → false → false. `playlistOnlyId`: `list=` 빈 값 → undefined → undefined, `list=P` → undefined → undefined, `list=WL` → "WL", `http://youtube.com/playlist?list=PLx` → "PLx", `youtu.be/?list=PLx` → "PLx", `watch?v=short&list=PLx` → "PLx", `list=PL%20x` → undefined, `list=PLa&list=PLb` → "PLa", 빈 문자열·잘못된 URL → undefined. 30일-1ms 유효, 30일 정각 만료. HTTP 302 → null 1일 캐시 → null 저장. `thumbnail_url: ''`·배열 본문 → null → null. `response.json()` TypeError → (정하지 않음) → null 1일 캐시. `storage.local.set` 실패 → (정하지 않음) → URL 반환·메모리 유지. 저장 t 1e15 → (정하지 않음) → 유효. 저장 t NaN → undefined. 저장 u `https://evil/a` → 쓰지 않아야 함 → 그대로 돌려줌. fetch 9건 모두 실패 → 9번 호출, 이후 요청 정상.
  - 실행·검증 명령: `.workflow/PROJECT_CONTEXT.md` §17과 `package.json` scripts(build, typecheck, test, test:e2e, check) 일치.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고), ISSUE-003(권고), ISSUE-004(권고)

## A 2차

- 대상 커밋: a8f9782 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 ab1b857, ISSUE-001~004)
  - ISSUE-001 고쳐짐(예): isYouTubeImageUrl에 `endsWith('.ytimg.com')`만 남아 `https://ytimg.com/a.jpg`는 false. DECISIONS.md 019 절 "`*.ytimg.com`(`i.ytimg.com` 등)"으로 R2와 맞음. 단위 시험 추가.
  - ISSUE-002 고쳐짐(예): isEntry가 저장된 `u`를 `isYouTubeImageUrl`로 다시 검사. ytimg 아님·http·빈 값 저장 항목은 undefined, request하면 다시 물어 올바른 값(fetch 1회).
  - ISSUE-003 고쳐짐(예): `response.json()` 오류 중 SyntaxError만 null 1일 캐시, 그 밖은 undefined·저장 없음.
  - ISSUE-004 고쳐짐(예): get이 `age >= 0 && age < ttl`, 미래 저장 시각은 만료.
  - R2 참: 위 ISSUE-001·002와 경계 값.
  - R3 참: 찾음 30일·없음 1일 경계, 네트워크 오류·읽기 중 끊김 캐시 안 함, 미래 시각 만료, 읽은 값 재검사. 바뀐 DESIGN.md R3와 일치.
  - R8 참: 빌드·타입 검사·단위 199·브라우저 79 통과.
  - 기록 문서: 변경 표 9개 파일이 `git diff --name-status main...a8f9782`에 모두 있음. DESIGN.md·IMPLEMENTATION.md·DECISIONS.md가 수정과 맞고, HANDOFF.md "단위 199개"도 실제와 같음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff ab1b857...a8f9782 --stat` → 8개 파일 +56/-21. `git diff ab1b857...a8f9782 -- src tests docs` 읽음(나머지 기록 폴더 DESIGN.md·IMPLEMENTATION.md는 작업 트리에서 읽음). `git diff --name-status main...a8f9782` → 기록 폴더 문서 3개와 docs/DECISIONS.md, docs/HANDOFF.md, src/gallery/gallery.ts, playlist-thumbnails.ts, render.ts, youtube.ts, tests/e2e/youtube.spec.ts, tests/unit/playlist-thumbnails.test.ts, tests/unit/youtube.test.ts. `git diff main...a8f9782 --stat -- src/manifest.json` → 출력 없음.
  - 빌드·시험: `npm run build` → "built dist/". `npm run check` → 통과, 브라우저 79 passed. `npm test` → Test Files 13 passed, Tests 199 passed. `npm run typecheck` → 오류 없음.
  - 경계 값: scratchpad edge.test.ts. `npx vitest run --root / <경로>` → 루트 전체를 훑다 시간 초과로 중단. 필터 `edge` 실행 → scratchpad의 `pw/edge.spec.ts`(Playwright 파일)가 잡혀 실패(이 작업과 무관). `npx vitest run --root <scratchpad> edge.test.ts` → 통과. `... --silent=false --reporter=verbose`로 결과 확인. isYouTubeImageUrl: `https://ytimg.com/a.jpg` → false → false, `https://YTIMG.COM/a` → false → false, `https://I.YTIMG.COM/a` → true → true, `https://a.b.ytimg.com/a` → true → true, `:8443` → true → true, `user@i.ytimg.com` → true → true, `http://i.ytimg.com/a` → false → false, `https://i.ytimg.com./a` → (정하지 않음) → false, `https://.ytimg.com/a` → (정하지 않음) → true(연결 불가 호스트, 깨지면 R7대로 대체 아트). load 후 get(now=0): `{u:'https://ytimg.com/a',t:0}` → undefined → undefined, `{u:'http://i.ytimg.com/a',t:0}` → undefined → undefined, `{u:'',t:0}` → undefined → undefined, `{u:null,t:0}` → null → null, `{u:IMG,t:0}` → IMG → IMG, 잘못 저장된 항목 request → IMG, fetch 1회. 만료: t=1000·now=999 → 만료 → undefined, t=1000·now=1000 → 유효 → IMG, 30일−1ms → IMG, 30일 → undefined, 없음 1일−1ms → null, 1일 → undefined, t=1e15 → undefined, t=NaN → (정하지 않음) → undefined, t=−5·now=0 → IMG. 요청 오류: json() TypeError → undefined·저장 없음, AbortError → undefined·저장 없음, SyntaxError → null·[ytpl:Z], `<html>` 본문 → null·[ytpl:Z], 빈 본문 → null·[ytpl:Z], HTTP 500 → null·[ytpl:Z], fetch throw → undefined·저장 없음. 모두 기대와 같음.
  - 실행·검증 명령: 없음
- A 확인: `git diff --name-only a8f9782 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음).
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: a8f9782

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
