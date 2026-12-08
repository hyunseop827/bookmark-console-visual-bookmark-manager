# 063 독에서 편집과 글자 색 썸네일
상태: 병합 가능

## A 1차

대상 커밋: f34cbec (리뷰: 서브 에이전트)

### R별 판정

- R1 참: `dock.ts:465`의 `startEdit`가 `#dock-actions`를 숨기고 `#dock-editor`를 보인다. 그림·이름·주소는 그대로, 타일은 `card--editing-apart`로 내용이 보인다. `dock-editors.spec.ts:62`·`:206`·`:236`이 통과했다. 1001px(독 안)과 1000px(뜬 판)의 경계도 맞다.
- R2 참: 칩·제안·상한은 기존 그대로, 말풍선은 칸 아래, `showTagsNow`가 바로 보인다. 완료·Escape·빈 칸 Enter·포커스가 나갈 때 끝나고 포커스가 돌아간다(:62).
- R3 참: 세 칸, 먼저 보이는 칸, 미리보기 켜기, 자동으로, 9색, 12자, 미리 보기, 캡처 안내(:236).
- R4 참: 한 줄, 폭과 독 높이에 맞춤(:530). 아주 넓은 글자 12자도 모든 보기에서 그림 안. 다크 테마의 색 위 글자는 34%·22%.
- R5 참: 색만이면 첫 글자 판이 그 hue(:530, hue 322, `data-color="pink"`).
- R6 참: 글자·색이면 사진만 얹고 미리보기를 묻지 않음, 정하면 사진을 지움, 이전 버전은 객체를 무시(단위 시험, :610). 이상한 저장값 9가지에서 쓰기 0회.
- R7 참: 좁은 창의 태그는 타일 안, 썸네일은 뜬 판(:749, :827). 320×260에서도 8px 안쪽.
- R8 참: 다른 타일·창·빈 독, 창 좁히기에서 끝나고, 다시 그려도 이어진다(:396).
- R9 참: 새 글 모두 한국어·영어(:890, i18n 단위 시험).
- R10 참: DECISIONS 063 절, HANDOFF(시험 수 359/234가 실제와 같음), PRIVACY 한국어·영어.
- R11 참: `npm run check` EXIT 0.

### 실행한 확인

`<S>`는 세션 scratchpad 폴더다. 명령은 모두 저장소 폴더에서 실행했다.

- 다시 읽기: DESIGN·IMPLEMENTATION, `README-workflow.md`(규칙 문서 확인)를 읽었다. `ls branches/063-feature-dock-editors/ && git log --oneline -3 && git status --short && ls` → HEAD f34cbec, 작업 트리 깨끗. IMPLEMENTATION의 `경로:줄`을 `grep -n`으로 맞춰 보니 모두 맞았다.
- diff: `git diff --stat main...f34cbec && git diff --name-status main...f34cbec` → 20개 파일, +2694/−173. 변경 표의 파일이 모두 있다. `git diff main...f34cbec > <S>/full.diff; wc -l <S>/full.diff; grep -n "^diff --git" <S>/full.diff` → 경로 없이 3795줄을 읽었다.
- 빌드·시험: `npm run check > <S>/check.log 2>&1; echo "EXIT $?" >> <S>/check.log` → tsc 통과, vitest 31개 파일 359개, playwright 234개(7.0분), EXIT 0.
- 경계 값:
  - vitest(`<S>/edge`): `normalizeThumbnailText`의 빈 값, 제어 문자, 전각 빈칸, 13자, 12자, 국기·가족 이모지·풀어 쓴 한글, 결합 부호, `"0"`, `"-1.5"`. `normalizeLook`, 저장값 읽기 9가지, `setLook`. 기대와 다른 것은 셋이었다: `"a \u0001 b"` → `"a  b"`(ISSUE-001), 결합 부호가 많은 12자의 상한 오류(ISSUE-002), `"​"`가 저장됨(ISSUE-003).
  - playwright(`<S>/pw`, dist 사용): 1001px·1000px, 13자 입력, 빈칸만 적용, `"0"`, 탭, 제어 문자, 결합 부호 12자(상태 줄에 실패 글, 이전 값 유지), 320×260 뜬 판, `﷽`×12, 다크 기본 색. 모두 기대와 같았다.
  - 코드 읽기: 저장 중에 독이 바뀌면 실패 알림이 사라질 수 있다(ISSUE-005, 실행하지 않음). `docs/STORE.md`에 글자·색 동기화가 없다(ISSUE-004).
