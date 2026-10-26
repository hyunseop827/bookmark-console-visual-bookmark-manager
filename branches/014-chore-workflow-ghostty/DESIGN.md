# 014 설계

## 요청

> 응 해봐 아이콘

(작업을 만들기 전에 커밋 안 된 `AGENTS.md`·`README-workflow.md`·`workflow` 변경을 어떻게 할지 물었고, 받은 답)

> 지금 각각 템플릿 명은 기존으로 하고, 스크립트는 고스트 지원이 맞습니다. 이부분만 수정하고 프로젝트 명 빠른 mvp 이거 맞추고 해서 다시 커밋 후 015부터 아이콘으로 합니다 그러면

## 목표

웹에서 다시 받은 작업 폴더 파일이 다른 프로젝트(`test1`, 빠른 MVP 템플릿)의 이름과 작업 방식으로 덮어써졌다. 프로젝트 이름과 작업 방식은 기존(chrome-extension-project, 설계·구현·자체 리뷰)으로 두고, 실행기의 Ghostty 지원만 받아들여 커밋한다. 폴더 아이콘은 다음 작업 015에서 한다.

## 완료 조건

- R1: `AGENTS.md`가 기본 브랜치의 `AGENTS.md`와 같다(`git diff main -- AGENTS.md`가 비어 있음).
- R2: `README-workflow.md`의 프로젝트 이름은 `chrome-extension-project`, A 역할 이름과 작업 방식은 `설계·구현·자체 리뷰`이고, `test1`·`빠른 MVP`·`계획·통합`이 없다.
- R3: `README-workflow.md`에 Ghostty 안내(시작하기 1·4, 문제 해결의 Ghostty·담당 창 종료 항목)가 들어 있다.
- R4: `workflow`가 셸 문법 검사를 통과하고, `--dry-run`이 `TERM_PROGRAM=ghostty`일 때 `terminal=Ghostty`, 그 밖에는 `terminal=Terminal`을 보이며, 폴더 경로에 ASCII 밖 글자가 있으면 Ghostty에서도 Terminal로 연다.
- R5: 확장 소스·시험은 바뀌지 않고 `npm run check`가 통과한다.

## 설계와 이유

- `AGENTS.md`는 덮어쓴 내용 전체가 다른 템플릿이라 기본 브랜치 내용 그대로 되돌린다. 역할 문서 `.workflow/agents/A.md`가 기존 방식과 맞기 때문이다.
- `README-workflow.md`는 이름이 들어간 네 곳(`README-workflow.md:1`, `:3`, `:9`, `:11`)만 기존으로 고치고 Ghostty 안내는 받아들인다.
- `workflow`는 받은 그대로 둔다. 템플릿 이름이 들어간 곳이 없고(검색해 확인), Ghostty 지원은 사용자가 맞다고 했다. 받은 동작 중 요청에 없던 것도 그대로 받아들인다:
  - 창 앱 판정(`workflow:137`)은 폴더 경로에 출력 가능한 ASCII(공백~`~`) 밖의 바이트가 하나라도 있으면 Ghostty에서도 Terminal로 연다. 한글 등 ASCII 밖 글자뿐 아니라 탭 같은 ASCII 제어 문자가 든 경로도 Terminal이다. Ghostty가 경로를 셸에 입력해 실행하므로 그대로 입력되지 않을 수 있는 글자는 모두 안전한 Terminal로 보내는 쪽이 맞다.
  - CLI가 끝날 때(`workflow:122-124`): 정상 종료(0)면 창 스크립트도 끝나 앱 설정대로 창이 닫히고, 오류로 끝나면 종료 코드와 다시 시작할 파일을 알리는 안내를 보인 뒤 프로젝트 폴더의 셸을 남긴다. 전에는 늘 셸이 남았다.
- 셸 스크립트라 트랙이 애매하여 정식으로 한다(공통 지침 3절).

## 영향 범위

- 작업 폴더 실행기(`./workflow`)와 그 안내 문서. 확장 소스·빌드·시험에는 영향 없음.

## R별 검증 방법

- R1: `git diff main -- AGENTS.md` → 출력 없음.
- R2: `grep -n -e test1 -e '빠른 MVP' -e '계획·통합' README-workflow.md` → 없음, `README-workflow.md:1`·`:9`·`:11` 확인.
- R3: `grep -c Ghostty README-workflow.md` → 1 이상, 해당 절을 읽어 확인.
- R4: `sh -n workflow`, `env TERM_PROGRAM=ghostty sh workflow --dry-run`, `env TERM_PROGRAM=Apple_Terminal sh workflow --dry-run`의 `terminal=` 줄. ASCII 밖 경로는 `workflow:137` 조건을 읽어 확인(dry-run은 이 조건 뒤에 `terminal=`를 보임).
- R5: `git diff --name-only main...HEAD`에 `src/`·`tests/` 없음, `npm run check` 통과.
