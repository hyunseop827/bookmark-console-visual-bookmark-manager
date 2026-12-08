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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
