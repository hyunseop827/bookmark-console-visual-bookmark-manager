# 058 로고 시안
상태: 병합 가능

## A 1차

대상 커밋: efdf837 (리뷰: A)

요청: "9. 뭔가 이미지 로고를 좀 뽑아보세요.. 앱의 특징이 뭘지 고민 후 시안을 뽑아보세요." / "모든 작업 알아서 진행 후 리뷰, 검증, 고치기 등 최종 완료 후 병합 -> 이후 메인에 올리세요."

무엇을 왜:
- 앱의 특징(썸네일 타일이 펼쳐짐, `#` 태그, 폴더, 레트로 콘솔 홈의 몽환적 분위기·고른 타일의 링)에서 다섯 안을 SVG로 그림: A 펼침, B 책갈피 타일, C 오로라 책갈피, D 해시 그리드, E 크로스(`design/logo/logo-*.svg`). 외부 글꼴·그림 없이 도형·그라데이션만, PlayStation 자산·이름 없음(프로젝트 원칙 §4).
- 크기별(128·48·32·16px)·바탕별(어두움·밝은 크롬 툴바)로 견줄 수 있게 `preview.html`과 그 화면 `preview.png`를 둠.
- `README.md`에 특징, 안별 생각·좋은 점·아쉬운 점, 추천(B + A의 링, 16px 가독성), 고른 뒤 `scripts/icons.mjs`로 `src/icons/`를 다시 그린다는 다음 단계를 적음. 시안만 두고 실제 아이콘은 바꾸지 않음(고르는 것은 사용자 몫).
- `design/console-ui/`는 건드리지 않음. `docs/HANDOFF.md`(058 반영, 다음 번호 059)·`.workflow/PROJECT_CONTEXT.md` 상태 줄을 맞춤.
- 소스·시험·스크립트를 바꾸지 않아 단독 트랙.

실행한 확인:
- 다시 읽기: `design/logo/README.md`, `preview.html` 다시 읽음 → 파일 이름·안 이름·추천이 서로 맞음
- diff: `git diff main...efdf837 --stat` → 11개 파일(design/logo 8개, HANDOFF, PROJECT_CONTEXT, REVIEW), `git diff main...efdf837 -- docs .workflow design/logo/README.md` → 내용 읽음. `git diff --name-only main...efdf837 | grep -E "^(src|tests|scripts)/"` → 없음(종료 1)
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo/*.svg` → 다섯 개 모두 ok. 커밋된 SVG·`preview.html`을 새 폴더에 복사해 `node logo-shot.mjs`(headless Chromium)로 다시 그림 → `cmp`로 커밋된 `preview.png`와 같음(preview-identical)
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only efdf837 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: efdf837

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
