# 079 로드맵 정리와 078 남은 고침
상태: A 작업

## A 1차

대상 커밋: 9c6799a (리뷰: 서브 에이전트)

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | `gallery.ts:4175-4178` pagehide에서 `keepTyped()`·`saveNow()`, 닫을 때와 같은 `addWords` 길. 닫기·새로 고침 브라우저 시험 통과 |
| R2 | 참 | 바뀐 것이 있는지 저장소가 판단, 0이면 저장하지 않음. 못 읽었으면 notReady(설계에 있음). tag-view 시험 통과 |
| R3 | 참 | tag-view 시험 통과 |
| R4 | 거짓 | 첫 문장은 참(quick-add.spec:333, 리뷰의 확인에서도 남음). 옮기기가 실패하는 그 순간 창을 닫으면 실패한 폴더가 기본 폴더로 남음(ISSUE-001) |
| R5 | 참 | enqueueSave가 거절을 write 오류로 알리고 다시 예약, write 실패면 dirty를 되살림. 단위 시험 통과 |
| R6 | 참 | `check.yml:71` `npm run check`. 실행 50227701997(70a9be5) 성공: 단위 546, 브라우저 304, flaky 없음 |
| R7 | 참 | main의 500ms 넘는 고정 대기 15개(합 21.6초)가 0개, 저장 지연은 page.clock. 빠진 장면은 단위 시험과 새 브라우저 시험으로 옮겨짐 |
| R8 | 참 | folder-carry·badge·search 단위 시험 통과 |
| R9 | 참 | main과 대상을 같은 스크립트로(3,000개, 1440x900, 7회 중앙값): 첫 글자 321→82ms, 다음 글자 212→15ms. 검색어 8개의 결과 수와 순서가 같음 |
| R10 | 참 | `quota.ts` fitsInSync를 세 저장소가 씀, main의 세 검사와 같은 식, 경계 값 7개 통과 |
| R11 | 참 | 초기화 열쇠 9개가 main과 같음, backup이 표를 씀, 표에 없는 상수 열쇠는 시험이 실패. 놓치는 꼴이 있음(ISSUE-005) |
| R12 | 참 | contrast.test와 브라우저 contrastOver 통과(1440x900 기준) |
| R13 | 참 | 강제 색 브라우저 시험(home, theme) 통과 |
| R14 | 참 | `styles/motion.css`가 `*`, `::before`, `::after`의 움직임을 `none !important`로 |
| R15 | 참 | `backdrop.ts:187-221`(blur, 모달 창, 10초), `base.css:60` paused라 멈춘 자리에서 이어짐 |
| R16 | 거짓 | 놓이는 자리는 전체 찾기와 같음. '한 번 찾을 때 60개 미만'은 한 줄 23개 이상이면 거짓(ISSUE-002) |
| R17 | 참 | localeFor 경계 값 통과, registerMenus를 onInstalled·onStartup에서 |
| R18 | 참 | `backup-window.ts:88` 512MiB 넘으면 tooBig, `DECISIONS.md:723-725`에 이유, externally_connectable·content_scripts 없음 |
| R19 | 참 | 861df88^·861df88·대상을 esbuild로 묶으면 경로 주석만 빼고 같음(4,336줄), 나누기 전 원본과의 차이는 `-webkit-mask` 6줄, dist의 시트도 같음 |
| R20 | 참 | 동기화됨·sync.ok·sync-dot·`--ok` 없음, '저장 확인 필요'는 tags.spec에서 보임 |
| R21 | 참 | 지운 변수 3개, 정의만 되고 읽지 않는 변수 0개, 지운 class 6개 남지 않음 |
| R22 | 참 | 지운 이름 8개와 body의 data-view 없음, export 376개 모두 다른 파일이 씀, main에서 안 쓰인 84개가 기록과 같음 |
| R23 | 참 | release zip 20개, icon-small.svg·숨김 파일·.map 없음, 기존 zip과 바이트까지 같음 |
| R24 | 참 | 찾은 주석은 고쳐짐. 나누기로 새로 낡은 가리킴 16곳(ISSUE-004) |
| R25 | 참 | 문서에 적힌 경로와 이름이 모두 있음 |
| R26 | 참 | 버전은 manifest의 0.1.0 하나, `manifest.test.ts:18-25`가 CHANGELOG 첫 제목과 비교 |
| R27 | 참 | manifest·_locales diff 없음, package.json·lock은 version 줄만 빠짐 |
| R28 | 참 | ROADMAP의 [x] (079) 항목과 나눠 남긴 일 확인 |

