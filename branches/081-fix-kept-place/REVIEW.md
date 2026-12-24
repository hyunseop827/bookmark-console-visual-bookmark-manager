# 081 조금 내려온 검색 결과와 잇따른 변경에서도 보던 자리를 지킴
상태: A 작업

## A 1차

대상 커밋: 743aa5f (리뷰: 서브 에이전트)

차단 1·2는 ISSUE-001·002, 권고 1~4는 ISSUE-003~006이다. 아래는 리뷰가 돌려준 말을 옮긴 것이다(읽은 것과 diff는 두 줄로 나눠 적음).

- **차단 2, 권고 4.** R1·R3·R4는 참, **R2·R5는 거짓**입니다.
- 차단 둘은 `src/gallery/gallery.ts`의 `keepPlace` 안 2곳(:2317, :2324·:2339)입니다. 빌드의 임시 사본에서 한 줄씩 바꿔 보니 두 입력 모두 사라졌습니다(전체 시험은 안 돌림).
- **`npm run check`는 exit 1**입니다. 브라우저 시험 356개 가운데 `folder-looks.spec.ts:729` 하나가 실패했습니다. 이 작업과 무관해 보이지만(아래 '작업 밖 원인'), 전체 시험이 통과한 기록은 제게 없습니다.

아래에서 "main 빌드"는 scratchpad에 있던 `dist`(3d73875)입니다. 새 빌드와는 `keepPlace`의 이번 변경과 sourcemap 주석만 다릅니다(diff로 확인).

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | 첫 태그가 생김·마지막 태그가 없어짐이 모두 0px: 1000·1440px 네 보기, 480·720px 목록·보통. main 빌드는 56px. 이 탭에서 태그를 붙이고 ⌘Z로 되돌려도 0px(1000·1440px, 목록·보통). 스크롤이 56px보다 작을 때 마지막 태그가 없어지면 0에서 멈춰 덜 맞지만 main도 같음 |
| R2 | **거짓** | 새 북마크 2~3개가 한꺼번에 오면 1000·1440px 타일 보기에서 −36~−83px. 720px 이하 목록은 1개에도 −35px(차단 1) |
| R3 | 참 | 480~1440px에서 스크롤 0은 0 그대로이고 태그 줄이 머리줄 아래에 보임 |
| R4 | 참(적힌 잣대인 보통·큰 타일) | 갤러리에서 썸네일 16개씩 0px(1000·1440px). 줄을 옮겨 가며 잰 36번이 모두 0.67px 이하(main은 36번 중 9번이 1px 넘음). 폴더 창의 보통·큰 타일도 0px. 폴더 창의 작은 타일은 쌓임(권고 1) |
| R5 | **거짓** | 태그 보기에서 검색어가 있으면 보던 태그가 밀림(차단 2). 그 밖은 지켜짐: 포커스 유지, 무작위 변경 122번에서 새 빌드 0번·main 4번 어긋남, 다른 네 보기 전환(전체·북마크·폴더·태그 없음)과 중복도 main보다 나쁘지 않음 |

DESIGN의 시간 주장도 맞습니다. 3,000개에서 긴 작업의 가운데 값이 55~63ms, 최대 87ms입니다(기준 100ms).

### 작업 밖 원인

- **`tests/e2e/folder-looks.spec.ts:729`** 1번 실패: `dark classic dock 5`, 기대 true·실제 false(`:819`).
  - 다시 돌리니 12번, 느린 코어에서 8번 모두 통과했습니다. 페이지를 6배 늦춰 독 그림을 두 빌드에서 96번씩 봐도 재현되지 않았습니다. **원인은 못 찾았습니다.**
  - 이 작업과 무관하다고 본 까닭: 그 시험은 검색어가 없고 스크롤이 0이라 `keepPlace`가 main과 같은 조건으로 바로 돌아갑니다(코드로 확인).
  - 기본 브랜치에서도 나는지는 거기서 시험을 돌려 봐야 압니다.
- GitHub(리눅스)의 확인 결과는 보지 않았습니다.

A가 더함: GitHub의 리눅스 확인(실행 51500412695, 같은 커밋 743aa5f)의 `npm run check` → 성공. 단위 592개, 브라우저 356개 통과(11.6분, 다시 돌린 시험 없음). 실패한 그 시험은 GitHub의 최근 확인 12번에서 한 번도 실패하지 않았다.

### 실행한 확인

