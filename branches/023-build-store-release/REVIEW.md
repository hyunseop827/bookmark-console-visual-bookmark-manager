# 023 스토어 출시 준비
상태: 병합 가능

## A 1차

- 대상 커밋: 7a6a612 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `file src/icons/*.png` → 16·32·48·128 8-bit RGBA. `npm run icons` 뒤 `git status --short` 비어 있음.
  - R2 참: manifest diff는 `icons`·`action.default_icon`뿐, 권한 그대로. manifest 시험 통과.
  - R3 참: 기본 빌드에 `background.js.map`·`gallery/gallery.js.map`, `--release`에 .map 없음. `npm run package` 뒤 `find dist -name '*.map' | wc -l` → 0. 단, `--out` 경계 값은 ISSUE-001.
  - R4 참: zip 9개 파일 루트 기준, `manifest.json` 루트, .map 없음, `unzip -t` No errors, python zipfile 비교 same True.
  - R5 참: 1280×800 PNG, 폴더 3·북마크 8 대체 아트, 보이는 창 없음. 문서의 "태그"는 ISSUE-003.
  - R6 참: storage.sync(codec.ts:22, thumbnail-store.ts), storage.local(gallery.ts:116,126), IndexedDB(photo-store.ts:68), localStorage(gallery.ts:226), i.ytimg·oembed(youtube.ts:55,70), credentials omit·no-referrer(web-previews.ts:336-338), 이미지 no-referrer(render.ts:64)와 PRIVACY 일치. 짧은 설명 66자.
  - R7 참: `.gitignore`의 `release/`, §17의 icons·package·screenshots와 `release/`.
  - R8 참: `npm run check` 통과(단위 247, e2e 85).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...7a6a612` → 20개 파일, 변경 표 파일 모두 있음. `git diff main...7a6a612` → 714줄 전체. `git show main:scripts/build.mjs | grep -c "argv\|parseArgs"` → 0.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → 85 passed (2.6m). `npm run typecheck` → 오류 없음. `npm test` → 17 files, 247 passed. `rm -rf release dist && npm run package` → packed 9 files. `unzip -l` → 9개, 1980-01-01, .map 없음. `unzip -t` → No errors. `npm run screenshots` → saved, `file` → 1280 x 800.
  - 경계 값: 임시 사본에서 `build.mjs --out=` → 거부 또는 dist → 프로젝트 사본 전체 지워짐. `build.mjs --out src` → 소스 보존 → src/ 지워지고 빌드 실패. `build.mjs --foo` → 정하지 않음 → ERR_PARSE_ARGS_UNKNOWN_OPTION 종료(main은 무시). 다른 폴더에서 `--out rel` → 정하지 않음 → 프로젝트 루트 기준 `rel`. dist 없이 `package.mjs` → 정하지 않음 → ENOENT 종료(기본 동작이라 문제 아님).
  - 실행·검증 명령: §17이 package.json scripts 8개와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단), ISSUE-004(권고), ISSUE-005(권고)

## A 2차

- 대상 커밋: a3e37cb (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 7a6a612, ISSUE-001·002·003·005)
  - ISSUE-001 고쳐짐(아니오): 빈 값·`.`·`..`·`src`·`src/`·`./src/../src`·src 절대 경로는 거부. 대소문자를 구분하지 않는 이 기기에서 `--out=SRC`는 src 31개 파일을 모두, `--out=Src/gallery`는 src/gallery를 지움(31 → 11). 상위 폴더 변형(`/Users/hyunseop/developer`, `../../../DEVELOPER`, `/USERS`)도 판정식 계산상 refused: false(rm 실행 안 함). 원인 scripts/build.mjs:17-18이 문자열만 비교.
  - ISSUE-002 고쳐짐(예): DESIGN 스크립트 옵션 항목과 두 스크립트 머리 주석, 동작 일치(위험 폴더 거부 자체는 ISSUE-001).
  - ISSUE-003 고쳐짐(예): DESIGN.md:30이 스크립트와 맞음.
  - ISSUE-005 고쳐짐(예): 네트워크 요청이 없다는 오해는 없어짐. 새 문장의 저장 위치는 ISSUE-007.
  - R3 거짓: 대소문자 변형 경로에서 src 거부를 지키지 못함(ISSUE-001).
  - R4 참: 모르는 옵션 오류, 상대 경로 프로젝트 기준.
  - R5 참: DESIGN 스크린샷 항목이 스크립트와 맞음.
  - R6 참: 짧은 설명 70자.
  - R8 참: `npm run check` 통과(단위 249, 브라우저 85).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git log --oneline -6`, `git diff --stat 7a6a612...a3e37cb`, `git diff --name-status main...a3e37cb`(변경 표 파일 모두 있음), `git diff 7a6a612...a3e37cb`, `git rev-parse --short HEAD` → 637928e, `git diff a3e37cb HEAD --stat` → 기록 폴더 3개만.
  - 빌드·시험: `npm run build` → built dist/. `npm run check`(2회) → 타입 통과, 17 files·249 passed, 브라우저 85 passed (2.7m). `grep -n "247\|249\|023" docs/HANDOFF.md` → 18줄 247개.
  - 경계 값: `git archive a3e37cb | tar -x -C <scratchpad>/copy` 사본에서 입력마다 src를 새로 풀어 실행(`--out=/`·사본 루트는 auto mode가 거부해 뺌). build.mjs `--out`: `SRC` → 거부 → exit 1, src 31 → 0. `Src/gallery` → 거부 → src 31 → 11. `src/` → 거부 → 거부. `./src/../src` → 거부 → 거부. src 절대 경로 → 거부 → 거부. 값 없음 → 오류 → ERR_PARSE_ARGS_INVALID_OPTION_VALUE. `dist2` → 빌드 → 빌드. `src2` → 빌드 → 빌드. `..src` → 빌드 → 빌드. 상위 대소문자 변형 → 거부 → 계산상 refused: false. 사본 밖에서 `--out=dist3` → 프로젝트 기준 → 프로젝트 기준. package.mjs `--relase`·`--bad` → 오류 → ERR_PARSE_ARGS_UNKNOWN_OPTION. `--from=nope` → 정하지 않음 → ENOENT. `--from=dist2 --out=r/x.zip` → zip → packed 9 files. 사본 밖에서 `--from=dist3 --out=r3.zip` → 프로젝트 기준 → 프로젝트 기준.
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-001 다시 열림, ISSUE-006(권고), ISSUE-007(권고)