- 실행·검증 명령: `.workflow/PROJECT_CONTEXT.md` §17의 명령이 `package.json` 스크립트, `scripts/`, 결과물 경로와 맞다.

### 발행한 ISSUE

- ISSUE-001 (권고) 제어 문자 양쪽의 빈칸이 둘로 남음. 고쳐 수정됨.
- ISSUE-002 (권고) 12자 안의 글이 항목 상한을 넘을 수 있음. 반박해 철회.
- ISSUE-003 (권고) 보이지 않는 글자만으로 된 글이 저장됨. 반박해 철회.
- ISSUE-004 (권고) 스토어 문안이 글자·색 동기화를 적지 않음. 고쳐 수정됨.
- ISSUE-005 (권고) 저장 중에 독이 바뀌면 실패 알림이 사라짐. 반박해 철회.

## A 2차

대상 커밋: 15626f1 (리뷰: 서브 에이전트)

### R별 판정

- R4 참: 글 정리가 빈칸이 아닌 제어 문자를 먼저 지운 뒤 빈칸을 묶는다(`src/storage/thumbnail-store.ts:92`). 미리 보기, 저장값 읽기, 적용 뒤 저장값과 타일 모두 빈칸 하나다.
- R6 참: 다른 곳에서 쓴 `{t:"a \u0001 b"}`는 "a b"로 보이고, 저장값은 그대로이며 다시 쓰지 않는다.
- R10 참: `docs/STORE.md:29`·`:49`에 글자·색과 그 동기화가 있다.
- R11 참: `npm run check` EXIT 0.
- R1~R3, R5, R7~R9: 이번 차이가 건드리지 않았고, 관련 e2e가 전체 시험에서 통과했다.

### 실행한 확인

`<S>`는 세션 scratchpad 폴더다.

- 다시 읽기: DESIGN, IMPLEMENTATION, ISSUES·FIXES의 ISSUE-001·004를 읽었다. `git log --oneline -6 && git status --short` → HEAD 07973ef, 작업 트리 깨끗. `git diff --name-only 15626f1 07973ef` → 기록 폴더 문서만. `git show 15626f1:src/storage/thumbnail-store.ts | grep -n …` → IMPLEMENTATION의 줄 번호가 맞다.
- diff: `git diff f34cbec...15626f1 --stat`와 본문 → 3개 파일, +6/−3. `git diff --name-status main...15626f1` → 21개 파일, 변경 표와 맞다.
- 빌드·시험: `npm run build` → built dist/. `npm run check` → tsc 통과, vitest 31개 파일 359개, playwright 234개(7.4분), EXIT 0.
- 경계 값: esbuild로 묶은 저장소 모듈을 node로 실행했다. `normalizeThumbnailText`의 제어 문자 17가지(\u0001~\u009f, \r\n, \v\f, 전각 빈칸, 빈 값, 13자, 이모지), `normalizeLook` 2가지, 가짜 저장소의 읽기 3가지와 `setLook` 2가지가 모두 기대와 같다. playwright(`<S>/rv063r2`) 1440px: 저장값 읽기, 독 미리 보기, 적용 뒤 저장값과 타일이 모두 "a b"·"x y"다.
- 실행·검증 명령: 볼 것에 없어 하지 않음.
- A 확인: `git diff --name-only 15626f1 HEAD -- . ':!branches/'` → 빈 출력.

### 발행한 ISSUE

없음. ISSUE-001과 ISSUE-004는 고쳐져 확인됨.

## 최종 확인

대상 커밋: 15626f1

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