`cd`가 없는 명령은 작업 트리 폴더에서 실행했습니다. `…(스크립트)`는 스크립트 원문을 뺀 자리입니다. 출력만 다시 보거나 기다린 명령(`tail`, `sleep`, `ps`)과 제 기록에서 명령 목록을 뽑은 것은 뺐습니다.

- 다시 읽기:

  Read 도구: DESIGN, IMPLEMENTATION, PROJECT_CONTEXT, README, CHANGELOG, ROADMAP, HANDOFF, DECISIONS(1~90, 680~829), 080의 DESIGN·ISSUES(560~745)·FIXES(200~274)·REVIEW(1385~1549, 전에 잰 방법만), gallery.ts(1005~1254, 2125~2419), 태그 보기 화면 두 장.

  ```
  git status --short && git branch --show-current && git log --oneline -15 && git merge-base main 743aa5f && git rev-parse main HEAD 743aa5f && ls -la && ls -la branches/081-fix-kept-place/
  grep -n "실행·검증 명령" -A45 .workflow/PROJECT_CONTEXT.md; node -e "const p=require('./package.json'); console.log(p.scripts, p.engines, p.devDependencies)"
  cat /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269/.github/workflows/check.yml
  cat package.json playwright.config.ts vitest.config.ts tsconfig.json .gitignore && ls tests tests/e2e tests/unit && cat tests/e2e/fixtures.ts
  S=/private/tmp/claude-501/s/111819006897/scratchpad; R=/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269; rm -rf $S/rv081/dist-now && cp -R $R/dist $S/rv081/dist-now && diff -rq $R/dist $S/dist081; echo "vs dist081: $?"; diff -rq $R/dist $S/dist; grep -n "first < 1\|first < 0" $S/dist/gallery/gallery.js $S/rv081/dist-now/gallery/gallery.js; ls -la $R/dist $R/dist/gallery | head -40; head -40 $S/rv081/check.log
  S=/private/tmp/claude-501/s/111819006897/scratchpad; diff <(sed 's/^\/\/# sourceMappingURL.*//' $S/dist/gallery/gallery.js) $S/rv081/dist-now/gallery/gallery.js; ls $S/chromium | head; grep -rn "Margin" $S/chromium 2>/dev/null | head -20
  git status --short; git log -1 --format=%h
  ```

  - 그 밖에 `sed -n`·`grep -n`·`cat`으로 gallery.ts, render.ts, dock.ts, tag-editor.ts, folder-window.ts, index.html, styles, undo.spec.ts, folder-looks.spec.ts, 080 문서를 읽었습니다. 이 읽기 명령들은 낱낱이 옮기지 않았습니다. 필요하면 제 대화 기록에 있습니다.
- diff:

  ```
  git diff --name-status main...743aa5f && git diff --stat main...743aa5f
  git diff main...743aa5f
  git diff main...743aa5f -- CHANGELOG.md docs/DECISIONS.md docs/ROADMAP.md docs/HANDOFF.md
  ```

  - 결과: 9개 파일 +179 −12, HEAD = 743aa5f. 작업 트리는 시작과 끝에 모두 깨끗합니다. 전체 diff와 병합 기준의 경로별 diff를 모두 읽었습니다.
- 빌드·시험:

  ```
  mkdir -p /private/tmp/claude-501/s/111819006897/scratchpad/rv081 && cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && (time npm run check) > /private/tmp/claude-501/s/111819006897/scratchpad/rv081/check.log 2>&1; echo "exit $?" >> /private/tmp/claude-501/s/111819006897/scratchpad/rv081/check.log
  ```
  → 타입 검사 통과, 단위 44파일 592개 통과, 빌드 됨, 브라우저 **355 통과·1 실패**(8.7분), **exit 1**. 새 시험 둘(`undo.spec.ts:754`, `:797`)은 통과.

  ```
  (time npx playwright test tests/e2e/folder-looks.spec.ts:729 --repeat-each=12 --output /private/tmp/claude-501/s/111819006897/scratchpad/rv081/pw-out) 2>&1 | tail -60
  (time timeout 175 taskpolicy -c background npx playwright test tests/e2e/folder-looks.spec.ts:729 --repeat-each=8 --timeout=120000 --output /private/tmp/claude-501/s/111819006897/scratchpad/rv081/pw-out) 2>&1 | grep -v "^$" | cut -c1-220 | tail -40
  (time timeout 170 npx playwright test tests/e2e/undo.spec.ts -g "the first row of a search|thumbnails chosen elsewhere one after another" --repeat-each=5 --output /private/tmp/claude-501/s/111819006897/scratchpad/rv081/pw-out) 2>&1 | grep -v "^$" | cut -c1-200 | tail -16
  ```
  → 12 통과, 8 통과, 10 통과.
