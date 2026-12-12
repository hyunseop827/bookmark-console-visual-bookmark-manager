# 073 백업 내보내기와 가져오기
상태: A 작업

## A 1차

대상 커밋: eb84a58 (리뷰: 서브 에이전트)

### R별 판정

- R1 참: 설정 패널 순서 `#shortcuts-button + #backup-button + #reset-button`(index.html), 패널 닫힘(palette.ts), 열 때마다 모두 체크(backup-window.ts `open`), 하나도 없으면 내보내기 꺼짐, Enter로 체크. backup.spec·palette.spec·top-bar.spec 통과.
- R2 참: 파일 이름 정규식, 태그만 고른 파일의 키, `백업 파일을 내보냈습니다.`(e2e). manifest는 바뀌지 않았고 manifest.test 통과. B18(1월 1일 0시 → `...-20260101-0000.json`) 맞음.
- R3 참: e2e의 전체 내보내기 내용(폴더 창 위치 없음), 단위 `readSettings`(folderWindow·recentFolders·shortcutHint·folderShape 제외).
- R4 거짓(경계 값): 아닌 파일·더 새 파일·묶음 다섯이 보이는 것은 참(e2e, B1~B4). 묶음 값이 객체가 아니면 묶음이 없는 것으로 봄(ISSUE-003).
- R5 참: 모두 초기화 뒤 되살리기, 썸네일만 가져오면 태그는 그대로(e2e), 파일에 없는 키는 그대로(단위). B9의 폴더 색 지움은 ISSUE-002.
- R6 거짓(경계 값): 같은 키 폴더 모두에 사진·보기가 들어가고 큰 PNG가 1280×720 WebP로 바뀜(S1), 맞는 폴더 없음·그림 아님·틀린 키를 셈(e2e)은 참. 항목 안 일부 값이 틀리면 세지 않고 폴더는 지금 값까지 지움(ISSUE-002).
- R7 거짓(경계 값): 동기화 저장소에 한 번에 쓰기, 전체 바이트 경계(B13), 항목당 경계(B14), 태그를 읽을 수 없을 때 멈춤(S3)은 참. 가져온 뒤 한도 안인데 실패하는 경우(ISSUE-001), 16칸 규칙이 DESIGN과 다름(ISSUE-004).
- R8 참: 영어 화면에서 개수, 창 글, 내보내기 알림, 가져오기 창, 가져온 뒤 알림이 모두 영어(S4). language.spec(페이지에 한글이 남지 않음)과 i18n 단위 시험 통과.
- R9 참: PRIVACY(한국어·영어), DECISIONS 073 절과 068 표시, HANDOFF(시험 수 407·252가 실제와 같음), PROJECT_CONTEXT 상태 줄, gallery.css 환영 창 주석이 맞음. HANDOFF의 "병합·push됨"은 072 커밋(cb7e14d)과 같은 관례.
- IMPLEMENTATION.md: 변경 표의 파일은 모두 `--name-status`에 있고 줄 번호(gallery.ts:2301-2390, 2406, 2454, 514)와 시험 개수(단위 15, e2e 2)도 맞음. "설계와 달라진 점: 없음"은 ISSUE-004와 맞지 않음.

### 실행한 확인

