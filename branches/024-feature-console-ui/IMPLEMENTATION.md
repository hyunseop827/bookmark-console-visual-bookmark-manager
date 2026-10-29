# 024 콘솔풍 UI와 라이트·다크 테마 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/drag.ts | 수정 | 스프링 폴더(`SPRING_DELAY_MS` 650ms, `spring` 옵션, 기다리는 동안 `drop-spring`, 벗어나거나 놓거나 끝나면 취소, 같은 대상 다시 열지 않음, `springable`이 거짓인 대상은 빛나지도 않음), 끌기 끝 처리를 끌기 시작한 타일에 | R11 |
| src/gallery/gallery.css | 수정 | 전면 교체: 라이트·다크 토큰(`prefers-color-scheme`), 배경 층(glow + SVG 마스크 리본, 흐름), 머리글 막대·검색·도구 버튼(마스크 아이콘), 태그 카테고리 줄, 타일(여백 12px, 링·떠오름, 등장 애니메이션), 대체 아트 판, 폴더 판 겹침, 버튼 막대, 편집 창·패널·확인 창 토큰화, 등장 끝난 타일(`tile--shown`)은 애니메이션 없음, 좁은 화면(도구 줄 줄바꿈, body `overflow-x: clip`), 스프링 폴더 빛남(`spring-pulse`, `spring-step`), reduced motion | R1~R7, R11 |
| src/gallery/index.html | 수정 | `color-scheme` meta, `.backdrop` 층, 머리글 구조(`.gallery-bar`, 로고 이미지, 검색 상자, `.gallery-tools`, `.select-box`), 새 폴더 버튼 글자 `새 폴더`, 패널 닫기 버튼 아이콘 | R2, R5, R8 |
| src/gallery/render.ts | 수정 | 버튼을 글자 없는 아이콘 버튼으로, `.card-actions` 막대에 모음(순서 그대로), 새 타일에 `--i` 등장 번호, 등장이 끝난 북마크·폴더 id를 기억해 다시 만들어도 `tile--shown`, `artHueOf` 사용 | R3, R4, R7 |
| src/gallery/gallery.ts | 수정 | 태그 줄 맨 앞 `전체`(`.tag-all`), 칩 안 `.tag-chip-name`·`.tag-chip-count`(글자 `#태그 수` 그대로), `전체` 누름·상태 갱신, 끌기 옵션 `spring`(그 폴더를 패널에 열기)·`springable`(패널에 이미 열린 폴더는 아님) | R6, R11 |
| src/gallery/fallback-art.ts | 수정 | `ART_HUES`(12색), `artHueOf` | R3 |
| scripts/icons.mjs | 수정 | 새 아이콘(남색 판, 빛 리본, 타일 줄, 흰 포커스 링; 32px 이하는 링 타일만) | R8 |
| src/icons/icon-16.png, icon-32.png, icon-48.png, icon-128.png | 수정 | 위 스크립트 결과 | R8 |
| scripts/screenshots.mjs | 수정 | 다크·라이트 두 장, 예시 태그 입력 | R9 |
| tests/unit/fallback-art.test.ts | 수정 | `artHueOf` 시험 | R3 |
| tests/e2e/fixtures.ts | 수정 | `reducedMotion: 'reduce'` | R7, R10 |
| tests/e2e/drag-sort.spec.ts | 수정 | 패널이 다시 그려진 뒤 끌기(기존 경합), 스프링 폴더 시험 3개(바깥 폴더 열고 패널에 놓기, 이미 열린 폴더는 빛나지 않음, 지나가기·가장자리는 안 열림, 패널 하위 폴더·경로 단계와 타일이 빠진 뒤 정상 끝남) | R10, R11 |
| tests/e2e/tags.spec.ts | 수정 | `전체` 버튼 상태·누름 | R6 |
| tests/e2e/theme.spec.ts | 생성 | 시스템 테마에 따른 라이트·다크 색과 `color-scheme`, 필터·검색 뒤(폴더 타일 포함) 등장 재생 없음, 360·320px 가로 넘침 없음(타일 떠오름 포함) | R1, R5, R7 |
| docs/DECISIONS.md | 수정 | "콘솔풍 UI와 테마 (024)" 절(스프링 폴더 포함) | - |
| docs/HANDOFF.md | 수정 | 024 상태, 3단계 남은 일, 시험 수(단위 253, 브라우저 91) | - |
| docs/STORE.md | 수정 | 스크린샷 두 장 | R9 |
| .workflow/PROJECT_CONTEXT.md | 수정 | 상태 줄, §17 스크린샷 명령 설명 | R9 |

## 설계와 달라진 점

없음.