### 실행한 확인

- 다시 읽기: DESIGN·IMPLEMENTATION(9c6799a판과 70a9be5판), PROJECT_CONTEXT, 전체 diff, 관련 소스 → 변경 표 147줄이 diff 147개와 종류까지 같음(생성 43 = A, 수정 104 = M). `git diff --name-only 9c6799a 70a9be5` → IMPLEMENTATION.md 하나(기록 폴더 밖이 같음).
- diff: `git diff --name-status main...9c6799a`, `git diff --stat main...9c6799a`, `git diff main...9c6799a`(파일로 받아 19,355줄 모두 읽음), `git merge-base main 9c6799a` → 147 files, +9135 −6442, 커밋 62개, merge-base = main(ebd0991).
- 빌드·시험: `npm run check` → 종료 0, 7분 23초. 타입 검사 통과, 단위 41파일 546개, 브라우저 304개 통과, 실패·flaky 없음. `gh run view 50227701997 --log` → 단위 546, 브라우저 304(13.8분), flaky 없음. `gh run view 50225523254 --log` → flaky 1(tag-view.spec.ts:430, 9c6799a에서 고침).
- 경계 값: fitsInSync 7개, nearestInRows 7개, localeFor 10개, 검색 4개, shipped 9개, 백업 크기 2개 → 모두 기대와 같음. 빠른 추가(r4close.mjs, r4real.mjs): 열어 둔 실패 → 공부(같음), 그 순간 닫은 실패 → 기대 공부, 실제 재즈·999999(ISSUE-001). 끌기(r16real.mjs, r16wide.mjs, 실제 Chromium 창 6가지) → 한 줄 23개 이상에서 60개 이상(ISSUE-002). 설정 시험을 임시 복사본에서 → 이어 붙인 열쇠·하위 폴더 열쇠를 놓침(ISSUE-005). 리뷰의 명령 197개 원문: `/private/tmp/claude-501/s/111819006897/scratchpad/review079-commands.txt`.
- 실행·검증 명령: '실행·검증 명령' 절의 명령(npm ci, build, typecheck, test, test:e2e, check, icons, package, screenshots)이 모두 package.json에 있고 '미정'·'없음' 없음. icons·screenshots는 추적하는 그림을 덮어써 실행하지 않음(이 작업에서 안 바뀜). 설정 파일을 바꿔 A가 따로 함(70a9be5): `npm ci --prefer-offline` → 통과, `rm -rf dist && npm run build` → built dist/(gallery.css 한 파일과 map), `node real-run.mjs <작업 트리> <그림 폴더>` → 환영 탭, 시트 하나(규칙 679, @import 0), 카드 3개, 빠른 추가 창 시트, 쪽·콘솔 오류 없음, 라이트·다크 화면을 눈으로 봄, `npm run package` → 20개 파일(`unzip -l`), `npm run build`로 개발 빌드를 되돌림.

### 발행한 ISSUE

ISSUE-001·002(차단), ISSUE-003·004·005(권고).

## A 2차

