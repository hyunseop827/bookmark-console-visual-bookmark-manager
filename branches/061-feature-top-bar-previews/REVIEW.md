# 061 상단 바, 만든 이 정보, 미리보기 하나로
상태: A 작업

## 서브 에이전트 1차

대상 커밋: 68d4d8a (리뷰: 서브 에이전트)

R별 판정:
- R1 참: top-bar.spec 1번 통과. 1280x800·1001x700·1000x700·700x400·400x120 모두 바 x 0·폭 = 창 폭, 내린 뒤에도 y 0. 독 위끝 91 > 바 아래끝 75(내리기 전후 같음), 시계 30px 두 줄.
- R2 참(위끝 조건): 시험 통과. 1280x800 처음 118·위로 끈 뒤 83·크게 91, 700x400 133(바 125). 창 31·32·36개 z 최대 39, 설정 패널이 창 위. 400x120(화면이 바보다 낮음)은 위끝 112 < 바 125. 창 아래끝이 화면 밖으로 나가는 것은 ISSUE-001.
- R3 참: language.spec 폭 시험 통과, 1280·1001·1000·700·400 폭 가로 스크롤 0.
- R4 참: top-bar.spec 3번과 palette.spec(Tab 순서) 통과, 글·주소·`target`·`rel`이 요청과 같음.
- R5 참: web-previews.spec 통과. 꺼진 채 유튜브 8가지 주소(youtu.be·shorts·music·m.·nocookie embed·v+list·playlist·live) 요청 0·이미지 0, 켠 뒤 영상마다 hqdefault·재생목록 oEmbed 1회, 꺼진 채 직접 넣은 `i.ytimg.com` 주소는 보임, 빠르게 세 번 누르면 꺼짐으로 끝남.
- R6 참: web-previews.spec 3·4번(타일·종이·열린 창·독) 통과.
- R7 참: web-previews.spec 2번 통과.
- R8 참: i18n.test 통과, 영어 단추 "Turn on previews"·title·만든 이 줄 확인.
- R9 참: PRIVACY·STORE·DECISIONS·HANDOFF와 youtube.ts·playlist-thumbnails.ts·render.ts 머리 주석이 맞음. `npm run screenshots` 두 그림 모두 "미리보기 끄기".
- R10 참: `npm run check` 종료 0, tsc 통과, 단위 31파일 345개, 브라우저 218개(5.8분).

