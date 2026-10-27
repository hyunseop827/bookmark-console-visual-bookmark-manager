# 020 썸네일 직접 지정
상태: 병합 가능

## A 1차

- 대상 커밋: 81727da (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `render.ts`가 모든 카드에 `🖼`(`card-thumb-edit`), `thumbnail-editor.ts` 판에 주소 입력란·적용·사진 올리기·자동으로·안내. e2e 통과.
  - R2 거짓: 빈 값·다른 형식·1,001자 문구는 맞지만 1,000자 이하인데 저장되지 않는 주소가 있음(ISSUE-001).
  - R3 참: 같은 키 카드 함께 바뀜, 다른 PC의 `th.*` 변경 바로 반영. 단위·e2e 통과.
  - R4 참: 텍스트·20MB+1·깨진 파일·빈 파일 문구 맞음, 1000×2000 → 360×720, 1×1 그대로 WebP로 저장·표시.
  - R5 참: 후보 순서 사진·지정 주소·유튜브, 실패 시 다음, 120px 규칙은 유튜브만, 1×1 사진도 보임.
  - R6 참: 자동으로가 사진·주소를 모두 지우고 지정이 없으면 비활성(e2e).
  - R7 참: 새 주소 적용 시 사진 지움. 단 같은 주소를 적용하면 사진이 남음(ISSUE-003).
  - R8 참: Esc·판 밖·페이지 초점이 나간 동안 닫지 않기·카드 잠금 구현, e2e 통과.
  - R9 참: manifest에 `unlimitedStorage`만, codec·metadata-store 변경 없음, 주소는 `th.*`.
  - R10 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...81727da` → 17개 파일, 변경 표 파일 모두 있음. `git diff main...81727da` 전체 읽음. `git diff main...81727da -- src tests/unit`, `git diff main...81727da -- docs`로 나눠 다시 읽음.
  - 빌드·시험: `npm run check` → 종료 코드 0, 타입 검사 통과, 단위 15개 파일 211개, 브라우저 81개 통과.
  - 경계 값: `node -e` 계산 → `"https://img.example/"+"가"×980`은 1,000자, `new URL().href` 8,840자, `th.` 항목 8,853바이트. `" a"×490`(공백 포함) 1,980자는 문제없음. 임시 Playwright 시험 `npx playwright test -c <스크래치패드>/e2e/pw.config.ts`, `... -g B1`로 다시 실행. 한글 경로 1,000자 주소 → 저장·표시 → 저장 안 됨, 판 닫히고 `썸네일을 바꾸지 못했습니다: Resource::kQuotaBytesPerItem quota exceeded`(틀림). 한글 1,001자 → `주소가 너무 깁니다(1,000자까지).` → 같음. `   http://   ` → `http:// 또는 https:// 이미지 주소를 넣어 주세요.` → 같음. 앞뒤 공백+ASCII 1,000자 Enter → 저장 → 1,000자로 저장·판 닫힘. 사진과 같은 주소가 있는 상태에서 미리 채워진 같은 주소 적용 → R2·R7이 엇갈림 → 닫히고 사진 그대로. 0바이트 image/png → `이미지를 읽을 수 없습니다.` → 같음. 20MB+1 → `20MB 이하 사진만 올릴 수 있습니다.` → 같음. 정확히 20MB 깨진 데이터 → `이미지를 읽을 수 없습니다.` → 같음. SVG → (정하지 않음) → `이미지를 읽을 수 없습니다.`, 판 열린 채(R4 문구 안이라 문제 아님). 1×1 PNG → 그대로 → 1×1 webp, `card-thumb--image`. 1000×2000 → 360×720 → 같음. 동기화 저장소 약 100KB 찬 상태에서 적용 → 상태 줄 `썸네일을 바꾸지 못했습니다: 썸네일 주소를 저장할 공간이 없습니다.`, 저장 없음 → 같음.
  - 실행·검증 명령: `.workflow/PROJECT_CONTEXT.md` §17이 `package.json` 스크립트와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고), ISSUE-003(권고)

## A 2차

