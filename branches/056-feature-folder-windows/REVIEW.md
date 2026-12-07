# 056 여러 폴더 창
상태: A 작업

## 서브 에이전트 1차

대상 커밋: e9aa11f (리뷰: 서브 에이전트)

R별 판정:
- R1 참: folder-windows.spec 1번(창 2개, `folder-window-2`, +32px·같은 크기, 같은 폴더 다시 열면 앞으로), 단위 `cascadeRect`. E4: 앞 창 `크게`면 둘째 창 158,212 800×600(defaultRect+32), 12개 열면 방 끝에서 40,40으로, z-index 10~21.
- R2 참: spec 2번. E6: 갤러리 A를 `#folder-window-2` 목록에 끌면 부모 공부, 목록 [S1, A].
- R3 참: spec 1번. E5: 창 안 타일 focus() → 그 창 z11·활성.
- R4 참(문장 그대로): spec 3번. E5: 갤러리 타일 포커스 → `data-front=gallery`, 독·`T`로 연 설정 패널 누르기는 그대로. 요청 5의 "배경을 누르면"은 일부 충족 안 됨(ISSUE-005).
- R5 참(문장 그대로): spec 3번. ISSUE-002·003 때문에 활성 창이 없어 Esc가 아무것도 닫지 않는 경우가 흔함.
- R6 거짓(경계): 다른 창에 이미 열린 폴더를 수식 키·가운데 버튼으로 열면 새 창이 안 생김(ISSUE-001). 그 밖은 spec 4번으로 참.
- R7 참: spec 3번. E6: 닫은 처음 창을 다시 쓰고 다음 사본 id는 `-3`. E2a·E2b: Esc로 닫으면 포커스가 갤러리 폴더 타일(id 10).
- R8 참: spec 5번, shortcuts.spec 설명 글.
- R9 참: `npm run build` 종료 0, `npm run check` 종료 0.

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -3 && git status --short && ls` → DESIGN·IMPLEMENTATION·REVIEW, HEAD e9aa11f, 깨끗함. DESIGN·IMPLEMENTATION·PROJECT_CONTEXT 읽음. 코드 읽기(folder-windows·folder-window·dock·gallery·css·index.html·i18n·drag·시험·fixtures)
- diff: `git diff --name-status main...e9aa11f && git diff --stat main...e9aa11f && cat package.json && ls docs; ls *.md; ls docs/*.md` → 17개 파일 +708/−121, 변경 표 15개 파일 모두 있음, 규칙 문서 없음, HANDOFF 시험 수 맞음, §17 명령 맞음. 파일별 `git diff main...e9aa11f -- …`, 전체 `git diff main...e9aa11f > …/rv056.diff`(1293줄). 창 요소 id에 걸린 CSS 없음, 알림 z-index 20→60, `applyI18n`이 템플릿 복제보다 먼저
- 빌드·시험: `npm run build > …/build.log 2>&1` → `built dist/`, exit 0. `npm run check > …/check.log 2>&1` → exit 0(tsc, vitest 29·331, Playwright 183 passed (6.1m), folder-windows.spec 5개 통과)
- 경계 값: `node $S/cascade.mjs`(esbuild 번들) → 정수 아닌 값 반올림, 오른쪽 끝 딱 맞음 492, 1px 넘침 40,40, 크기 0 → 최소 크기, 음수 → 8,8, 1e9 → 40,40, 작은 방 맞춤, 방 0×0은 기존 `clampRect`와 같음. `npx playwright test --config …/pw.config.mjs`(edge.spec E1~E7) → E1 ISSUE-001, E2a~d ISSUE-003, E3 ISSUE-004, E4 일치, E5 ISSUE-005(나머지 R4대로), E6 영어 사본 창 글자·갤러리→사본 끌기·처음 창 다시 쓰기 일치(더블클릭으로 열어 비활성, ISSUE-002), E7 ISSUE-002
- 실행·검증 명령: §17과 package.json scripts·scripts/*.mjs 대조 → 맞음

발행한 ISSUE: ISSUE-001~005(모두 차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
