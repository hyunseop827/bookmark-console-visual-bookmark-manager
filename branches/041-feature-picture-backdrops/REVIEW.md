# 041 기본 배경 그림 5장
상태: 병합 가능

## A 1차

- 대상 커밋: ca65b63 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: 묶음 `기본`·`단색`, 항목 11개 이름·순서, 처음 `picture-aurora`(`backdrop.ts:56-67`, `:74`, e2e·단위 통과).
  - R2 참: 다섯 파일이 `src/gallery/backdrops/`에 있고 빌드하면 `dist/gallery/backdrops/`로 복사(ls). fetch 200·그림으로 풀림, `::before` background-size `cover`, 주소 `chrome-extension://…/gallery/backdrops/<이름>.svg`, 외부 요청 0건.
  - R3 참: 라이트 `linear-gradient(rgba(237, 241, 248, 0.58), rgba(237, 241, 248, 0.74))`, 다크 `linear-gradient(rgba(6, 9, 20, 0.3), rgba(6, 9, 20, 0.6))`, 명시·시스템 테마 모두 따라감.
  - R4 참: `backdrop-drift` 60s, scale 1→1.05(`gallery.css:121-142`), 동작 줄이기면 `none`(`:2186`).
  - R5 참: 단색은 layer `none`, `--backdrop-image` 지워짐, `::before`·`::after` content `none`. 다크 남색 rgb(11, 18, 41), 라이트 남색 rgb(230, 235, 247), 라이트 테마 색 rgb(237, 241, 248), 라이트 장미 rgb(247, 232, 238).
  - R6 참: 그림 견본 5개 `linear-gradient(덮개), url(backdrops/<이름>.svg)`, 다크에서 다크 덮개, 단색 견본은 그림 없음.
  - R7 참: `default`·`gone`·모르는 값 → 오로라, 다른 탭 따라감, 다시 열어도 남음.
  - R8 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION 읽음. 규칙 문서는 `README-workflow.md`뿐. HANDOFF "001~041 병합·push됨"은 관례라 문제 아님.
  - diff: `git diff --name-status main...ca65b63` → 18개, 변경 표 파일 모두 있음. `git diff --stat main...ca65b63` → +395 −88. `git diff main...ca65b63 -- . ':!branches' ':!src/gallery/backdrops'`·`git diff main...ca65b63 -- src/gallery/backdrops` → 둘로 나눠 전체 읽음. `git diff --quiet ca65b63 -- src tests` → 작업 트리가 대상과 같음. 줄 참조(`backdrop.ts:50/74/131`, `gallery.css:10/59/109/349/2186`, `palette.ts:161`)가 변경 표와 맞음. `wc -c src/gallery/backdrops/*.svg` → aurora 2297, dusk 1495, mist 2145, nebula 1587, ocean 1779. 잔여 참조 grep(`ribbon`, `bg-glow`, `--wave`, `'default'`) → 리본 CSS·토큰 없음(그룹 id·주석·아이콘 스크립트 설명만).
  - 빌드·시험: `npm run check` → 타입 검사·단위·빌드·브라우저 138 통과(4.5m), exit 0. `npm run typecheck` → 0. `npm test` → 26 files·306 passed.
  - 경계 값: `npx playwright test --config <scratchpad>/edge/edge.config.ts --reporter=list` → 3 passed, `--config <scratchpad>/edge/pw.config.ts --reporter=list edge2`·`… edge3` → 각 1 passed. 저장값 `picture-`·`picture-AURORA`·앞뒤 공백·`""`·`ribbon`·`aurora`·`picture-aurora.svg`·`../x` → 오로라 → `picture-aurora`. `solid-navy` → 남색·그림 없음 → 같음. `picture-mist` → `url("backdrops/mist.svg")` → 같음. 다른 탭 `default`·`localStorage.clear()` → 오로라 → 같음. 다른 탭 `picture-dusk` → 따라감 → 같음. 320×640 → 화면보다 큼 → 345.6×691.2 cover. 3000×500 → 3240×540 cover. 500×3000 → 540×3240 cover. 시스템 테마로 팔레트 연 채 light→dark→light → 덮개·견본 따라감 → 같음(첫 시도에서 200ms 뒤 견본이 한 번 라이트였으나 edge2·edge3에서 재현 안 됨).
  - 실행·검증 명령: §17이 package.json scripts와 모두 맞음.
- 발행한 ISSUE: ISSUE-001(차단, DESIGN의 SVG 크기), ISSUE-002(권고, DECISIONS의 SVG 크기)

## A 2차

- 대상 커밋: 5842245 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 ca65b63, 볼 것 ISSUE-001·002
- ISSUE별: ISSUE-001 예(DESIGN.md:29 "장마다 약 1.5~2.3KB", 실제 1495~2297바이트, `dist/gallery/backdrops/` 크기도 같음). ISSUE-002 예(`docs/DECISIONS.md:187` "SVG, 장마다 약 1.5~2.3KB", IMPLEMENTATION 변경 표에도 적힘, "2~4KB"는 ISSUES.md의 인용에만 남음).
- R별 판정: R2 참(이 ISSUE 범위), R8 참(`npm run check` 0). ca65b63...5842245는 소스·시험·SVG를 바꾸지 않아 R1, R3~R7은 그대로.
- 실행한 확인:
  - 다시 읽기: `ls branches/041-feature-picture-backdrops/ && cat …/DESIGN.md …/IMPLEMENTATION.md …/ISSUES.md …/FIXES.md` → 읽음.
  - diff: `git diff ca65b63...5842245 --stat && git diff ca65b63...5842245 && git diff --name-status main...5842245 && wc -c src/gallery/backdrops/*.svg && git status --short && git rev-parse --short HEAD` → 4개(DESIGN, IMPLEMENTATION, ISSUES 새, docs/DECISIONS.md) 크기 표기만, 변경 표 파일 모두 있음, SVG aurora 2297·dusk 1495·mist 2145·nebula 1587·ocean 1779, 깨끗함, HEAD bdba3bd. `git grep -n -e '2~4KB' -e '2~4 KB' -e '1.5~2.3' 5842245 -- .` → "2~4KB"는 ISSUES.md 인용뿐, "1.5~2.3"은 DESIGN.md:29·IMPLEMENTATION.md:20·DECISIONS.md:187.
  - 빌드·시험: `npm run build` → built dist/, `dist/` SVG 크기 같음(합 9303). `npm run check` → 0, 브라우저 138 passed (4.5m).
  - 경계 값: dusk 1495바이트 → 약 1.5KB → 같음. aurora 2297바이트 → 약 2.3KB → 같음. KiB로 1.46~2.24도 "약"에 듦.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only 5842245 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 5842245

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