- 대상 커밋: 4761d45 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 81727da, ISSUE-001·002·003)
  - ISSUE-001 고쳐짐(예): `thumbnail-store.ts:55`가 `href` 길이로 1,000자를 셈, `set`이 항목당 8,192바이트 초과를 막음(`:98`). 한글 108자(href 992) 저장, 109자(href 1001) 거절, 한글 980자도 우리 문구로 거절(단위).
  - ISSUE-002 고쳐짐(예): 새 키를 더할 때 `get(null)` 항목 수 + 1이 512−16을 넘으면 `ThumbnailQuotaError`(`:99-102`), 있는 키 바꾸기는 받음. 단위 시험, DESIGN.md 저장 절.
  - ISSUE-003 고쳐짐(예): `thumbnail-editor.ts:141`, gallery.ts setUrl, e2e 통과, DESIGN.md R2·R7 반영.
  - R2 거짓(경계 1건): 퍼센트 인코딩 주소를 정규화 길이로 셈(B3·B4), ASCII 1,000자 받고 1,001자 거절(B1·B2), 앞뒤 공백 빼고 셈(B5). 단 정규화하면 1,000자 이하가 되는 1,001자 이상 입력을 거절(B6·B7, ISSUE-004).
  - R7 참: `thumbnail-editor.ts:141` 사진이 있으면 같은 주소도 진행, `gallery.ts:762-766` setUrl이 `photos.delete`, `ThumbnailStore.set`은 같은 값이면 쓰지 않음(`thumbnail-store.ts:93`). e2e 통과.
  - R9 참: 항목 수 검사는 `th.*`만, 태그 문서 형식 그대로.
  - R10 참: 단위 15파일 214개, 브라우저 81개, 빌드 성공.
  - R1·R3·R4·R5·R6·R8: 이번 diff가 건드리지 않음(gallery.ts는 옵션 이름만), 전체 e2e 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --stat 81727da...4761d45 && git diff 81727da...4761d45 -- src tests` → 9개 파일(기록 문서 DESIGN.md·IMPLEMENTATION.md, docs DECISIONS.md·HANDOFF.md, src gallery.ts·thumbnail-editor.ts·thumbnail-store.ts, 시험 e2e·unit). `git diff 81727da...4761d45 -- docs branches | grep '^[+-]' | grep -v '^+++\|^---'; git diff --name-status main...4761d45` → 문서 변경이 코드와 맞음(사전 검사만 빠짐), 변경 표 파일 모두 name-status에 있음.
  - 빌드·시험: `npm run check` → 타입 검사 통과, 단위 214개, 브라우저 81개 통과(3.1m). `npm run check 2>&1 | grep -E "Test Files|Tests |error" | head; npm run build 2>&1 | tail -3` → Test Files 15 passed, Tests 214 passed, `built dist/`.
  - 경계 값: scratchpad b.test.ts. `npx vitest run --root / …/b.test.ts` → 120초 넘어 멈춤(TaskStop). `npx esbuild …/b.test.ts --bundle --platform=node --format=esm --outfile=…/b.mjs --external:vitest` 뒤 `node b.mjs` → vitest import를 찾지 못해 실패. `sed`로 vitest import를 지우고 `node …/b.mjs` → B1~B8 결과. B9(1,000자 저장)는 가짜 area에 onChanged가 없어 TypeError, 코드로 판단(href는 ASCII 1,000자 이하라 항목당 한도에 닿지 않음). B1 ASCII 1,000자 → 저장 → 저장(1,000자). B2 ASCII 1,001자 → 너무 깁니다 → 너무 깁니다. B3 한글 108자(href 992) → 저장 → 저장(992자). B4 한글 109자(href 1001) → 너무 깁니다 → 너무 깁니다. B5 1,000자+앞뒤 공백 3칸씩 → 저장 → 저장(1,000자). B6 `https://img.example:443/…` 1,001자(href 997) → 저장 → 너무 깁니다(틀림). B7 `https://img.example/`+`./`×540(1,100자) → 저장 → 너무 깁니다(틀림). B8 이모지 50개(href 620) → 저장 → 저장(620자).
  - 실행·검증 명령: 없음
- 발행한 ISSUE: ISSUE-004(차단)

## A 3차

- 대상 커밋: 8e6713f (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 4761d45, ISSUE-004)
  - ISSUE-004 고쳐짐(예): `:443` 포함 1,001자 → href 997자 저장(B3), `./` 반복 1,105자 → href 25자 저장(B5), `x/../` 반복 1,505자도 받음(B9). 틀린 주석 지워짐. DESIGN.md R2·IMPLEMENTATION.md 변경 표가 코드와 맞고 HANDOFF.md 단위 시험 수 215도 실행 결과와 같음.
  - R2 참: 길이 거절은 정규화한 `href`가 1,000자를 넘는지 하나뿐(`thumbnail-store.ts:62` 근처). 정규화 전 사전 검사는 20,000자(`:49`), DESIGN.md R2에 적힘. 공백을 뺀 뒤 검사. 경계 값 모두 기대대로.
  - R10 참: `npm run build`·`npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 4761d45...8e6713f --stat` 및 `git diff 4761d45...8e6713f` → 5개 파일(DESIGN.md, IMPLEMENTATION.md, docs/HANDOFF.md, src/storage/thumbnail-store.ts, tests/unit/thumbnail-store.test.ts), +19 −6. `sed -n 30,75p src/storage/thumbnail-store.ts`로 `normalizeThumbnailUrl` 확인.
  - 빌드·시험: `npm run build 2>&1 | tail -5 && npm run check 2>&1 | tail -25` → `built dist/`, 브라우저 `81 passed (3.0m)`. `npm run check 2>&1 | grep -E "Test Files|Tests |error|tsc" | head` → `tsc --noEmit` 오류 없음, `Test Files 15 passed (15)`, `Tests 215 passed (215)`.
  - 경계 값: `npx esbuild <스크래치>/b.mjs --bundle --platform=node --format=esm --outfile=<스크래치>/b.out.mjs --log-level=warning && node <스크래치>/b.out.mjs`, 같은 방식으로 c.mjs. B1 정규 1,000자 → 저장 → ok 1,000자. B2 1,001자 → 너무 김 → 같음. B3 `:443` 1,001자(href 997) → 저장 → ok 997자. B4 `:443` 1,005자(href 1,001) → 너무 김 → 같음. B5 `./`×540 1,105자 → 저장 → ok 25자. B6 19,999자 → 저장 → ok 25자. B7 20,000자 → 저장 → ok 26자. B8 20,005자(공백 빼면 20,000자 이하) → 저장 → ok 25자. B9 `x/../`×296 1,505자 → 저장 → ok 25자. B10 대문자 1,001자 → 너무 김 → 같음. B11 한글 110자(href 1,010) → 너무 김 → 같음. B12 이모지 UTF-16 20,000단위 → 너무 김 → 같음. B13 1,000,020자 → 너무 김 → 같음. B14 `javascript:`+5,000자 → 형식 문구 → 같음. B15 공백만 → 빈 값 문구 → 같음. C1 정확히 20,000자 → ok 26자 → 같음. C2 20,001자 → 너무 김 → 같음. C3 20,000자+공백 10자 → 저장 → ok 26자.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md | head -40` → §17 확인(이번 볼 것이 아니라 맞춰 보지 않음).
- A 확인: `git diff --name-only 8e6713f HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음).
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 8e6713f

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
