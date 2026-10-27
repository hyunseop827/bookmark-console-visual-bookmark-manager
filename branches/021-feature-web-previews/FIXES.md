# 021 FIXES

## ISSUE-001

- 수정: `src/gallery/web-previews.ts`의 태그 정규식을 `PREVIEW_TAG`(`/<(?:meta|link)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi`)로 바꿨다. 따옴표로 묶은 값 안의 `>`는 태그 끝으로 보지 않는다.
- 시험: 단위 시험 "keeps \">\" inside a quoted value as part of it"(F2 입력 → `https://a.example/x.png?a%3Eb`)
- 문서: DESIGN.md 설계와 이유에 반영했다.
- 커밋: f22de8e

## ISSUE-002

- 수정: 설계에 없던 오류 처리를 DESIGN.md R1·R7에 적고, 코드를 그에 맞췄다(`src/gallery/gallery.ts` togglePreviews).
  - 권한 호출 오류: `웹 미리보기를 바꾸지 못했습니다: <오류>`, 상태는 바꾸지 않음
  - 크롬이 권한을 돌려받지 않음(`remove`가 false): 켜진 채 `웹 미리보기 권한을 돌려주지 못했습니다.`
- 시험: e2e "a permission call that fails, or access Chrome keeps, is said and changes nothing"
- 커밋: f22de8e

## ISSUE-003

- 수정: 기록 폴더 문서만 고쳤다(다시 읽어 R4 저장 형식과 영향 범위가 실제와 맞음을 확인).
  - DESIGN.md R4의 저장 형식에 `e: 요청 실패일 때만 1`을 적었다.
  - 영향 범위에서 `gallery.css`를 빼고, 버튼이 `.new-folder` 모양을 쓴다고 적었다.
  - IMPLEMENTATION.md "설계와 달라진 점"에 그 차이를 적었다.
- 커밋: f22de8e

## ISSUE-004

- 수정: `NOT_MARKUP`으로 HTML 파서처럼 태그가 아닌 글을 건너뛴다. 대상은 주석과 `<script>`·`<style>`·`<title>`·`<textarea>` 안이고, 닫히지 않았으면 페이지 끝까지다.
- 시험: 단위 시험 "skips text that is not markup…"(F3·F7·F13 입력 → undefined)
- 문서: DESIGN.md에 반영했다.
- 커밋: f22de8e

## ISSUE-005

- 반박: `docs/HANDOFF.md`에 병합·push를 미리 적는 것은 이 프로젝트에서 이어 온 방식이다.
  - 017 작업 브랜치의 커밋 `108acfb`(병합 전)도 이미 "작업 001~017은 `main`에 병합·push됨"이라고 적었다(`git show 108acfb:docs/HANDOFF.md` 3행).
  - 병합은 `--no-ff`로 작업 브랜치를 그대로 들이므로, 병합 뒤 상태를 담으려면 작업 브랜치에서 미리 적어야 한다.
  - 018·019 리뷰도 같은 관례로 보고 문제 삼지 않았다(018 A 1차, 019 A 1차 기록).
  - 이 작업은 최종 확인 뒤 바로 병합되므로 병합 뒤에는 사실과 맞는다.
- 권고의 반박이므로 철회로 받아들인다.

## ISSUE-006

- 수정: `src/gallery/web-previews.ts`의 정규식 두 개(`NOT_MARKUP`, `PREVIEW_TAG`)를 한 번 훑는 시작 태그 스캐너 `startTags`로 바꿨다.
  - 속성 값은 태그 안에서 따옴표 규칙대로 읽으므로, 값 안의 `<title>`·`<script>`·`<!--`는 글이다.
  - 텍스트 요소(script·style·title·textarea)는 이름이 정확히 같을 때만 그 내용을 건너뛰므로, `<title-x>`는 해당하지 않는다.
- 시험: 단위 시험 "reads \"<\" inside attribute values as text, and tells custom elements from text elements"(리뷰의 실패 입력 네 줄과 `<title-x>`, 대소문자 끝 태그, 스크립트 안 `</scr"+"ipt>`)
- 문서: DESIGN.md 설계와 이유, DECISIONS.md에 반영했다.
- 커밋: 1e46585

## ISSUE-007

- 수정: 같은 스캐너가 따옴표 없는 값을 공백이나 `>`까지 읽으므로, 그 안의 `'`·`"`는 값의 일부다.
- 시험: 단위 시험 "keeps quotes inside an unquoted value as part of it"(`/it's.png`)
- 커밋: 1e46585

## ISSUE-008

- 수정: 스캐너는 각 글자를 정해진 횟수만 읽는다(되돌아가며 다시 맞춰 보지 않음). 닫히지 않은 따옴표·주석·텍스트 요소는 페이지 끝에서 멈춘다.
- 시험: 단위 시험 "reads a broken page of a megabyte quickly"(1MB 안팎의 `<meta `·`<meta content="`·`<title>`·`<!--`·`<a b=c ` 반복이 각각 1초 안에 끝남)
- 커밋: 1e46585

## ISSUE-009

- 수정: `src/gallery/web-previews.ts` `startTags`의 주석 분기에서 `<!--` 바로 뒤가 `>`나 `->`이면 그 자리에서 끝나는 빈 주석으로 본다. 그 밖은 지금처럼 다음 `-->`(없으면 페이지 끝)까지 건너뛴다.
- 시험: 단위 시험 "ends the empty comments \"<!-->\" and \"<!--->\" right there"(두 입력 → `https://site.example/img.png`, `<!---- x -->` 뒤는 찾고, `<!-- -> … -->` 안은 무시)
- 문서: DESIGN.md 설계와 이유에 반영했다.
- 커밋: 1bdf073

## ISSUE-010

- 수정: `src/gallery/web-previews.ts` `startTags`의 주석 분기가 빈 주석이 아니면 처음 나오는 `-->`나 `--!>` 가운데 앞선 것에서 주석을 끝낸다.
- 시험: 단위 시험 "ends a comment at \"--!>\" too, whichever end comes first"
  - `<!-- x --!>`+M → img
  - 두 끝이 섞인 경우 → 앞선 끝 기준
  - `-!>`는 끝이 아님
- 문서: DESIGN.md 설계와 이유에 반영했다.
- 커밋: 360e4a0

## ISSUE-011

- 수정: `src/gallery/web-previews.ts` `startTags`의 `find`가 찾을 글마다 마지막으로 찾은 자리(없으면 페이지 끝)를 기억한다.
  - 다음 찾기가 그 자리보다 앞에서 시작하면 다시 찾지 않고 그 자리를 돌려준다. 찾기는 앞으로만 나아가므로 결과는 같다.
  - 그래서 페이지에 없는 `--!>`(또는 `-->`)를 주석마다 끝까지 다시 찾지 않는다. 주석 끝·따옴표·`>` 찾기가 모두 페이지 길이에 비례한다.
- 시험: 단위 시험 "reads a broken page of a megabyte quickly"에 입력 셋을 더했다(각각 1초 안).
  - `<!-- c -->` 10만 개
  - `<!-- c --!>` 9만 개
  - 닫힌 따옴표 값 11만 개 뒤 닫히지 않은 따옴표
- 문서: DESIGN.md 설계와 이유에 반영했다.
- 커밋: 0fe0c7c