실행한 확인:
- 다시 읽기: `ls branches/061-feature-top-bar-previews/ && git log --oneline -3 && git status --short` → 문서 3개, HEAD 68d4d8a, 변경 없음. DESIGN·IMPLEMENTATION, grep·sed로 gallery.ts·render.ts·dock.ts·gallery.css·folder-window(s).ts·drag.ts·index.html·fixtures.ts·screenshots.mjs·i18n.test.ts·custom-thumbnails.spec.ts, `git show main:src/gallery/gallery.css`·`git show main:src/gallery/gallery.ts`(refreshThumbnails), IMPLEMENTATION의 `경로:줄` 확인 grep → 모두 맞음. 규칙 문서(CHANGELOG·CONTRIBUTING) 없음
- diff: `git diff --name-status main...68d4d8a && git diff --stat main...68d4d8a | tail -3` → 32파일(+1107/−201), 변경 표 파일 모두 있음. `git diff main...68d4d8a > <scratchpad>/full.diff` 2300줄 전부 읽음
- 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo "EXIT $?"` → EXIT 0, 345 + 218 통과. `npm run screenshots` → 두 장, 둘 다 "미리보기 끄기", 바가 화면 폭 전체
- 경계 값: 임시 폴더 `edge.cjs`·`paper.cjs`. `node edge.cjs win`(1회차 dblclick이 아주 작은 화면에서 바에 가려 TimeoutError, 이벤트로 열게 고쳐 다시) → 창 7가지 크기: 기대 창 위끝 ≥ 바 아래끝·창 전체가 화면 안 → 1280x340 83/363, 700x380 133/413, 700x400 133/413, 700x200 133/317, 700x140 132/256으로 아래가 넘침(ISSUE-001), 1280x370·1280x400·700x420·700x440은 들어감. `node edge.cjs yt` → R5 근거대로. `node edge.cjs many` → 창 29/30/31/32/36개 z 최대 38/39/39/39/39·최소 10, 바 덮임 없음(ISSUE-002). `node paper.cjs` → 폴더 안 북마크에 이미지 주소를 넣으면 바깥 종이 이미지 0 → 1(ISSUE-003)
- 실행·검증 명령: `ls scripts tests tests/unit; grep -n "testDir\|webServer" playwright.config.ts vitest.config.ts` → §17의 명령이 모두 프로젝트에 있음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단)

## 서브 에이전트 2차

대상 커밋: 5413f79 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: top-bar.spec 1번 통과, 이번 코드 변경은 `.folder-window` CSS뿐.
- R2 거짓(바가 화면보다 높을 때만): 바가 화면보다 낮은 모든 크기에서 처음 열기·계단식·끌기·크게·경고로 바가 커질 때 위끝 ≥ 바 아래끝, 설정 패널이 창 위. 400x120(바 125 > 화면 120)은 위끝 112 < 바 125(ISSUE-004).
- R3 참: language.spec 통과.
- R4 참: top-bar.spec 3번과 palette.spec 통과.
- R5 참: web-previews.spec·youtube.spec 통과.
- R6 참: web-previews.spec 통과, 다른 PC에서 바꾼 썸네일도 종이·독이 바로 바뀜(G).
- R7 참: web-previews.spec 통과.
- R8 참: i18n.test 통과.
- R9 참: DECISIONS 061의 창 높이 문장이 CSS와 맞음. `npm run screenshots`는 볼 것과 무관해 다시 하지 않음.
- R10 참: `npm run check` EXIT 0.

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): 1280x340 83/332, 700x380 133/372, 700x400 133/392, 700x200 133/192, 700x140 132/134(보통·크게 같음). 296px 경계 1280x371·372, 700x421·422에서 높이 280. 처음 열기·계단식·끌기·모서리·경고 모두 맞음, 1280x340을 거쳐 돌아와도 자기 크기 600. 다만 바 아래가 17px 이하면 ISSUE-004.
- ISSUE-002 고쳐짐(예): DESIGN.md:54가 `folder-windows.ts:90-92`(`windowLevel`)와 `tests/unit/folder-windows.test.ts`(통과)와 맞음.
- ISSUE-003 고쳐짐(예): DESIGN.md:65가 코드와 맞음(정의 `gallery.ts:1338`, 부르는 곳 1302·1366·1474·2246·2275). 다른 PC 경로 실행 종이·독 이미지 0 → 1 → 0.

실행한 확인:
- 다시 읽기: `ls branches/061-feature-top-bar-previews/ && git log --oneline -6 && git status --short` → 문서 5개, HEAD 6555054, 깨끗함. Read로 DESIGN·IMPLEMENTATION·ISSUES·FIXES. `sed -n 1,140p`·`140,260p src/gallery/folder-window.ts`, `sed -n 85,110p`·`800,835p`·`1330,1370p`·`2258,2270p src/gallery/gallery.ts`, `sed -n 2180,2215p`·`90,100p`·`110,120p src/gallery/gallery.css`, `sed -n 75,110p src/gallery/folder-windows.ts && cat tests/unit/folder-windows.test.ts`, `grep -n "refreshThumbnails\|onThumbnailsChanged" src/gallery/*.ts`, thumbnail-store.ts·url-key.ts·dock.ts·web-previews.spec.ts:240-300, 줄 번호 grep(`.folder-window {` 2188, top-bar.spec `^test(` 30/131/224)
- diff: `git diff 68d4d8a...5413f79 --stat && git diff 68d4d8a...5413f79` → 6파일 +65/−8. `git diff --name-status 5413f79 6555054 && git diff --name-status main...5413f79` → 6555054는 FIXES·ISSUES만, 변경 표 파일 모두 있음
- 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo "EXIT $?"` → EXIT 0, tsc 통과, 단위 31파일 345개, 브라우저 218개(5.8분)
- 경계 값: `node edge.cjs win`(1회차 창을 `dialog.close()`로 닫아 C가 []·D TypeError, 스크립트 잘못이라 닫기 단추로 고쳐 2회차) → B·B2 자기 크기: 1280x340·700x200·700x143을 거쳐 1280x800으로 돌아오면 높이 600·위끝 118·저장 null(통과), 700x142를 거치면 높이 280·위끝 133·저장 `{"x":24,"y":133,"width":652,"height":1,"maximized":false}`(실패, ISSUE-004). A 보통·크게: 표의 12가지 크기 모두 위끝 ≥ 바 아래끝·아래끝 ≤ 화면 높이·296px 이상이면 높이 ≥ 280(통과). C 처음 열기+계단식 1280x340·700x300·700x200 통과. D 1280x340 제목 줄·모서리 끌기 83/332 통과. E 경고로 바가 커질 때 1280x340 126/332·700x300 176/292, 사라지면 돌아옴(통과). F(기대 없음) 700x140 132/134·높이 2·저장 height 0, 400x120 112/114·높이 2·저장 height 0. `node edge.cjs paper` → G 다른 PC 썸네일 종이·독 0 → 1 → 0(통과)
- 실행·검증 명령: `grep -n "실행·검증 명령" -A 20 .workflow/PROJECT_CONTEXT.md | head -40; grep -n '"scripts"' -A 20 package.json` → §17의 check·build·test·test:e2e가 package.json과 맞음

발행한 ISSUE: ISSUE-004(차단), ISSUE-005(차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
