# 023 스토어 출시 준비 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| scripts/icons.mjs | 생성 | 2×2 타일 아이콘을 `node:zlib`로 PNG로 그려 `src/icons/`에 씀(128px은 여백 12) | R1 |
| src/icons/icon-16.png, icon-32.png, icon-48.png, icon-128.png | 생성 | 위 스크립트 결과(RGBA) | R1 |
| src/manifest.json | 수정 | `icons`, `action.default_icon` 추가 | R2 |
| scripts/build.mjs | 수정 | `--release`(source map 끔), `--out <dir>`(실제 경로가 시스템 임시 폴더 안이고 프로젝트와 겹치지 않을 때만, 아니면 지우지 않고 오류), 모르는 옵션 오류 | R3 |
| scripts/package.mjs | 생성 | `dist/`(`.map` 제외)를 정렬·고정 시각 zip으로 `release/bookmark-tile-gallery-<version>.zip`에. `--from`, `--out` | R4 |
| scripts/screenshots.mjs | 생성 | headless Chromium에 `dist/`를 올리고 예시 북마크·폴더를 넣어 1280×800 `release/screenshot-1.png` | R5 |
| docs/PRIVACY.md | 생성 | 개인정보처리방침(한국어·영어) | R6 |
| docs/STORE.md | 생성 | 제출 순서, 짧은 설명(개발자 서버 없음·내 브라우저와 크롬 동기화에만 저장), 등록 문안, 단일 목적, 권한 사유, 데이터 사용 답 | R6 |
| package.json | 수정 | scripts `icons`, `package`, `screenshots`(의존성 변경 없음) | R1, R4, R5 |
| .gitignore | 수정 | `release/` | R7 |
| .workflow/PROJECT_CONTEXT.md | 수정 | §17 새 명령과 빌드 결과물 `release/`, 상태 줄·업데이트 날짜 | R7 |
| tests/unit/manifest.test.ts | 수정 | 아이콘 경로와 파일 존재 | R2 |
| tests/unit/release.test.ts | 생성 | 기본/`--release` 빌드의 `.map` 차이, 임시 폴더 밖·프로젝트와 겹치는 `--out`(대소문자 변형, TMPDIR이 프로젝트를 품을 때 포함) 거부, `..`로 시작하는 이름 받음, 모르는 옵션 오류, zip 내용이 빌드와 같고 `.map` 없음·같은 입력이면 같은 zip, 아이콘 PNG 크기·형식 | R1, R3, R4 |
| docs/HANDOFF.md | 수정 | 023 상태, 시험 수 251, 남은 출시 일 | R8 |

## 설계와 달라진 점

- 없음(스크립트 옵션은 리뷰 ISSUE-002에서 설계와 이유에 더함).
