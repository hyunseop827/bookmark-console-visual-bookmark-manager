# chrome-extension-project — 작업 폴더 안내 (macOS)

이 폴더는 웹에서 설정해 받은 macOS용 작업 폴더입니다. 압축을 풀면 생긴 이 폴더(`chrome-extension-project`)가 곧 프로젝트 폴더입니다. 명령 하나(`./workflow`)로 담당마다 새 Terminal 창(Ghostty에서 실행하면 Ghostty 창이나 탭)이 열리고, 각 창에서 설정한 CLI가 자기 문서를 읽고 시작합니다. 미리 필요한 것은 설정한 CLI(Claude Code)의 설치와 로그인뿐입니다.

## 담당

| ID | 역할 이름 | CLI | 모델 |
| --- | --- | --- | --- |
| A | 설계·구현·자체 리뷰 | Claude Code | CLI 기본값 |

작업 방식: 템플릿 — 설계·구현·자체 리뷰

## 시작하기

1. Terminal 앱이나 Ghostty를 열고 이 폴더로 이동합니다. `cd `(끝에 공백 하나)를 입력하고 Finder에서 이 폴더를 그 창으로 끌어다 놓은 뒤 Return을 누르면 됩니다. 담당 창은 `./workflow`를 실행한 앱에서 열립니다(Ghostty면 Ghostty, 그 밖의 앱은 Terminal). 다만 Ghostty 안의 tmux에서 실행했거나 폴더 경로에 한글 등 ASCII 밖 글자가 있으면 Terminal에서 열립니다(Ghostty가 그런 경로의 파일을 실행하지 못합니다).
2. 다음 명령을 실행합니다.

   ```sh
   ./workflow
   ```
3. 창을 열기 전에 차례로 확인합니다.
   1. **OS:** 이 ZIP이 macOS용인지 확인합니다. 다른 OS에서 실행하면 맞는 ZIP을 받으라고 안내하고 멈춥니다.
   2. **CLI:** 설정한 CLI(Claude Code)가 설치되어 있는지 확인합니다. 없으면 무엇이 없는지 알려 주고 창을 열지 않습니다.
   3. **Git:** Git이 있고 이 폴더가 아직 Git 저장소가 아니면 `Git 저장소로 만들까요? (git init) [Y/n]`를 묻습니다. 거절하면 다음부터 묻지 않습니다. Git이 없으면 한 줄 안내만 하고 계속합니다.
   4. **프로젝트 설명:** `.workflow/PROJECT_CONTEXT.md`가 비어 있어도 따로 묻지 않습니다. 창에서 시작한 A 담당이 먼저 프로젝트에 대해 질문하고 설명을 정리합니다.
4. 담당 수만큼 새 Terminal 창(Ghostty에서 실행하면 Ghostty 창이나 탭)이 한 번에 열리고, 각 창에서 설정한 CLI가 웹에서 고른 모델로 시작합니다. Ghostty에서 열 때는 Ghostty가 창마다 실행해도 되는지(`Allow Ghostty to execute "…"?`) 물으니 Allow를 누르세요. 각 담당은 자기 문서를 읽고 이해한 역할을 짧게 요약한 뒤 요청을 기다립니다. 처음 여는 폴더라면 CLI가 먼저 폴더를 신뢰할지, 로그인할지, 명령을 실행해도 되는지 물을 수 있습니다. 그 창(정리 단계에서는 지금 터미널)에서 답하면 담당이 문서를 읽기 시작합니다. Claude Code의 폴더 신뢰 화면은 기본 선택이 `No, exit`이라 Enter만 누르면 종료됩니다. 화살표로 `Yes, I trust this folder`를 고른 뒤 Enter를 누르세요.

`./workflow`를 다시 실행하면 창이 새로 열립니다.

## Git

Git 저장소로 만들지 않아도 담당들은 일할 수 있습니다. 나중에 Git을 쓰려면 이 폴더에서 `git init`을 실행하세요. Git이 없으면 `xcode-select --install`로 Command Line Tools를 설치하면 Git도 함께 설치됩니다. `.workflow/runtime/`은 실행할 때 만들어지는 파일이라 `.workflow/.gitignore`로 Git에서 뺍니다.

## 담당과 일하기

각 담당에게는 그 담당의 창에서 직접 요청하세요. 담당은 `AGENTS.md`(작업 방식), `.workflow/PROJECT_CONTEXT.md`(프로젝트 설명), 자기 역할 문서(`.workflow/agents/<ID>.md`)를 따릅니다.

- **문서를 고쳤을 때:** 프로젝트 설명이나 역할 문서를 고치면, 담당이 다음 작업을 받을 때 수정 시각을 보고 알아서 다시 읽습니다. `AGENTS.md`를 고쳤다면 `./workflow`를 다시 실행해 창을 새로 여세요(CLI는 이 문서를 시작할 때 읽습니다).
- **새 대화를 시작하거나 CLI를 다시 켰을 때:** `./workflow`가 연 창에서는 `/clear`·`/new`로 새 대화를 시작해도 담당이 자기 ID를 기억하고 문서를 다시 읽습니다. 이 폴더에서 CLI를 직접 켜도 담당은 A로 일합니다.

## 모델 바꾸기

시작할 때 쓰는 모델은 웹에서 고른 값입니다(비워 두면 CLI 기본값). 쓰는 중에 바꾸려면 그 창의 CLI 안에서 `/model`을 입력하세요.