## A 3차

- 대상 커밋: a072310 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 a3e37cb, ISSUE-001·006·007)
  - ISSUE-001 고쳐짐(예): `tempFolder`(scripts/build.mjs:17-35)가 실제 경로 기준 `os.tmpdir()` 안쪽만 받음. src·SRC·Src/gallery·.·..·/·빈 값·임시 폴더 자체·밖으로 가는 링크 모두 지우기 전에 거부.
  - ISSUE-006 고쳐짐(예): HANDOFF.md:18·IMPLEMENTATION.md:20이 249, `npm test` 249 passed.
  - ISSUE-007 고쳐짐(예): STORE.md:21 "개발자 서버 없이 내 브라우저와 크롬 동기화에만 저장합니다."(78자), PRIVACY와 맞음.
  - R3 참(경계 값 ISSUE-008 따로), R6 참, R8 참(단위 249, e2e 85). 그 밖의 R은 범위 밖.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff a3e37cb...a072310 --stat`, `git diff a3e37cb...a072310` → 9개 파일. `git rev-parse --short HEAD` → 2ec6f11. `git diff a072310 HEAD --stat` → 기록 폴더 3개만.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0, e2e 85 passed (3.1m). `npm test 2>&1 | grep -E "Test Files|Tests "` → 17 files, 249 passed.
  - 경계 값: 실제 빌드 경계 실행은 auto mode가 막아, `tempFolder` 원문을 떼어 낸 판정 스크립트(scratchpad/guard.mjs)로 계산(T = os.tmpdir()). `""`·`.`·`..`·`src`·`SRC`·`Src/gallery`·`dist`·`dist2`·`/`·src 절대 경로·scratchpad dummy·`T`·`T/`·`T/review023/..`·`T/review023/link`·`T/review023/link/sub` → 거부 → 거부. `T/review023/x/..` → 받음 → 받음. `T/review023/a/b` → 받음 → 받음. 대문자 T + `/review023/c` → 받음 → 받음. 프로젝트 기준 상대 경로로 T 안 → 받음 → 받음. `T/..review` → 받음 → 거부(ISSUE-008). `TMPDIR=/Users/hyunseop/Developer node guard.mjs "src" "."` → 둘 다 받음(ISSUE-009). `node -p 'require("path").relative("/a/T","/a/T/..x")'` → `..x`.
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-008(차단), ISSUE-009(권고)

## A 4차

- 대상 커밋: 302165b (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 a072310, ISSUE-008·009)
  - ISSUE-008 고쳐짐(예): `within`이 `..` 자체·`..${sep}`·절대 경로만 밖으로 봄. `T/..review`·`T/a/../..x` 받음, `T/..`·`T/../fake2` 거부. 시험 추가·통과, DESIGN과 맞음.
  - ISSUE-009 고쳐짐(예): `touchesProject`가 소문자 실제 경로로 두 방향 확인. TMPDIR이 프로젝트를 품을 때 `src`·`SRC`·`.`·`PROJ/src`·프로젝트 링크 거부, TMPDIR이 프로젝트(안)일 때도 거부, 형제 `proj2`·`proj-other`는 받음. 시험 추가·통과.
  - R3 참, R8 참(exit 0). 그 밖의 R은 이 구간에 바뀐 소스가 없어 범위 밖. 변경 표 설명과 시험 수 251 맞음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff a072310...302165b --stat` → 8개 파일 +82 −14. `git diff a072310...302165b -- . ':!branches'` → HANDOFF·build.mjs·release.test.ts. `git diff --name-status main...302165b` → 22개, 변경 표 파일 모두 있음. `git status --short` → 비어 있음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0(브라우저 85 passed, 3.1m). `npm run typecheck` → 오류 없음. `npm test 2>&1 | grep -E "Test Files|Tests|FAIL"` → 17 files, 251 passed.
  - 경계 값: 임시 사본(`fake/proj`, T=`fake`, 링크 `fake/link-to-proj`)에서 `TMPDIR=<값> node scripts/build.mjs --out=<값>` 뒤 `src/manifest.json` 확인. `T/..review` → 받음 → 받음. `T/a/../..x` → 받음 → 받음. `T/..` → 거부 → 거부. `T/../fake2` → 거부 → 거부. `T` → 거부 → 거부. `src`·`SRC`·`.`·`T/PROJ/src` → 거부 → 거부. `T/proj2`·`T/proj-other` → 받음 → 받음. `T/link-to-proj/src`·`T/link-to-proj` → 거부 → 거부. `../sibling` → 받음 → 받음. TMPDIR=`T/proj`에서 `dist2`·`T/proj` → 거부 → 거부. TMPDIR=`T/proj/src`에서 `T/proj/src/x` → 거부 → 거부. 줄바꿈 붙은 `..` 이름 → 받음 → 받음. 어느 경우도 src 보존.
  - 실행·검증 명령: §17과 package.json scripts 맞음(볼 것 밖).
  - A 확인: `git diff --name-only 302165b HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 302165b

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