- 경계 값:

  모두 `cd /private/tmp/claude-501/s/111819006897/scratchpad/rv081/h` 뒤에 실행했습니다. `EXT`가 없으면 743aa5f 빌드의 사본, `EXT=$OLD`(`OLD=/private/tmp/claude-501/s/111819006897/scratchpad/dist`)는 main 빌드, `dist-fix`는 제가 바꿔 본 임시 사본입니다.

  **R1~R3 첫 줄 (기대 1px 안, 스크롤 0은 그대로)**
  ```
  (time timeout 170 env WIDTHS=1000 VIEWS=list,medium VERBOSE=1 node a-firstrow.mjs) 2>&1 | tail -50
  (WIDTHS=1000 VIEWS=small,large node a-firstrow.mjs; WIDTHS=1440 VIEWS=list,small,medium,large node a-firstrow.mjs; WIDTHS=480,720 VIEWS=list,medium node a-firstrow.mjs) > ../a-firstrow.log 2>&1; echo done >> ../a-firstrow.log
  SCALE=1.5 WIDTHS=1000 VIEWS=list,medium timeout 75 node a-firstrow.mjs
  (time VIEWS=list,medium VERBOSE=1 timeout 170 node i-here.mjs) 2>&1 | cut -c1-260
  ```
  → 태그 줄은 모두 0px. 1px을 넘은 것은 맨 앞에 새것이 올 때(차단 1)와, 첫 줄이 된 새것 자체를 지워 잴 타일이 없어진 것뿐. 이 탭에서 붙이고 되돌리기 40단계 0px.

  **R2 맨 앞에 들어옴 (기대 1px 안)**
  ```
  timeout 100 node t-trace.mjs
  for w in 720 600 480; do WIDTH=$w SPOTS=y1,y30,e58,e40,e20,e5 timeout 100 node t-trace.mjs; done
  for ext in new old; do E=$OLD; [ $ext = new ] && E=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; echo "== $ext"; for w in 1000 720 480; do for i in 0 1 2; do EXT=$E BRIEF=1 WIDTH=$w INDEX=$i SPOTS=e70,e58,e40,e10 timeout 100 node t-trace.mjs; done; done; done
  (time timeout 170 env WIDTHS=1000,1440 VIEWS=list FRONTS=1,3 node j-front.mjs) 2>&1 | tail -60
  (time timeout 175 env WIDTHS=1000,1440 VIEWS=small,medium,large FRONTS=1 node j-front.mjs) 2>&1 | tail -60
  (time timeout 175 env WIDTHS=480,600,720 VIEWS=list,medium FRONTS=1 node j-front.mjs) 2>&1 | tail -60
  WIDTHS=640,721,760,830,900,960 VIEWS=list FRONTS=1 timeout 175 node j-front.mjs
  EXT=$OLD WIDTHS=480 VIEWS=medium FRONTS=1 timeout 60 node j-front.mjs
  WIDTHS=480,720 VIEWS=small,large FRONTS=1 timeout 100 node j-front.mjs
  WIDTHS=1000,1440 VIEWS=small,medium,large FRONTS=2,3 timeout 175 node j-front.mjs
  EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist WIDTHS=1000 VIEWS=medium FRONTS=2 timeout 50 node j-front.mjs
  VERBOSE=1 SPOTS=e129,e124,e119,e114,e109,e99 FRONTS=2 WIDTHS=1000,1440 VIEWS=medium timeout 60 node j-front.mjs; VERBOSE=1 SPOTS=e103,e98,e93,e88,e83 FRONTS=3 WIDTHS=1000 VIEWS=small timeout 30 node j-front.mjs; VERBOSE=1 SPOTS=e48,e44,e40 FRONTS=1 WIDTHS=720 VIEWS=list timeout 30 node j-front.mjs
  VERBOSE=1 SPOTS=e40,e8 FRONTS=40,150 AFTER=900 WIDTHS=1000,720 VIEWS=list,medium timeout 100 node j-front.mjs
  for i in 1 2; do VERBOSE=1 SPOTS=e40,e40,e40 FRONTS=150 AFTER=900 WIDTHS=720 VIEWS=medium timeout 60 node j-front.mjs; done
  HOW=join VERBOSE=1 SPOTS=y20,e150,e100,e30 FRONTS=1,2,3 WIDTHS=1000 VIEWS=list,medium timeout 100 node j-front.mjs
  ```
  → 차단 1의 표. 1개·1000과 1440px 타일 보기 66번 0px, 2·3개는 132번 중 56번 어긋남, 40·150개는 16번 중 1번. 태그로 결과에 새로 드는 것은 24번 중 1번(목록 −17px).

  **차례가 바뀜 (기대: 화면이 먼 곳으로 따라가지 않음)**
  ```
  WIDTHS=1000 timeout 85 node e-rank.mjs; EXT=$OLD WIDTHS=1000 timeout 85 node e-rank.mjs
  ```
  → 첫 타일이 멀리 내려가도 스크롤 그대로. 권고 2의 +79px은 두 빌드가 같음.

  **R4 하나씩 잇따라 (기대 1px 안)**
  ```
  for e in main new; do echo "== $e: gallery, names"; X=$OLD; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; EXT=$X WIDTHS=1000 VIEWS=small,medium,large KINDS=name ORDERS=up,down timeout 85 node b-drift.mjs; done
  (time (WIDTHS=1440 KINDS=name ORDERS=up,down timeout 80 node b-drift.mjs; SCALE=1.25 WIDTHS=1000 VIEWS=small,medium,large KINDS=name ORDERS=up timeout 45 node b-drift.mjs; SCALE=1.5 WIDTHS=1000 VIEWS=small,medium,large KINDS=name ORDERS=up timeout 45 node b-drift.mjs)) 2>&1
  (time (WIDTHS=1000,1440 VIEWS=medium,large KINDS=look ORDERS=up COUNT=16 timeout 100 node b-drift.mjs; WORDS=북 WIDTHS=1000 VIEWS=small,medium KINDS=name ORDERS=up COUNT=20 timeout 40 node b-drift.mjs; HEIGHT=500 WIDTHS=1000 VIEWS=small,medium KINDS=name ORDERS=up COUNT=30 timeout 40 node b-drift.mjs)) 2>&1
  EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist WIDTHS=1000 VIEWS=small,medium KINDS=look ORDERS=top COUNT=30 timeout 60 node b-drift.mjs; WIDTHS=1000 VIEWS=small,medium,large KINDS=look ORDERS=top COUNT=30 timeout 80 node b-drift.mjs
  for z in 0,1.5 1.5,6; do echo "== new, zone $z screens above"; IN=page WIDTH=1000 HEIGHT=800 ROWS=6 ZONE=$z timeout 85 node l-zone.mjs | awk '/ends 0px/ {z++; next} {print} END {print z " runs ended at exactly 0px"}'; done
  for z in 0,1.5 1.5,6; do echo "== main, zone $z screens above"; EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist IN=page WIDTH=1000 HEIGHT=800 ROWS=6 ZONE=$z timeout 85 node l-zone.mjs | awk '/ends 0px/ {z++; next} {print} END {print z " runs ended at exactly 0px"}'; done
  EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist timeout 60 node m-e2e.mjs; timeout 60 node m-e2e.mjs
  ```
  → 새 빌드 0px(맨 위부터 30개는 0.87px 이하, 줄 옮겨 재기는 0.67px 이하). main 빌드는 작은 타일 30번에 −20px, 줄 옮겨 재기 −5~4px. 새 e2e 둘의 입력: main 56·56·135px과 보통 0·큰 13.56px, 새 빌드 0·0·0px과 0·−0.44px.

  **R4 폴더 창 (기대 1px 안)**
  ```
  KINDS=name ORDERS=up VIEWS=small,medium,large,list SIZES=520x380,555x420,610x330 timeout 175 node c-window.mjs
  EXT=$OLD KINDS=name ORDERS=up VIEWS=small,medium,large SIZES=520x380,555x420,610x330 timeout 175 node c-window.mjs
  KINDS=name ORDERS=up VIEWS=medium,large SKIP=8 COUNT=12 SIZES=430x380,470x380,500x380,540x380,580x380,640x380,700x380,780x380 timeout 178 node c-window.mjs
  KINDS=name,look,tag ORDERS=up VIEWS=small SIZES=default timeout 100 node c-window.mjs; EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist KINDS=name,look ORDERS=up VIEWS=small SIZES=default timeout 70 node c-window.mjs
  ROWS=4 timeout 170 node l-zone.mjs; ROWS=8 VIEWS=large timeout 60 node l-zone.mjs | tail -5
  for z in 0,1.5 1.5,0; do echo "== new, folder window, small tiles, zone $z (list heights; 0: to 1.5 tab heights)"; VIEWS=small ROWS=8 ZONE=$z timeout 60 node l-zone.mjs; done; echo "== new, 700x500"; SIZE=700x500 VIEWS=small,medium,large ROWS=6 ZONE=1.5,0 timeout 60 node l-zone.mjs
  ```
  → 권고 1. 보통·큰은 창 폭 여덟에서 모두 0px.

  **R5 (기대: main과 같거나 제자리)**
  ```
  timeout 85 node d-tags.mjs; EXT=$OLD timeout 85 node d-tags.mjs
  WORDS= YS=60 timeout 60 node d-tags.mjs; WIDTH=1440 HEIGHT=900 YS=60 timeout 60 node d-tags.mjs; EXT=$OLD WIDTH=1440 HEIGHT=900 YS=60 timeout 60 node d-tags.mjs
  NAME=new timeout 50 node n-tags.mjs; NAME=main EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist timeout 50 node n-tags.mjs; NAME=nowords WORDS= timeout 50 node n-tags.mjs
  (time timeout 178 env VIEWS=list node k-scopes.mjs) 2>&1 | tail -40
  EXT=$OLD VIEWS=list SCOPES=all,duplicates timeout 85 node k-scopes.mjs; EXT=$OLD VIEWS=medium SCOPES=duplicates timeout 60 node k-scopes.mjs
  (time VIEWS=medium timeout 170 node k-scopes.mjs) 2>&1
  (time WIDTHS=1000 STEPS=32 timeout 176 node f-fuzz.mjs) 2>&1 | cut -c1-330
  (time EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist WIDTHS=1000 STEPS=32 timeout 176 node f-fuzz.mjs) 2>&1 | cut -c1-330
  (time NEAR=1 WIDTHS=1000,720 VIEWS=list,medium STEPS=34 SEED=3 timeout 176 node f-fuzz.mjs) 2>&1 | cut -c1-330
  for e in new main; do X=/private/tmp/claude-501/s/111819006897/scratchpad/dist; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; echo "== $e"; EXT=$X WIDTHS=1000 timeout 85 node p-focus.mjs; done
  for e in new main; do X=/private/tmp/claude-501/s/111819006897/scratchpad/dist; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; echo "== $e"; EXT=$X timeout 85 node o-dock.mjs 2>&1 | tail -14; done
  ```
  → 태그 보기는 차단 2. 다른 보기 전환은 첫 태그 0px, 첫 줄이 가려진 자리의 새것 0px(중복 0.56px, main은 228·255px). 무작위 122번: 새 빌드 0, main 4. 첫 줄 가까이 128번: 1(목록 −17px). 포커스는 모두 유지. 독 그림 96번씩 0.

  **시간 (기대: 가운데 값 100ms 아래)**
  ```
  (time timeout 170 node g-perf.mjs) 2>&1
  for e in main new; do X=/private/tmp/claude-501/s/111819006897/scratchpad/dist; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; echo "== $e, 2560x1440"; EXT=$X WIDTH=2560 HEIGHT=1440 VIEWS=small timeout 80 node g-perf.mjs; done; echo "== main, 1440x800"; EXT=/private/tmp/claude-501/s/111819006897/scratchpad/dist VIEWS=list,medium timeout 80 node g-perf.mjs
  for e in new main; do X=/private/tmp/claude-501/s/111819006897/scratchpad/dist; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; echo "== $e, 2560x1440"; EXT=$X WIDTH=2560 HEIGHT=1440 VIEWS=small,medium timeout 80 node g-perf.mjs; done
  ```
  → 1440px에서 새 빌드 55~63ms, main 59~80ms. 2560×1440 작은 타일은 가운데 값 71~89ms(main 64~83ms)이지만, 변경 8번의 합이 827~1342ms로 main(447~663ms)의 두 배쯤입니다. 기준 안이라 문제로 쓰지 않았습니다.

  **임시 사본에서 고침을 해 봄**
  ```
  cd /private/tmp/claude-501/s/111819006897/scratchpad/rv081 && rm -rf dist-fix && cp -R dist-now dist-fix && grep -n "searching && scrollTop > 0\|start + from\|under(top - 1.5" dist-fix/gallery/gallery.js
  cd /private/tmp/claude-501/s/111819006897/scratchpad/rv081 && sed -i '' -e "9405s/page \&\& searching \&\& scrollTop > 0/page \&\& searching \&\& scope !== \"tags\" \&\& scrollTop > 0/" -e "9424s/Math.max(0, start + from)/Math.max(0, start - Math.max(-from, to))/" dist-fix/gallery/gallery.js && sed -n '9405p;9424p' dist-fix/gallery/gallery.js && cd h && export EXT=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-fix && WIDTHS=480,720,1000 VIEWS=list,medium FRONTS=1,3 timeout 150 node j-front.mjs; YS=20,60 timeout 25 node d-tags.mjs
  cd /private/tmp/claude-501/s/111819006897/scratchpad/rv081 && sed -n 9395,9412p dist-fix/gallery/gallery.js && sed -i '' -e "9400,9411s/under(top + 2.5 \* clientHeight)/under(top + clientHeight + 1.5 * innerHeight)/" -e "9411s/under(top - 1.5 \* clientHeight)/under(top - 1.5 * innerHeight)/" dist-fix/gallery/gallery.js && sed -n 9408,9411p dist-fix/gallery/gallery.js && cd h && EXT=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-fix KINDS=name ORDERS=up VIEWS=small SIZES=520x380,555x420,610x330 timeout 90 node c-window.mjs
  EXT=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-fix VERBOSE=1 SPOTS=e40,e40,e40 FRONTS=150 AFTER=900 WIDTHS=720 VIEWS=medium timeout 60 node j-front.mjs
  EXT=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-fix WIDTHS=1000,1440 VIEWS=small,medium FRONTS=2,3 timeout 120 node j-front.mjs
  export EXT=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-fix; NEAR=1 WIDTHS=1000,720 VIEWS=list,medium STEPS=30 SEED=3 timeout 110 node f-fuzz.mjs | cut -c1-300; timeout 60 node g-perf.mjs
  ```
  → 132번·88번 모두 1px 안, 150개 −0.25px, 태그 보기 main과 같음, 폴더 창 −0.5·−0.5·−0.25px, 무작위 112번 0, 가운데 값 56~72ms.

  **버린 실행 (결과를 쓰지 않음)**
  ```
  (time timeout 580 node j-front.mjs) 2>&1 | tail -120
  KINDS=name timeout 115 node c-window.mjs
  EXT=$OLD KINDS=name ORDERS=up,down SIZES=520x380 timeout 60 node c-window.mjs; KINDS=look ORDERS=up,down VIEWS=medium,large SIZES=520x380 timeout 110 node c-window.mjs
  for e in main new; do echo "== $e: gallery, names"; X=$OLD; [ $e = new ] && X=/private/tmp/claude-501/s/111819006897/scratchpad/rv081/dist-now; EXT=$X WIDTHS=1000 VIEWS=small,medium,large KINDS=name ORDERS=up,down timeout 60 node b-drift.mjs; done
  timeout 85 node e-rank.mjs; EXT=$OLD timeout 85 node e-rank.mjs
  ```
  → 첫째는 너무 길어 제가 멈춤. 다음 셋은 변경이 한꺼번에 그려져 '하나씩'이 아니었고, 마지막은 차례가 바뀌지 않는 입력이었습니다. 스크립트를 고쳐 위의 것으로 다시 쟀습니다.
- 실행·검증 명령:

  - 변경 표의 9개 파일이 `git diff --name-status`와 같습니다. CHANGELOG·ROADMAP·DECISIONS·HANDOFF의 형식 규칙을 지켰습니다.
  - "실행·검증 명령" 절은 `package.json`의 스크립트 8개, `check.yml`과 맞고 "미정"·"없음"이 없습니다. `npm run icons`·`package`·`screenshots`는 추적 파일이나 `release/`를 덮어써서 실행하지 않았습니다.

### 남은 것

- 저장소의 추적 파일은 바꾸지 않았습니다. 전체 시험이 `dist/`와 `test-results/`를 새로 만들었습니다.
- 제 파일은 모두 `/private/tmp/claude-501/s/111819006897/scratchpad/rv081/`에 있습니다. 고친 뒤 같은 입력으로 다시 재려면 그 안의 `h`에서 `EXT=/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269/dist`를 앞에 붙여 `j-front.mjs`(차단 1), `d-tags.mjs`·`n-tags.mjs`(차단 2), `c-window.mjs`(권고 1)를 돌리면 됩니다.
- 켜 둔 프로그램은 없습니다.

### 발행한 ISSUE

ISSUE-001·002(차단), ISSUE-003~006(권고).

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
