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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
