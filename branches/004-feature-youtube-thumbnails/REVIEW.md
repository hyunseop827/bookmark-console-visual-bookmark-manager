# 004 유튜브 썸네일
상태: 병합 가능

## A 1차

대상 커밋: e0ee265 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 호스트 정확 일치 목록, http·https만, watch?v=(쿼리 순서 무관)·youtu.be·shorts·live·embed·v에서 11자 ID. 단위·경계 값 통과
- R2 참: `list=` 재생목록 ID(2자 이상), `/playlist?list=`만 있으면 `{playlistId}`·썸네일 없음, e2e 재생목록 카드 img 0개
- R3 참: 채널·검색·홈, 10·12자 ID, 허용 밖 글자, 사칭 도메인, ftp·javascript·file·data, 잘못된 URL, 빈 값 모두 null
- R4 참: `https://i.ytimg.com/vi/<ID>/hqdefault.jpg`, object-fit cover, img 상자가 썸네일 영역과 같음(225.19×126.66, 비율 1.778)
- R5 참: 500·404 120×90에서 img 제거·대체 아트 유지, 받는 중 img opacity 0·대체 아트 보임, 200 HTML·빈 응답·200 120×90도 제거, 121×90은 표시
- R6 참: `loading="lazy"`를 src보다 먼저 정함, 300개 중 요청된 썸네일 0보다 많고 300보다 적음
- R7 참: `dist/manifest.json` permissions `["bookmarks"]`뿐
- R8 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 8개), IMPLEMENTATION.md(변경 표 7개 경로), README-workflow.md(규칙 문서 아님), `.workflow/PROJECT_CONTEXT.md` §17, `package.json`, `playwright.config.ts`
- diff: `git diff --name-status main...e0ee265` 8개(변경 표 7개와 REVIEW.md) / `git diff main...e0ee265` 전체, `-- . ':!tests' ':!branches'`·`-- tests`로도 읽음 / `git diff --name-only e0ee265 HEAD` DESIGN.md·IMPLEMENTATION.md만
- 빌드·시험: `npm run build` built dist/ / `npm run check` 타입 검사 통과, Vitest 6파일 78개 통과, Playwright 12개 통과
- 경계 값: `node --experimental-strip-types <scratchpad>/edge.mts`: watch?list=PLabc&v=ID&t=1 → 영상+재생목록 → 같음 / watch?v=ID#t=30 → 영상 → 영상 / m.youtube.com/shorts/ID → 영상 → 영상 / music watch+list=RDAMVM… → 영상+재생목록 → 같음 / nocookie embed → 영상 → 영상 / www.youtu.be/ID → 영상 → 영상 / /shorts/ 빈 값·10자 ID·embed/ID%20·v=…%21·gaming.youtube.com·youtube.co.kr·youtu.be.evil.example·file://·data:·//youtu.be/ID·youtu.be/(100000자)·list 1자·list 빈 값·/playlist·channel/UC… → null → null / watch/?v=ID·youtu.be/ID/extra·v=%64Qw4w9WgXcQ·:8443·user:pw@·앞뒤 공백 → 영상 → 영상 / v 두 개 → 첫 값 → 첫 값 / list 5000자 → 영상+재생목록 → 같음 / 정해지지 않음: youtu.be/watch?v=ID·?V=ID·/Watch·/SHORTS·끝 점 호스트 → null(이전과 같은 대체 아트), /@channel?list=PLabc → `{playlistId}`·썸네일 없음. `npx playwright test --config <scratchpad>/pw.config.mjs` edge.spec 통과: 받는 중 → 대체 아트·opacity 0 → 같음, 응답 뒤 card-thumb--image·opacity 1 / 200 HTML·200 빈 응답·200 120×90 → 제거 → 제거 / 121×90 → 표시 → 표시 / music watch+list → 썸네일 → 썸네일 / 움직임 줄이기 → transition 없음 → 0s
- 실행·검증 명령: §17이 package.json scripts·playwright.config.ts와 맞음, 빠지거나 미정 없음
- 작업 밖 원인: 없음(실제 i.ytimg.com 응답 대신 요청 가로채기로 확인)
- A 확인: `git diff --name-only e0ee265 HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음

## 최종 확인

대상 커밋: e0ee265

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
