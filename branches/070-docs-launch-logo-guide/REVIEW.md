# 070 로고 시안 2차와 웹스토어 등록 안내
상태: 병합 가능

## A 1차

대상 커밋: 68b7113 (리뷰: A)

요청: "크롬 북마크 출시를 위한 작업을 하고 싶은데. 1. 로고 시안 뽑아주기. (약 10개.) 2. 크롬 확장자 프로그램 등록을 위한 과정 설명 및 내가 따라갈 수 있게 설명"

무엇을 왜:
- 058 다섯 안과 겹치지 않게 구조부터 새로 짠 열 안을 SVG로 그림(`design/logo-v2/01~10-*.svg`): 타일 책갈피, 카트리지, 타일 B, 후광 타일, 계단 펼침, 꼬리표, 달빛 책갈피, 타일 큐브, 폴더 속 타일, 별자리. 도형·그라데이션만, 실제 상표 자산 없음(§4).
- 크기별(128·48·32·16)·바탕별 비교용 `preview.html`과 그 화면 `preview.png`, 안별 생각·장단점·추천을 `README.md`에 둠. 실제 아이콘은 바꾸지 않음(고르는 것은 사용자 몫).
- 등록 과정을 처음 하는 사람이 따라 하도록 `docs/PUBLISH_GUIDE.md`(계정·2단계 인증·판매자 여부·파일 준비·개인정보처리방침 주소·탭별 입력·비공개 먼저 배포·검토·업데이트). 붙여 넣을 문안은 기존 `docs/STORE.md`를 가리킴.
- `docs/HANDOFF.md`(070 반영, 다음 071)·`.workflow/PROJECT_CONTEXT.md` 상태 줄을 맞춤. 소스·시험·스크립트를 바꾸지 않아 단독 트랙.

실행한 확인:
- 다시 읽기: `design/logo-v2/README.md`, `docs/PUBLISH_GUIDE.md` 다시 읽음 → 파일 이름 열 개·안 이름이 `preview.html`과 맞음, 안내의 명령이 "실행·검증 명령" 절(`npm run package`·`screenshots`·`icons`·`check`)과 맞음
- diff: `git diff main...68b7113 --stat` → 17개 파일, HANDOFF·PROJECT_CONTEXT 줄 바뀜 읽음. `git diff --name-only main...68b7113 | grep -E '^(src|tests|scripts)/'` → 없음(종료 1)
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-v2/*.svg` → 열 개 모두 ok. headless Chromium으로 `preview.html`을 찍어 `preview.png`를 만들고 눈으로 확인 → 열 안 모두 그려짐, 16px까지 보임
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only 68b7113 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: 68b7113

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