대상 커밋: 30b1c7d (리뷰: 서브 에이전트, 다시 하는 리뷰: 이전 대상 9c6799a, 볼 것: ISSUE-001~005)

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1·R2·R3·R5 | 참 | 이번 diff 밖(gallery.ts는 주석만). tags·tag-view·metadata-store 시험이 전체 확인에서 통과 |
| R4 | 거짓 | 두 문장은 실제 크롬에서 참(경계 값 A·B 5/5). 작은 창의 기록이 남아, 다른 북마크의 창에서 지금 폴더를 누른 뒤 처음 북마크를 다른 곳에서 옮기면 기본 폴더가 기록의 폴더로 바뀜(경계 값 D, ISSUE-006) |
| R6 | 참 | 30b1c7d의 GitHub 실행 50234733249 성공. `paths` 규칙상 CHANGELOG.md만 바꾼 push도 확인이 돎(GitHub 문서) |
| R7~R10 | 참 | 이번 diff 밖, 시험 통과. R9의 시간은 다시 재지 않음 |
| R11 | 참 | ISSUE-005에 적힌 꼴은 모두 잡힘. 남은 꼴은 ISSUE-007 |
| R12~R15 | 참 | 이번 diff 밖(contrast.test·backdrop.ts는 주석만), 시험 통과 |
| R16 | 거짓 | 폴더 창의 실제 배치(마지막 열 오른쪽 빈 곳)에서 한 줄 7개면 42개, 28개면 126개를 잼(ISSUE-002 다시 열림). 놓이는 자리는 전체 찾기와 같음 |
| R17~R23 | 참 | 이번 diff 밖, 시험 통과 |
| R24 | 참 | 로드맵이 찾은 주석 기준. 이번에 고친 16곳 중 2곳이 틀림(ISSUE-004 다시 열림) |
| R25 | 참 | DECISIONS.md:710의 끌기 수는 R16과 같은 까닭으로 틀려 ISSUE-002에 함께 |
| R26 | 참 | manifest.test 통과, CHANGELOG.md만 바꾼 push도 GitHub 확인 대상 |
| R27 | 참 | onMoved는 있는 bookmarks 권한으로 받음, `quickAddChoice`는 영향 범위에 있음, 백업 형식과 의존성 그대로 |
| R28 | 참 | 이번 diff 밖 |

### 실행한 확인

- 다시 읽기: ISSUES·FIXES·DESIGN·IMPLEMENTATION(30b1c7d판과 fd5c4b7판), 바뀐 소스(`src/gallery/quick-add.ts`, `src/background/quick-add.ts`, `tests/e2e/quick-add.spec.ts`), PROJECT_CONTEXT, package.json, check.yml → IMPLEMENTATION 표가 `git diff --name-status main...30b1c7d`와 같음(표에만 있는 FIXES·ISSUES는 기록 커밋 fd5c4b7에서 생김). `git diff 30b1c7d HEAD --stat -- . ':!branches'` → 대상 뒤 기록 폴더 밖 변경 없음.
- diff: `git diff --stat 9c6799a...30b1c7d`, `git diff 9c6799a...30b1c7d`(724줄 모두 읽음), `git merge-base 9c6799a 30b1c7d` → 23 files, +194 −80, 커밋 7개, merge-base 9c6799a.
- 빌드·시험: `npm run check` → 종료 0, 7분 29초. 타입 검사, 단위 41파일 550개, 빌드, 브라우저 304개 통과. GitHub 실행 50234733249(30b1c7d) success: 단위 41파일, 브라우저 304개, flaky 없음.
- 경계 값: R4(r4.spec.ts, 실제 Chromium) A 지운 폴더를 누르고 같은 차례에 닫기 → 공부 5/5, B 재즈를 누르고 닫기 → 재즈 5/5, C 재즈와 지운 기타를 같은 차례에 → 공부 4/4(북마크는 재즈, 최근 맨 앞 재즈), D 작은 창에서 X를 F로 → 다른 북마크의 창에서 지금 폴더 G → X를 다른 곳에서 F 안에서 옮김 → 기대 G, 실제 F(ISSUE-006). R16(r16b.spec.ts, 3,000개 폴더 창, 작게·보통·크게) 한 줄 7개 35~42, 28개 98~126, 29개 101. sim.mjs 시험 배치 35·98, 고정 너비와 타일 하나 빈 곳 42~49·126~154(ISSUE-002). R11(임시 사본에 심음) 일곱 꼴 잡힘, `gallery.a:b`·`gallery.설정`·`${P}.x` 놓침(ISSUE-007). R6 CHANGELOG.md만 → 포함, README.md만 → 제외(GitHub 문서의 순서 규칙, push는 하지 않음). ISSUE-004 16곳 중 14곳 맞음, 2곳 틀림.
- 실행·검증 명령: 1차와 같음(package.json에 모두 있음). 이번 diff에서 바뀐 설정 파일은 check.yml 하나(ISSUE-003)이고, 빌드 결과를 쓰지 않는 GitHub 설정이라 그 확인은 그 push의 실행 50234733249와 로컬 `npm run check`로 함.

### 발행한 ISSUE

ISSUE-002(차단)·ISSUE-004(권고) 다시 열림, ISSUE-006(차단)·ISSUE-007(권고) 새로. ISSUE-001·003·005 확인됨.

## A 3차

