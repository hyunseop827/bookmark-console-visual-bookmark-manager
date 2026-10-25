# 001 개발 기반 세팅 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `package.json` | 생성 | 스크립트(build·typecheck·test·test:e2e·check)와 개발 의존성 | R1, R3, R4, R5 |
| `package-lock.json` | 생성 | 의존성 고정(`npm ci`용) | R1 |
| `tsconfig.json` | 생성 | strict TypeScript, `chrome`·`node` 형식 | R3 |
| `scripts/build.mjs` | 생성 | `dist/` 삭제 → esbuild 번들 → `.ts` 외 파일 복사 | R1 |
| `src/manifest.json` | 생성 | MV3 뼈대, 모듈 서비스 워커, action, 최소 크롬 114, 권한 없음 | R2 |
| `src/background.ts` | 생성 | 빈 서비스 워커 모듈 | R1, R5 |
| `src/gallery/index.html` | 생성 | 제목 `북마크 갤러리`와 빈 카드 영역 | R1, R5 |
| `src/gallery/gallery.ts` | 생성 | 빈 페이지 스크립트 | R1 |
| `src/gallery/gallery.css` | 생성 | 남색~보라 그라데이션 배경, 제목 스타일 | R1 |
| `vitest.config.ts` | 생성 | 단위 시험 위치 `tests/unit/` | R4 |
| `tests/unit/manifest.test.ts` | 생성 | manifest 구조 시험 3개 | R2, R4 |
| `playwright.config.ts` | 생성 | 브라우저 시험 위치, 작업자 1 | R5 |
| `tests/e2e/fixtures.ts` | 생성 | `dist/`를 확장으로 올린 Chromium과 확장 ID 픽스처 | R5 |
| `tests/e2e/smoke.spec.ts` | 생성 | 서비스 워커·갤러리 페이지 제목 확인 | R5 |
| `.gitignore` | 생성 | 의존성·빌드·시험 결과물·`.DS_Store` 제외 | R7 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상단 상태 줄 갱신, §17 "실행·검증 명령" 추가 | R6 |

## 설계와 달라진 점

없음.
