# 084 FIXES

ISSUE-001~003은 9ecca34에서 고쳤다.

## ISSUE-001

- 수정: `docs/DECISIONS.md` 084 절의 마지막 줄을 시험이 보는 것(`data-i18n` 글)으로 좁히고, 속성 글과 HTML 글은 보지 않는다고 적었다. 시험을 넓히지 않은 까닭: 이 작업이 바꾼 글은 `data-i18n` 하나이고, 이 시험은 그것을 지키려고 더한 것이다.

## ISSUE-002

- 수정: `src/gallery/messages.ts`의 `welcome.privateAbout` 첫 문장을 '개발자 서버가 없습니다.' / 'There is no developer server.'로 바꿨다. 요청이 든 자리는 아니지만 고치려던 바로 그 안내라 함께 고치고, `DESIGN.md`의 R4와 설계, `docs/DECISIONS.md`의 084 절과 차례의 068 줄을 맞췄다.

## ISSUE-003

- 수정: `CHANGELOG.md`의 '태그와 썸네일' 뒤에 '(사진 제외)'를 넣었다.

## ISSUE-004

- 수정: `REVIEW.md`의 A 2차에 바로잡는 한 줄을 적었다(이전 차수는 고쳐 쓰지 않음). 기록 폴더 안 문서만 고쳤으므로 그 줄을 다시 읽어 확인했다.