대상 커밋: 909dad4 (리뷰: 서브 에이전트, 다시 하는 리뷰: 이전 대상 30b1c7d, 볼 것: ISSUE-002·004·006·007)

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R4 | 참 | ISSUE-006 고침: 이미 그 폴더를 누를 때도 기록을 새것으로 바꾸고(`src/gallery/quick-add.ts:166-168`), 마지막 고른 것의 옮기기가 실패하면 지우며(`:179-183`), 워커는 고른 지 1분 안일 때만 씀(`src/background/quick-add.ts:74,83-88`). e2e `quick-add.spec.ts:417`·`:378` 통과, 경계 값 B1~B3 |
| R11 | 참 | `settings.test.ts` 통과, 심어 본 14꼴 중 13꼴을 잡음. 남은 꼴은 ISSUE-008(권고) |
| R16 | 거짓 | 타일이 제자리에 있을 때는 맞음(작게·보통·크게 최대 49·154). 칸이 옮겨진 뒤 미끄러지는 0.3초 동안 실제 Chromium 55, 시뮬레이션 최대 57·210(ISSUE-002 다시 열림). 놓이는 자리는 미끄러지는 동안에도 전체 찾기와 같음(1,945,933점 중 동점 2점) |
| R24 | 참 | ISSUE-004의 두 주석이 규칙이 있는 파일을 가리킴(`styles/tiles.css:26-31`, `styles/tag-view.css:5-36`), '(gallery.css)'로 잘못 가리키는 곳 없음 |
| 그 밖의 R | 다시 판정하지 않음 | 다시 하는 리뷰의 볼 것 밖. 전체 확인은 모두 통과 |

### 실행한 확인

- 다시 읽기: DESIGN·IMPLEMENTATION·ISSUES·FIXES(작업 트리, HEAD 0ed022b), `drag.ts` 1-140, `src/background/quick-add.ts`, `src/gallery/quick-add.ts` 90-209 → IMPLEMENTATION 표와 `git diff --name-status main...909dad4`가 양쪽 차이 없음(151개). `git diff 909dad4 HEAD --stat` → `branches/` 문서 5개만.
- diff: `git diff --stat 30b1c7d...909dad4`, `git diff 30b1c7d...909dad4`(경로 없이 738줄, 19개 파일 읽음) → 19 files, +286 −69, 커밋 3개(fd5c4b7, 3cd1377, 909dad4).
- 빌드·시험: `npm run check` → exit 0, 10분 50초. typecheck, 단위 41파일 550개, 빌드, 브라우저 305개 통과(`quick-add.spec`의 079 시험 `:334`와 `:417` 포함).
- 경계 값: ISSUE-006(실제 Chromium) B1 Page를 작은 창에서 공부로 → Other(재즈에 있음)의 창에서 폴더 칸 Enter(지금 폴더 재즈) → 창 밖에서 Page를 공부 안 맨 앞으로·북마크바로·다시 공부로 → 기대 재즈·재즈·재즈, 결과 재즈·재즈·재즈. B2 공부를 고른 뒤 1분 안에 창 밖에서 공부 안 순서 바꾸기·재즈로·다시 공부로 → 공부, 공부. B3 기본 재즈와 기록 {Page, 공부, at}에서 Page를 공부로: at 61초 전 → 재즈, 재즈 / 60초 전 → 재즈, 재즈 / 59초 전 → 공부, 공부 / 1시간 뒤(시계를 되돌린 경우) → 정하지 않음, 공부(화면 조작으로는 만들 수 없는 상태라 문제로 쓰지 않음). ISSUE-007 14꼴을 임시 사본에 하나씩 심음 → 13꼴 실패(잡음), `"gallery.a'b"` 통과(ISSUE-008). ISSUE-002 실제 Chromium(폴더 창 3,000개, 작게 150x140.75, 한 줄 7개, 빈 곳 158px) 4줄 옮김 0.1초 뒤 → 기대 50 미만, 결과 55 / 2줄·1줄 → 48 이하 / 제자리 → 42~48. 시뮬레이션 제자리 49·154, 미끄러지는 동안 55~57·180~210, 놓이는 자리 같음(동점 2점).
- 실행·검증 명령: 없음(다시 하는 리뷰의 볼 것 밖).

### 발행한 ISSUE

ISSUE-002(차단) 다시 열림, ISSUE-008(권고) 새로. ISSUE-004·006·007 확인됨.

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
