# 023 스토어 출시 준비
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
