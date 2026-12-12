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

## A 2차

대상 커밋: c3f77f5 (리뷰: A)

요청: "로고가 너무 별론데" / 별로인 점: "유치하고 클립아트 같음, 색이 너무 많음, 모양이 복잡함, 앱 느낌이 안 남" / 방향: "섞어서 여러 방향"

무엇을 왜:
- 1차 열 안을 모두 지우고 새 열 안으로 바꿈: 미니멀 넷(M1~M4), 글로우 셋(G1~G3), 레트로 셋(R1~R3). 한 안에 바탕 + 색 하나(많아야 둘), 굵은 형태 하나, 타일·책갈피·콘솔 고르기 중 하나를 담음.
- R1은 8px 격자라 16px에서 1칸이 1px. R3 커서는 처음 그린 두 단이 받침대처럼 보여 세 단 삼각으로 고침.
- `README.md`(규칙·안별 생각·추천), `preview.html`·`preview.png`를 새 안에 맞춤.

실행한 확인:
- 다시 읽기: `design/logo-v2/README.md` 다시 읽음 → 파일 열 개가 `preview.html` 열 줄과 맞음
- diff: `git diff --stat 68b7113 c3f77f5` → 24개 파일(옛 SVG 10 삭제, 새 SVG 10, README·preview 둘, REVIEW)
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-v2/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 다시 찍어 눈으로 확인 → 열 안 모두 128~16px에서 그려짐
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only c3f77f5 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 3차

대상 커밋: 9b75a10 (리뷰: A)

요청: "개별론데 .. 다시해봐"

무엇을 왜:
- 2차의 열 안(납작한 도형 위주)을 모두 지우고, 컨셉 하나를 앱 아이콘 수준으로 다듬은 새 열 안으로 바꿈: 접은 타일, 펼친 갤러리, 펼친 책, 유리 층, 수평선, 오로라 책갈피, 유리 타일, 사이에 낀 리본, 해시 타일, 즉석 사진. 위쪽 반사광·그림자·깊이를 주고 색은 배경 그림의 오로라 한 벌과 흰색만.
- 처음 그린 접은 모서리(파일 아이콘처럼 보임)와 실크 리본(T자처럼 보임)은 접은 타일·펼친 책으로 바꾸고, 유리 타일은 빛 덩어리를 줄이고 유리를 진하게 고침.
- `README.md`(규칙·안별 생각·추천), `preview.html`·`preview.png`를 새 안에 맞춤.

실행한 확인:
- 다시 읽기: `design/logo-v2/README.md` 다시 읽음 → 파일 열 개가 `preview.html` 열 줄과 맞음
- diff: `git diff --stat c3f77f5 9b75a10` → 옛 SVG 10 삭제, 새 SVG 10, README·preview 둘, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-v2/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 다시 찍어 눈으로 확인 → 열 안 모두 128~16px에서 그려짐
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only 9b75a10 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 4차

대상 커밋: 9ab00a7 (리뷰: A)

요청: "걍 오로라 책갈피인데 저거 색만 좀 바꿔서 여러개 뽑아봐"

무엇을 왜:
- 06 오로라 책갈피의 모양은 그대로 두고 책갈피 그라데이션·바탕색만 바꾼 열두 벌을 `design/logo-v2/aurora-colors/`에 둠(오로라 원본, 노을, 심해, 라벤더, 안개 숲, 벚꽃, 금빛, 은빛, 네온, 성운, 얼음, 밝은 바탕). 앞의 열 안은 그대로 둠.
- 견줄 수 있게 `aurora-colors/preview.html`·`preview.png`, `design/logo-v2/README.md`에 절 하나를 더함.

실행한 확인:
- 다시 읽기: `design/logo-v2/README.md` 새 절 다시 읽음 → 이름 열두 개가 파일·`preview.html`과 맞음
- diff: `git diff --stat 9b75a10 9ab00a7` → SVG 12, preview 둘, README, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-v2/aurora-colors/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 찍어 눈으로 확인 → 열두 벌 모두 128~16px에서 그려짐
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only 9ab00a7 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 5차

대상 커밋: a539b1b (리뷰: A)

요청: "개별론데 이거 굳이 약간 글로잉으로 가야대 ?? 그냥 카카오톡이나 레딧 처럼 그런 효과없이 안될까? 뭔가 북마크를 나타내고 이걸 관리하기 쉬운 프로그램인 걸 좀 나타내는 시안 더 뽑아"

무엇을 왜:
- 빛·그림자·그라데이션 없는 단색 시안 열두 개를 `design/logo-flat/`에 새로 둠(앞의 시안은 그대로). 단색 바탕 + 흰(또는 검은) 기호 하나, 모두 책갈피에 관리 쉬움(체크·타일·폴더·목록·더하기·태그·끌기 등)을 한 가지씩 더함. 카카오톡·레딧 로고 모양은 빌리지 않음.
- 견줄 수 있게 `preview.html`·`preview.png`, 안별 생각과 추천을 `README.md`에 둠.