## 설정 바꾸기

담당 수·CLI·모델·역할 같은 설정을 바꾸려면 웹에서 다시 설정해 ZIP을 새로 받으세요.

## 문제 해결

- **CLI를 찾지 못한다고 할 때:** 각 CLI의 공식 안내에 따라 설치하고 로그인한 뒤 새 터미널 창에서 다시 `./workflow`를 실행하세요. `claude --version` 또는 `codex --version`으로 설치를 확인할 수 있습니다. 이 명령은 되는데 찾지 못한다고 하면 셸 별칭(alias)으로만 등록된 경우입니다. 실행기는 별칭을 보지 않고 PATH에서만 찾으므로(Claude Code는 `~/.local/bin/claude`, `~/.claude/local/claude`도 봅니다) 실행 파일이 있는 폴더를 PATH에 넣으세요.
- **`permission denied`가 나올 때:** 압축을 푼 도구가 실행 권한을 남기지 않은 경우입니다. `sh workflow`로 실행하거나, `chmod +x workflow`를 한 번 실행한 뒤 `./workflow`를 실행하세요.
- **Terminal·Ghostty가 폴더 접근 권한을 물을 때:** 문서·데스크탑·다운로드 폴더 아래에서 실행하면 macOS가 그 앱(Terminal 또는 Ghostty)이 그 폴더의 파일에 접근해도 되는지 묻는 창을 띄울 수 있습니다. 허용을 누르세요. 거부했다면 시스템 설정 → 개인정보 보호 및 보안 → 파일 및 폴더에서 그 앱을 허용한 뒤 다시 실행하세요.
- **담당 창이 닫히거나 끝났을 때:** 담당 창은 CLI가 정상 종료하면 함께 끝납니다. Terminal은 설정에 따라 창이 닫히거나 `[프로세스 완료됨]`으로 남습니다(닫히게 하려면 Terminal 설정 → 프로필에서 `기본`으로 표시된 프로필을 고르고, 셸 탭의 `셸 종료 시:`에서 `셸이 완전히 종료된 경우에 닫기`를 고르세요. 영어 화면은 Profiles → Shell → When the shell exits → Close if the shell exited cleanly). Ghostty는 키를 한 번 더 누르면 닫힙니다. CLI를 끝내는 명령(Claude Code는 `/exit`, Codex는 `/quit`) 말고도 입력이 비어 있을 때 Ctrl+C를 누르면(Claude Code는 두 번, Codex는 한 번) 정상 종료하고, Codex 폴더 신뢰 화면에서 `Quit`을 골라도 같습니다. 끝난 담당만 다시 열려면 새 터미널 창에서 이 폴더로 이동해 그 담당의 `.workflow/runtime/start/<ID>.command`를 실행하세요(새 대화로 시작합니다). 열린 담당 창을 모두 닫고 `./workflow`를 다시 실행해도 됩니다(다시 실행하면 모든 담당 창이 새로 열립니다).
- **담당 창에 `CLI가 끝났습니다(종료 코드 N)`가 뜰 때:** 이 안내는 CLI가 오류로 끝났을 때 뜹니다(예: Claude Code 폴더 신뢰 화면에서 Enter만 눌러 `No, exit`). 창은 이 폴더의 셸로 남습니다. 그 셸에서 안내대로 그 담당의 `.workflow/runtime/start/<ID>.command`를 실행하면 그 담당이 처음처럼 다시 시작합니다(`claude`나 `codex`만 입력하면 담당 ID·웹에서 고른 모델·첫 지시 없이 시작합니다). 창을 끝내려면 `exit`를 입력하세요. 다시 시작한 CLI는 정상 종료해도 창을 끝내지 않고 이 셸로 돌아오며, 또 오류로 끝나면 셸이 하나 더 생겨 `exit`를 한 번 더 입력해야 창이 끝납니다.
- **Ghostty가 실행해도 되는지 물을 때:** Ghostty에서 실행하면 Ghostty가 담당 창을 열 때마다 `Allow Ghostty to execute "…"?`를 묻습니다. Allow를 누르세요. Cancel을 누르면 그 담당의 창은 열리지 않습니다. 그때는 새 터미널 창에서 이 폴더로 이동해 그 담당의 `.workflow/runtime/start/<ID>.command`를 실행하세요. 열린 담당 창을 모두 닫고 `./workflow`를 다시 실행해도 됩니다(다시 실행하면 모든 담당 창이 새로 열립니다).
- **다른 OS용 ZIP이라고 할 때:** 웹에서 개발 OS를 다시 골라 ZIP을 새로 받으세요.

## 폴더 안의 파일

- `AGENTS.md` — 모든 담당이 따르는 작업 방식(담당 표, 공통 지침, 규칙). Claude Code와 Codex가 시작할 때 자동으로 읽습니다
- `CLAUDE.md` — Claude Code가 `AGENTS.md`를 읽게 하는 한 줄(`@AGENTS.md`)
- `.workflow/PROJECT_CONTEXT.md` — 프로젝트 설명(모든 담당이 읽음)
- `.workflow/agents/<ID>.md` — 담당별 역할 문서
- `workflow` — 실행기(`./workflow`)
- `workflow.cmd` — Windows에서 실행하면 이 ZIP이 macOS용이라고 안내합니다
- `.workflow/runtime/` — 실행할 때 만들어지는 파일(Git에서 제외)
- `README-workflow.md` — 이 안내
