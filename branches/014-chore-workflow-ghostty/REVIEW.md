# 014 실행기 Ghostty 지원과 작업 방식 이름 되돌리기
상태: 병합 가능

## A 1차

대상 커밋: f63b18d (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `git diff main -- AGENTS.md` 출력 없음, `AGENTS.md:9` 역할은 설계·구현·자체 리뷰.
- R2 참: `test1`·`빠른 MVP`·`계획·통합` 검색 결과 없음. `README-workflow.md:1`·`:3`은 chrome-extension-project, `:9`·`:11`은 설계·구현·자체 리뷰.
- R3 참: 시작하기 1(`README-workflow.md:15`)·4(`:26`), 문제 해결 접근 권한(`:53`)·담당 창 종료(`:54`)·종료 코드(`:55`)·Ghostty 실행 허용(`:56`).
- R4 참: `sh -n` 통과, `--dry-run`이 ghostty면 Ghostty, Apple_Terminal이면 Terminal. 한글 경로 사본에서 ghostty도 Terminal.
- R5 참: 변경 파일은 `README-workflow.md`, `workflow`, 기록 문서 3개뿐(`src/`·`tests/` 없음). `npm run check` 통과(단위 159, 브라우저 56).

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md·IMPLEMENTATION.md, `sed -n 125,215p .../workflow` → 읽음. `grep -n -e test1 -e '빠른 MVP' -e '계획·통합' -e '설계·구현' AGENTS.md README-workflow.md workflow .workflow/agents/A.md`(절대 경로) → `설계·구현·자체 리뷰`만 나옴. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project log --oneline -5 -- AGENTS.md` → fde54d8 [chore] 첫 커밋. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project log --format='%h %an %s%n%b' main..f63b18d` → f63b18d hyunseop [chore] 실행기 Ghostty 지원, 작업 방식 이름은 기존 유지(AI 서명 없음). `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project status --short` → 출력 없음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project rev-parse HEAD` → f63b18d73d10bfc901afa92cc6b57a5009ce4e3a. `ls docs branches`와 changelog·contributing 검색 → 변경 내역·형식 규칙 문서 없음
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...f63b18d` → M README-workflow.md, A branches/014-chore-workflow-ghostty/{DESIGN,IMPLEMENTATION,REVIEW}.md, M workflow. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...f63b18d` → 읽음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main -- AGENTS.md` → 출력 없음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → built dist/. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → 타입 검사 통과, Vitest 10개 파일·159개 통과, Playwright 56개 통과. `sh -n /Users/hyunseop/Developer/Projects/chrome-extension-project/workflow` → 오류 없음. `env TERM_PROGRAM=ghostty sh .../workflow --dry-run` → terminal=Ghostty. `env TERM_PROGRAM=Apple_Terminal sh .../workflow --dry-run` → terminal=Terminal
- 경계 값: scratchpad 사본에서 `--dry-run`. 한글 경로·ghostty → Terminal → Terminal. 한글 경로·Apple_Terminal → Terminal → Terminal. `ascii dir`·ghostty → Ghostty → Ghostty. `ascii dir`·Apple_Terminal → Terminal → Terminal. `é` 경로·ghostty → Terminal → Terminal. TERM_PROGRAM 없음·빈 값·tmux·iTerm.app → Terminal → Terminal. `Ghostty`(대문자) → Terminal → Terminal. 탭 든 경로·ghostty → 정하지 않음 → Terminal(ISSUE-001). `.command` 끝부분 재현: `sh -c "exit 3"` → 종료 코드 3 안내 뒤 셸, `true` → 바로 끝남
- 실행·검증 명령: `grep -n -A15 '실행·검증 명령' .workflow/PROJECT_CONTEXT.md`, `cat package.json` → 절의 명령이 package.json 스크립트와 모두 맞음
- 작업 밖 원인: 실제 창 열기(옵션 없는 `./workflow`)와 Ghostty 1.3.1의 ASCII 밖 경로 문제(`workflow:133-135`)는 실제 앱 실행이 필요해 확인하지 않음
- A 확인: `git diff --name-only f63b18d HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## 최종 확인

대상 커밋: f63b18d

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