실행한 확인:
- 다시 읽기: `design/logo-flat/README.md` 다시 읽음 → 표의 파일 열두 개가 폴더의 SVG·`preview.html`과 맞음
- diff: `git diff --stat 9ab00a7 a539b1b` → SVG 12, preview 둘, README, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-flat/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 찍어 눈으로 확인 → 열두 안 모두 128~16px에서 그려짐, 효과 없음
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only a539b1b HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 6차

대상 커밋: 90de11e (리뷰: A)

요청: "개별론데.. 더뽑아봐"

무엇을 왜:
- 취향의 계열을 찾으려고 효과 없는 시안을 네 계열 × 세 안으로 `design/logo-flat/round2/`에 더함: 글자형(타일 b, 책갈피 B, 쌓은 B), 도형형(두 톤 리본, 겹친 타일, 홈 파인 원), 캐릭터형(고양이, 웃는, 외눈 책갈피), 선 아이콘형(선 책갈피, 선 타일, 선 폴더). 앞의 시안은 그대로 둠.
- 처음 그린 겹친 타일은 앞 타일 아래 모양이 어긋나 홈 위치를 고침.
- 견줄 수 있게 `preview.html`·`preview.png`, 안별 생각을 `README.md`에 둠.

실행한 확인:
- 다시 읽기: `design/logo-flat/round2/README.md` 다시 읽음 → 표의 파일 열두 개가 폴더의 SVG·`preview.html`과 맞음
- diff: `git diff --stat a539b1b 90de11e` → SVG 12, preview 둘, README, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-flat/round2/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 찍어 눈으로 확인 → 열두 안 모두 128~16px에서 그려짐, 효과 없음
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only 90de11e HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 7차

대상 커밋: 83ef566 (리뷰: A)

요청: "ㅋㅋㅋ 너무 별론데, 좀 원하는건 그냥 아이폰 아이콘 느낌? 약간.. 직관 적이고 북마크를 관리한다는 점이 보이면 좋겠음"

무엇을 왜:
- 아이폰 기본 앱 아이콘풍 시안 열두 개를 `design/logo-ios/`에 더함(앞의 시안은 그대로): 북마크 목록, 책갈피 목록, 폴더 리본, 썸네일 격자, 펼친 카드, 카드 묶음, 책갈피 꽂힌 쪽, 정리 완료, 북마크 찾기, 태그, 북마크 서재, 브라우저 북마크. 은은한 위아래 그라데이션 바탕 + 흰 기호, iOS 기본색만, 빛·그림자 없음. 모두 책갈피에 관리 요소 하나.
- 처음 그린 찾기·정리 완료는 돋보기·배지 테두리 색이 바탕과 어긋나 바탕 그라데이션을 같은 좌표로 쓰게 고침.
- 견줄 수 있게 `preview.html`·`preview.png`, 안별 생각과 추천을 `README.md`에 둠.

실행한 확인:
- 다시 읽기: `design/logo-ios/README.md` 다시 읽음 → 표의 파일 열두 개가 폴더의 SVG·`preview.html`과 맞음
- diff: `git diff --stat 90de11e 83ef566` → SVG 12, preview 둘, README, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-ios/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 찍어 눈으로 확인 → 열두 안 모두 128~16px에서 그려짐
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only 83ef566 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## A 8차

대상 커밋: aa8c456 (리뷰: A)

요청: "08 낫배드인데 색, 오로라 이런거 조합으로 여러개 뽑아봐"

무엇을 왜:
- `design/logo-ios/08-check-badge.svg`의 모양은 그대로 두고 바탕(아이폰 기본색·오로라 그라데이션)과 체크 색만 바꾼 열두 벌을 `design/logo-ios/check-colors/`에 둠: 초록(원본), 민트→파랑, 파랑→보라, 보라→분홍, 오로라, 밤 오로라(어두운 바탕에 오로라 책갈피), 노을, 바다, 남색, 파랑, 산호, 민트→초록. 빛나는 효과 없음.
- 견줄 수 있게 `check-colors/preview.html`·`preview.png`, `design/logo-ios/README.md`에 절 하나를 더함.

실행한 확인:
- 다시 읽기: `design/logo-ios/README.md` 새 절 다시 읽음 → 이름 열두 개가 파일·`preview.html`과 맞음
- diff: `git diff --stat 83ef566 aa8c456` → SVG 12, preview 둘, README, REVIEW
- 빌드·시험: 없음(코드 변경 없음)
- 경계 값: `xmllint --noout design/logo-ios/check-colors/*.svg` → 모두 ok. headless Chromium으로 `preview.png`를 찍어 눈으로 확인 → 열두 벌 모두 128~16px에서 그려짐, 배지 테두리가 바탕과 이어짐
- 실행·검증 명령: 없음(바뀐 명령 없음)

찾은 문제: 없음
A 확인: `git diff --name-only aa8c456 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: aa8c456

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