명령은 모두 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && `로 시작한다(서브 에이전트가 이 앞부분을 빼고 돌려준 그대로 옮김). 임시 디렉터리는 `/private/tmp/claude-501/s/782379623709/scratchpad`.

- 다시 읽기: Read 도구로 DESIGN.md, IMPLEMENTATION.md, `.workflow/PROJECT_CONTEXT.md`, diff.txt 전체, codec.ts, thumbnail-store.ts, folder-color-store.ts, folder-look-store.ts를 읽음. 명령:
  - `git status --short && git branch --show-current && git log --oneline -5 && ls branches/073-feature-backup/ && ls` → 깨끗함, `feature/073-backup`, HEAD eb84a58
  - `ls docs/ && ls -a && find . -maxdepth 2 -iname '*readme*' -not -path './node_modules/*' && find . -maxdepth 2 \( -iname '*contributing*' -o -iname '*changelog*' -o -iname 'CHANGES*' \) -not -path './node_modules/*'; cat package.json` → README-workflow.md만 있음, CONTRIBUTING·CHANGELOG 없음
  - `wc -l README-workflow.md docs/*.md && head -60 README-workflow.md` → 작업 폴더 안내뿐, 형식 규칙 없음
  - `head -12 docs/DECISIONS.md && echo ---- && sed -n 1,40p docs/HANDOFF.md | cut -c1-400 && echo ---- && sed -n 40,95p docs/HANDOFF.md | cut -c1-600` → 결정 기록·HANDOFF 관례를 지킴
  - `git rev-parse HEAD && git rev-parse eb84a58 && cat playwright.config.ts && cat vitest.config.ts && node --version && npx playwright --version` → 같은 해시, node v26.15.0, Playwright 1.64.1
  - `wc -l src/storage/*.ts src/gallery/photo-store.ts src/gallery/view.ts src/gallery/shortcuts.ts src/gallery/reset.ts src/gallery/sort.ts src/gallery/theme.ts src/gallery/backdrop.ts src/gallery/i18n.ts src/gallery/folder-colors.ts src/gallery/folder-shape.ts src/gallery/gallery.ts`
  - `sed -n 1,120p src/gallery/i18n.ts`
  - `cat src/gallery/view.ts && echo ----- && cat src/gallery/reset.ts && echo ----- && cat src/gallery/sort.ts && echo ---- && cat src/gallery/theme.ts`
  - `sed -n 1,167p src/gallery/shortcuts.ts`
  - `sed -n 1,203p src/gallery/photo-store.ts`
  - `cat src/gallery/folder-colors.ts && echo ---- && cat src/gallery/folder-shape.ts && echo ---- && sed -n 1,60p src/gallery/backdrop.ts`
  - `grep -n "function photoGroups\|function folderIdsByKey\|function savedSettings\|function backupCounts\|function backupData\|function exportBackup\|function photoFrom\|function importBackup\|function sayImportDone\|startBackupWindow(\|sayImportDone()\|function sayResetDone\|folderKeys\b" src/gallery/gallery.ts | head -40` → IMPLEMENTATION의 줄 번호와 같음
  - `sed -n 255,300p src/gallery/gallery.ts && echo ---- && sed -n 470,520p src/gallery/gallery.ts && echo ---- && sed -n 2180,2300p src/gallery/gallery.ts`
  - `sed -n 95,323p src/storage/metadata-store.ts`
  - `grep -n "reset-part\|reset-note\|reset-actions\|reset-parts\|reset-all\|\.reset-dialog\|confirm-actions" src/gallery/gallery.css | head -40 && sed -n 3990,4060p src/gallery/gallery.css`
  - `ls tests/unit tests/e2e && grep -ln "data-i18n\|index.html" tests/unit/*.ts && grep -n "permissions" tests/unit/*.ts | head -10 && grep -rln "setLang\|'en'\|language" tests/e2e/*.ts | head`
  - `sed -n 1,80p tests/e2e/language.spec.ts && grep -n "it(\|describe(" tests/unit/i18n.test.ts`
  - `sed -n 80,140p tests/e2e/language.spec.ts && sed -n 1,80p tests/e2e/fixtures.ts`
  - `sed -n 1,95p src/storage/metadata-store.ts | head -95 && cat src/storage/url-key.ts | head -30`
  - `cat tests/e2e/png.ts | head -40 && grep -n "export async function openPalette" -A 12 tests/e2e/fixtures.ts`
  - `grep -n "function showStatus" -A 15 src/gallery/gallery.ts && grep -n "nearLimit\|usage()" src/gallery/gallery.ts | head`
  - `grep -rn "binder\|'box'" src --include=*.ts | head -10; grep -n "069" docs/DECISIONS.md | head -5`
  - `sed -n 436,452p docs/DECISIONS.md | cut -c1-700` → 069: 상자·바인더 값은 저장된 채 기본으로 보임
  - `sed -n 40,56p docs/PRIVACY.md && sed -n 6,20p docs/PRIVACY.md`
  - `grep -n "export function parseBackupText\|…(위 문제 위치들)…" src/gallery/backup.ts && grep -n "chrome.storage.sync.set(plan.set)\|chrome.storage.sync.remove(plan.remove)\|const plan = planSyncImport" src/gallery/gallery.ts && grep -n "present.length === 0\|const present" src/gallery/backup-window.ts`
  - `grep -n "thumbnails(496)\|thumbnails(497)\|color: 'nope', shape: 'grid'\|skipped: { tags: 3" tests/unit/backup.test.ts && grep -n "items + 1 > MAX_ITEMS - TAG_ITEMS_RESERVED" src/storage/*.ts && grep -n "지금 스토어처럼\|묶음 키가 있으면\|규칙에 맞지 않거나" branches/073-feature-backup/DESIGN.md`
  - `git show cb7e14d -- docs/HANDOFF.md | grep -n "^+2026-12-12 기준" | cut -c1-80` → 072도 병합 전에 "병합·push됨"으로 적음
  - `sed -n 256,262p src/gallery/backup.ts && echo ---- && sed -n 300,313p src/gallery/backup.ts && echo ---- && sed -n 400,431p src/gallery/backup.ts && echo ---- && sed -n 2430,2440p src/gallery/gallery.ts` → 문제의 줄 번호 확인
  - `git status --short --ignored | grep -v "^!! node_modules/$" | head -20; git rev-parse --abbrev-ref HEAD; git rev-parse --short HEAD` → 무시되는 결과물만, 브랜치와 HEAD 그대로
- diff:
  - `git diff --name-status main...eb84a58 && echo "---stat---" && git diff --stat main...eb84a58` → 21개 파일, +1766 −30
  - `mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad && git diff main...eb84a58 > /private/tmp/claude-501/s/782379623709/scratchpad/diff.txt; echo "exit=$?"; wc -l /private/tmp/claude-501/s/782379623709/scratchpad/diff.txt` → exit=0, 2117줄(모두 읽음)
  - `git rev-parse --short main && git merge-base --is-ancestor main eb84a58 && echo "main is ancestor" && git log --oneline main..eb84a58 && git show --stat --format='%h %s%n%an' eb84a58 | head -3 && git status --short | head` → main=ddf3008, 커밋 1개, 메시지 `[feature] 073 백업 내보내기와 가져오기`
- 빌드·시험:
  - `npm run check > /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>&1; echo "exit=$?" >> /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → exit=0. tsc 통과, 단위 33개 파일 407개 통과, `built dist/`, 브라우저 252개 통과(8.7분)
  - `tail -5 /private/tmp/claude-501/s/782379623709/scratchpad/check.log && grep -nE "Test Files|Tests |passed|failed|flaky|skipped|tsc|error TS" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | head -30 && head -20 /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → 실패 없음
  - `sed -n 50,75p /private/tmp/claude-501/s/782379623709/scratchpad/check.log && grep -n "backup\|palette.spec\|top-bar.spec.ts:2\|language.spec" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | head -20 && git status --short` → backup.spec 2개 통과, 작업 트리 깨끗함
- 경계 값: 임시 시험(`unit/boundary.test.ts`·`unit/boundary2.test.ts`·`unit/vitest.config.mjs`·`e2e/boundary.spec.ts`·`e2e/pw.config.mjs`·`e2e/package.json`, 모두 임시 디렉터리, 스크립트 원문 뺌). 명령:
  - `npx vitest run --config /private/tmp/claude-501/s/782379623709/scratchpad/unit/vitest.config.mjs 2>&1 | grep -v ExperimentalWarning | grep -v "trace-warnings" | head -150` → 17개 중 14 통과, 3개는 미리 정한 기대와 다름(B7, B9, B10)
  - `npx vitest run --config /private/tmp/claude-501/s/782379623709/scratchpad/unit/vitest.config.mjs --silent=false 2>&1 | grep "\[case\]"` → 아래 결과
  - `ls -la dist/gallery/index.html && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/e2e/pw.config.mjs 2>&1 | tail -80` → 임시 설정 문제(CJS로 읽혀 import.meta 오류), 시험 0개
  - `printf '{ "type": "module" }\n' > /private/tmp/claude-501/s/782379623709/scratchpad/e2e/package.json && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/e2e/pw.config.mjs 2>&1 | tail -80` → S1·S3·S4 통과, S2 실패
  - `cat > /private/tmp/claude-501/s/782379623709/scratchpad/unit/boundary2.test.ts <<'EOF' …(스크립트 원문 생략)… EOF` 다음에 `sed -i '' "s/include: \['boundary.test.ts'\]/include: ['boundary2.test.ts']/" /private/tmp/claude-501/s/782379623709/scratchpad/unit/vitest.config.mjs && npx vitest run --config /private/tmp/claude-501/s/782379623709/scratchpad/unit/vitest.config.mjs --silent=false 2>&1 | grep -E "\[case\]|passed|failed"` → B22, 1개 통과
  - 결과(입력 → 기대 → 결과):
    - B1 version 1.5 → 거부·알림(R4) → notBackup. 맞음
    - B2 version 2.5 → 거부 → notBackup. 맞음
    - B3 version 1e21 → newer → newer. 맞음
    - B4 version -1 / null / 없음 → 거부 → notBackup. 맞음
    - B7 `tags`가 `[]`·`null`·`"x"`·`0` → 묶음 있음(DESIGN) → 묶음 없음, 셈 0. 다름(ISSUE-003)
    - B8 `photos {bookmarks: [], folders: "x"}` → 기대 미정 → 사진 묶음 있음(빈 둘), 셈 0
    - B9 폴더 `{color:'nope', shape:'film'}` → 건너뛰고 셈, 지금 색 유지 → `{shape:'film'}`, 셈 0, red 지움. 다름(ISSUE-002)
    - B9b 폴더 `{color:'gold'}` → 건너뛰고 셈 → 셈 1. 맞음
    - B10 썸네일 `{text:'abc', color:'nope'}` → 셈 1 → `{text:'abc'}`, 셈 0(ISSUE-002)
    - B11 settings `{folderViews: {}, shortcuts: {search:'Enter'}}` → 스토어 규칙대로 정리 → shortcuts `{search:'', palette:'T', view:'V', newFolder:'N', help:'?'}`, 셈 0. 맞음
    - B20 썸네일 `url ''` → 건너뛰고 셈 → 1. 맞음
    - B21 태그 11개 → 10개 → 10개. 맞음
    - B12 2칸 + 494칸 + 새 1개 → 스토어처럼이면 quota → ok. 다름(ISSUE-004)
    - B13 가져온 뒤 102,400바이트 → ok / 102,401바이트 → quota → 그대로. 맞음
    - B14 fc 8,192바이트 → ok / 8,193바이트 → quota → 그대로. 맞음
    - B15 102,000바이트 상태 → plan ok. set만 한 상태 102,931바이트, remove까지 하면 101,934바이트
    - B17 맞는 폴더 없는 보기 → 셈 1 → `{items:{}, skipped:1}`. 맞음
    - B18 1월 1일 0시 → `bookmark-gallery-backup-20260101-0000.json` → 같음. 맞음
    - B22 → 파일에 없는 abcdef01 값 유지 → gold·box 지워짐(ISSUE-005)
    - S1 같은 자리·같은 이름 폴더 둘(id 5·6), 1920×1080 PNG 사진과 보기 list → 둘 다 들어감, WebP → f:5·f:6 모두 `image/webp` 1280×720, 보기 `{"5":"list","6":"list"}`, `가져왔습니다.` 맞음
    - S2 → 가져와야 함 → `가져오지 못했습니다: Resource::kQuotaBytes quota exceeded`, 바뀐 것 없음. 다름(ISSUE-001)
    - S3 태그 문서 v2 → 개수 0, 내보내기·가져오기 거부, 바뀐 것 없음 → 그대로(`북마크 0개의 태그…`, 다운로드 없음, 두 알림 문구 맞음, `th` 안 씀). 맞음
    - S4 영어 화면 → 모두 영어(`Tags of 0 bookmarks…`, `Backup file exported.`, `Backup made Dec 10, 2026, 7:30 PM`, `Imported. Skipped 1 that had no matching folder or couldn’t be read.`). 맞음
- 실행·검증 명령:
  - `ls scripts && cat .gitignore && grep -n "rm\|dist" scripts/build.mjs | head -12` → build.mjs가 dist를 지우고 다시 만듦, 스크립트 넷 모두 있음. §17의 명령이 package.json 스크립트·scripts/·.gitignore와 맞고 빠지거나 맞지 않는 명령 없음(icons·package·screenshots는 명령이 있고 맞는 것만 확인, 이번 변경과 상관없어 실행하지 않음)

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (차단) 가져온 뒤 한도 안인데 크롬이 쓰기를 거부한다
- ISSUE-002 (차단) 항목 안 일부 값이 틀리면 세지 않고 빼고, 폴더는 지금 값을 지운다
- ISSUE-003 (차단) 묶음 값이 객체가 아니면 묶음이 없는 것으로 본다
- ISSUE-004 (차단) 16칸 규칙이 DESIGN의 "지금 스토어처럼"과 다르다
- ISSUE-005 (권고) 파일에 없는 폴더 키의, 이 버전이 읽지 못하는 `fc`·`fs` 값을 지운다
- 작업 밖 원인으로 막힌 확인: 없음

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
