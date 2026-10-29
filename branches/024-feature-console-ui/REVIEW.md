# 024 콘솔풍 UI와 라이트 다크 테마
상태: A 작업

## A 1차

- 대상 커밋: fc21eff (리뷰: 서브 에이전트)
- R별 판정
  - R1 거짓: `color-scheme: light dark`(gallery.css:4, index.html:6), `prefers-color-scheme: dark` 토큰 전환(:43), 설정 UI 없음. 그러나 토큰 밖 색 리터럴 6곳(gallery.css:508, :538, :547, :584, :1134, :1263 `#ffffff`)(ISSUE-001). 실측 다크 `--bg #060914`·`--ring #ffffff`·body rgb(6,9,20), 라이트 `--bg #edf1f8`·`--ring #2f6fe4`.
  - R2 참: `.backdrop` glow 두 개, `::before` SVG 마스크 리본과 `backdrop-drift` 38s(gallery.css:97-125), 스크린샷에서 테마별 색 다름.
  - R3 참: 16:9, 올림 시 떠오름·링(라이트 box-shadow `rgb(47,111,228) 0 0 0 3px`), `ART_HUES` 12색·`artHueOf`, 대체 아트 판, 폴더 판 겹침.
  - R4 참: `.card-actions` 막대, 순서 썸네일·태그·이름·지우기, aria-label·title·클래스 그대로, 글자 `""`, 올리면 opacity 1.
  - R5 참: 머리글 구조, `새 폴더` 글자 변경은 IMPLEMENTATION에 있음. 좁은 화면 넘침은 ISSUE-004.
  - R6 참: 태그 0개면 줄 숨김, `전체` 첫 항목, 칩 글자 `"#x 1"`.
  - R7 참(문제 둘): reduced motion에서 animation·backdrop·transform none. 다시 보이는 타일이 재생됨(ISSUE-002), "24번째부터"가 코드와 한 칸 어긋남(ISSUE-003).
  - R8 참: 아이콘 사본 출력과 커밋된 4장 바이트 동일, 128·16px 설계와 맞음, 로고 naturalWidth 48.
  - R9 참: `npm run screenshots` → 1280×800 다크·라이트, 예시 태그 칩.
  - R10 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --stat main...fc21eff`, `git diff --name-status main...fc21eff` → 22개 파일, 변경 표 파일 모두 있음. `git diff main...fc21eff -- . ':!src/gallery/gallery.css' ':!branches'`, `git diff main...fc21eff > /dev/null`(2330줄, CSS는 새 파일을 그대로 읽음).
  - 빌드·시험: `npm run check` → exit 0(타입 통과, 17 files·253 passed, 브라우저 85 passed 2.9m). 아이콘 스크립트 사본 실행 후 `cmp` → 4장 같음, `file` → RGBA PNG 크기 맞음. `npm run screenshots` → 두 장. `npm run package` → zip 9개 파일, 이후 `npm run build`. `git status --short` → 깨끗함.
  - 경계 값: scratchpad Playwright headless 탐침(probe.mjs, probe2.mjs), 북마크 30개. 태그 0개 → 줄 숨김 → hidden. 태그 뒤 → 줄 보임·`전체` 눌림 → 그대로. 검색 `"   "` → `전체` 눌림 → 눌림·30개. `#x` → `전체` 해제·칩 눌림 → 그대로·1개. `zzz` → 둘 다 해제 → 그대로·0개. `X` → 정하지 않음 → 칩 눌림·1개(기존 규칙). `전체` 누름 → 검색 지움·모두 → `""`·30개. 30개 `--i` → 0~23 차례 뒤 같음 → 0…24 뒤 24 반복. 필터로 숨긴 뒤 풀기 → 새 타일만 등장 → 12개 모두 `tile-in` running. reduced motion → 모두 끔 → none. 폭 360px → 넘침 없음 → scrollWidth 384. 폭 400/480/600/720 → 넘침 없음 → 없음.
  - 실행·검증 명령: §17(.workflow/PROJECT_CONTEXT.md:247-259)이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고), ISSUE-005(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
