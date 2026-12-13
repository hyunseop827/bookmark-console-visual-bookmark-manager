# 078 DESIGN

## 요청

- (2절을 맡긴 첫 요청) "그냥 지금 2절에서 너가 준거 있잖아 이걸 한번 다 고쳐볼래? 다 고치고 나서 내가 뭘뭘 테스트해봐야하는지 말해봐 그런다음 아까 우리 문서에서 2절 내용 확인했다고 하고 내가 피드백하면서 방향성을 더 결정하는게 어떨까 / 그리고 나서 3절은 너가 그냥 서브에이전트 돌리면 되잖아"
- (곧이어 범위를 좁힌 요청) "잠만 지금 작업 멈춰 일단 / 2절에서 / 1. 태그 관리(M): 태그 이름 바꾸기·합치기·지우기와 전체 태그 보기. 지금은 북마크마다 하나씩만 고칠 수 있고, 대소문자만 다른 태그가 레일에 따로 나오며, 휠에는 4개씩만 보입니다. / 2. 보고 있는 페이지에 바로 태그 달기(M): 우클릭 "태그 달기…"로 달고, 북마크가 아니면 북마크도 만듭니다. 새 권한은 필요 없습니다. / 이거 두개 고칠껀데 / 태그관리ㅏ는 이런 느낌이면 좋겟어 / 태그만 모아보기 기능이 있어서 각 태그에 연결된 북마크나 폴더가 뭔지 바로바로 뜨면 좋겠고, 태그를 삭제, 이름 바꾸기가 있으면 좋겠어. / 태그만 모아보는것은 검색창 옆에 전체 보기, 북마크만 보기 (폴더에 있는게 다 따로 나옴), 폴더만 보기, 태그만 모아보기 이런게 있으면 좋겠거든 ? 지금 검색창 옆에있는데 굳이 이렇게말고.. 무슨 느낌인지 알겠어? 그래서 태그 보기 누르면 지금 우리 타일로 나오듯이 태그가 쫘르륵 나오면 좋겟고 가장 많이 쓰인 태그는 약간 크게해서 그 검색량 많으면 타이포그래픽처럼 크게 나오게 뭔 느낌인지 알아?? / 현재 페이지 탭에서 우클릭 -> 우리앱 이름 ->  북마크 추가, 혹은 특정 단축키를 누르면 바로 북마크되는데 이때 우리가 만든 폴더 혹은 태그를 바로 넣을 수 잇는 작은 창이 뜨면 좋겠어. / 이거 한번에 한 브랜치에서 작업해봐.."
- "그리고 아까 쓴 문서에서 2절 관련해서 몇번 브랜치에서 이부분 이렇게 작업함 적어놔"

## 목표

- 검색창 옆 보기 전환(전체·북마크·폴더·태그)으로 보고 싶은 것만 본다.
- 태그 보기:
  - 태그를 타일로 늘어놓고, 많이 쓴 태그를 크게 보인다.
  - 태그를 누르면 그 태그의 북마크와 폴더가 바로 보인다.
  - 태그 이름 바꾸기(합치기 포함)와 지우기는 모든 북마크에 한 번에 적용된다.
- 보고 있는 페이지를 우클릭 메뉴나 단축키로 바로 북마크하고, 작은 창에서 폴더와 태그를 바로 넣는다.
- 새 권한 없이, 북마크 3천 개에서도 빠르게 동작한다.
- 한 브랜치에서 세 단계를 차례로 한다: 1단계 태그 데이터, 2단계 보기·태그 보기, 3단계 빠른 추가.
- 이 작업은 ROADMAP 2절의 첫 두 줄만 한다. 2절의 나머지와 3절은 다음 작업이다.
- ROADMAP 2절 두 줄 아래에 078에서 한 방식을 적고, 다 만든 뒤 사용자가 손으로 확인할 목록을 준다. 사용자는 써 본 뒤 피드백으로 방향을 더 정한다.

## 완료 조건

### 태그 데이터와 관리 (1단계)
- R1 대소문자만 다른 태그(AI·ai)는 레일·태그 보기·제안에서 한 태그로 보인다.
  - 수는 두 철자가 붙은 북마크 수를 더한 값이다.
  - 이름은 더 많이 쓴 철자다.
  - 불러오기만으로는 저장된 철자가 바뀌지 않는다.
- R2 이름 바꾸기는 그 태그의 모든 철자를 모든 키에서 새 이름으로 바꾼다. 이 PC에 북마크가 없는 키도 바꾸고, 키 안에서 태그 자리는 그대로다.
- R3 새 이름이 다른 태그와 같으면(대소문자 무시) 두 태그가 하나가 된다.
  - 둘 다 붙은 키에는 하나만 남는다.
  - 어느 키의 태그 수도 늘지 않는다.
- R4 지우기는 그 태그의 모든 철자를 모든 키에서 떼고, 태그가 하나도 남지 않은 키는 없앤다.
- R5 바꾸기·합치기·지우기·되돌리기는 한 번에 storage.sync `set` 한 번으로 저장된다.
- R6 되돌리기는 그 뒤 다시 바뀌지 않은 키만 되돌린다.
- R7 빈 이름, 띄어쓰기·쉼표가 든 이름, 25자를 넘는 이름은 거절되고, 대화상자에 이유가 보인다.
- R8 태그 저장소가 아직 열리지 않았으면 바꾸기·지우기는 아무것도 바꾸지 않고 `notReady`를 돌려준다.

### 보기 전환 (2단계)
- R9 검색창 오른쪽에 [전체·북마크·폴더·태그] 전환이 있고, 검색창 안 범위 메뉴(`select#scope`)는 없다.
- R10 북마크 보기에서는 폴더 안 북마크까지 모든 북마크가 하나씩 따로 보이고, 폴더 타일은 없다.
- R11 폴더 보기에서는 모든 폴더만 따로 보인다.
- R12 북마크 보기 안에 [모두·태그 없음·중복] 거르기가 있고, 태그 없음과 중복은 지금처럼 동작한다.
- R13 ×와 Esc:
  - ×는 검색어만 지우고, 보기는 그대로 둔다.
  - 검색창에서 Esc를 누르면 먼저 검색어가 지워지고, 한 번 더 누르면 전체 보기로 돌아간다.
  - 강조 테두리와 ×는 검색어가 있을 때만 보인다.
- R14 전환은 radiogroup이다.
  - 방향키로 옮기며 고르고, 스크린리더가 이름과 선택 상태를 읽는다.
  - 721px 이상에서 검색창은 200px보다 좁아지지 않는다.
  - 폭이 좁으면 전환에 아이콘만 보이고, 이름은 aria-label·title로 남는다.
  - 720px 이하에서는 전환이 검색창 줄로 들어간다.

### 태그 보기 (2단계)
- R15 태그 보기에서 태그가 타일로 줄지어 보인다.
  - 붙은 북마크가 많은 태그일수록 글자가 크다(최대 5단계).
  - 모든 태그의 수가 같으면 모두 같은 크기다.
  - 검색으로 걸러도 크기는 바뀌지 않는다.
- R16 정렬은 많이 쓴 순과 이름순이 있다. 고른 정렬은 이 PC에 남고, 설정 초기화와 백업에 들어간다.
- R17 검색창에 친 글자가 이름에 든 태그만 보인다(대소문자와 `#`은 무시).
- R18 태그를 누르면 그 아래에 바로 다음이 보인다.
  - 머리글 '#태그 · 북마크 N개 · 폴더 M곳'.
  - 그 태그(대소문자 무시, 같은 태그만)가 붙은 북마크.
  - 그 북마크가 든 폴더 칩. 폴더 칩을 누르면 그 폴더 창이 열린다.
- R19 상세에서 이름 바꾸기와 지우기를 할 수 있다. 새 이름이 다른 태그 이름이면 합칠지 묻는다. 끝나면 8초 동안 되돌리기가 보인다.
- R20 다른 PC나 탭에서 태그가 바뀌면 태그 보기가 다시 그려지고, 열린 태그가 없어지면 상세가 닫힌다.
- R21 태그 편집기가 열려 있으면, 바꾸기·지우기는 편집이 저장되고 편집기가 닫힌 뒤에만 실행된다.
- R22 태그 타일 키보드와 읽기:
  - 방향키로 옮기고, Enter로 연다.
  - F2는 이름 바꾸기, Delete는 지우기, Esc는 상세 닫기다.
  - 스크린리더는 타일을 '#태그, 북마크 N개'로 읽고, 태그를 열면 결과를 알린다.
- R23 태그가 하나도 없으면 안내와 '태그 없는 북마크 보기' 단추가 보인다.
- R24 북마크 3천 개에서 다음 각각이 cards.spec의 3천 개 한도(5초) 안에 끝난다: 북마크 보기로 바꾸기, 태그 보기로 바꾸기, 태그 열기.

### 빠른 북마크 추가 (3단계)
- R25 우클릭 메뉴:
  - 웹 페이지(http·https)를 우클릭하면 '북마크 콘솔' 아래에 '북마크 추가…'와 기존 썸네일 캡처 항목이 있다.
  - 툴바 아이콘을 우클릭하면 '이 페이지 북마크 추가…'가 있다.
- R26 크롬 단축키 `quick-add`가 있고 처음 제안 키는 Alt+Shift+S다. 단축키 창에 지금 키 또는 '정해지지 않음'이 보인다.
- R27 메뉴나 단축키를 쓰면, 북마크가 아닌 페이지는 바로 북마크되고 배지 ✓가 보인다. 자리는 기본 폴더 끝이고, 이름은 탭 제목(없으면 주소)이다.
- R28 같은 페이지(normalizeUrl이 같음)의 북마크가 이미 있으면 새로 만들지 않고 그 북마크를 작은 창에 연다.
- R29 웹 페이지가 아니면 북마크하지 않고, 배지 !와 이유가 보인다.
- R30 그다음 작은 창이 뜬다(툴바 팝업, 안 되면 작은 브라우저 창). 창 모드에서 이미 열려 있으면 그 창을 새 북마크로 바꿔 앞으로 가져온다.
- R31 작은 창에서 바꿀 수 있는 것:
  - 이름.
  - 폴더: 지금 폴더, 최근 폴더, 나머지 순서로 보이고, 글자로 거를 수 있다.
  - 태그: 제안이 보인다.
  - 바꾼 것은 그때그때 저장되어 창이 닫혀도 남는다.
- R32 작은 창에서 고른 폴더가 다음 빠른 추가의 기본 폴더가 되고, 그 폴더가 없어졌으면 북마크바가 기본이다.
- R33 새로 만든 북마크는 '북마크 취소'로 지워지고, 그 창에서 붙인 태그도 처음 값으로 돌아간다.
- R34 Esc와 ⌘/Ctrl+Enter로 닫힌다. 한글 조합 중에 누른 Enter·Esc는 조합에만 쓰인다. 처음 포커스는 태그 칸이다.
- R35 열려 있는 갤러리는 다시 열지 않아도 새 북마크, 옮긴 폴더, 붙인 태그를 보인다.

### 공통
- R36 manifest의 permissions는 그대로다(activeTab, bookmarks, contextMenus, storage, unlimitedStorage).
- R37 새 화면 글은 모두 한국어와 영어가 있다. 라이트·다크·단색 테마와 스킨에서 기존 CSS 변수로 그려진다.
- R38 태그 문서 형식(v1)과 백업 형식(BACKUP_VERSION 1)은 그대로이고, 옛 백업 파일도 읽힌다.
- R39 docs/ROADMAP.md 2절의 첫 두 줄은 `[x]`와 작업 번호 078이고, 그 아래 메모에 078에서 한 방식이 최종 설계대로 적혀 있다.

## 설계와 이유

### 1단계: 태그 데이터와 관리 API

**대소문자 규칙**
- src/storage/metadata-store.ts에서 `tagKey(tag) = cleanTag(tag).toLowerCase()`를 내보낸다. `uniqueTags`(metadata-store.ts:75-86)도 이것을 쓴다.
- 묶기는 화면에서만 한다. 저장된 철자는 그대로 둔다.
- 이유:
  - 지금 레일은 글자 그대로 세고(gallery.ts:1305-1313) 제안만 대소문자를 접어서(1319-1328), AI와 ai가 따로 나온다.
  - 옛 데이터와 다른 PC를 저절로 바꾸지 않는다. 철자 통일은 사용자가 이름 바꾸기로 한다.
- `fold`(tags.ts)는 검색 전용으로 남긴다.

**새 src/gallery/tag-index.ts**
- `tagGroups(items, tagsOf)`: 한 번 돌며 `{key, name, spellings, count, bookmarkIds, folders:[{id, count}]}`를 만든다.
- `tagTier`, `sortGroups(groups, 'count'|'name')`, `matchesTagQuery`도 여기에 둔다.
- 보이는 이름은 가장 많이 쓴 철자다. 같으면 `TAG_TIE_LOCALE`(gallery.ts:111에서 옮김)로 비교한다.
- 수는 북마크마다 센다. 같은 페이지 북마크도 하나씩 세며, 지금 레일과 같다.

**gallery.ts 캐시**
- tagGroups 결과를 캐시 하나에 둔다.
- `onTagsChanged`(1570-1575, 편집 확인보다 먼저)와 `loadAndDraw`(510-538)에서 캐시를 버린다.
- 함께 쓰는 곳: 레일 `renderTagBar`(1340-1398), `moveAlongRail`(3107-3130, 지금은 키를 누를 때마다 다시 셈), 제안, 태그 보기.
- 칩과 타일은 `data-tag-key`로 찾는다.
- 이유: 가짜 북마크 3천 개(태그 평균 5.5개)에서 묶기가 4~5ms, 첫 회 25ms였다(태그 부분 설계에서 잰 값).

**parentId**
- `BookmarkItem`(bookmarks.ts:4-16)에 `parentId`를 더하고 `flattenBookmarks`(19-40)에서 채운다. 폴더 칩에 쓴다.

**저장소 API (metadata-store.ts)**
- `renameTag(from, to)`, `deleteTag(tag)`, `revertTagEdit(changes)`를 더한다.
- 결과는 `{ok: true, changes: {key, before, after}[]}` 또는 `{ok: false, reason: 'notReady'}`다.
- 바뀐 키를 dirty로 표시하고 `emitChange`와 `scheduleSave`를 한 번 부른다. 그러면 지금 debounce를 거쳐 `set` 한 번으로 저장된다(271-322).
- 바꾸기: 키 안의 그 자리에서 새 이름으로 바꾼 뒤 `normalizeTags`(89-91)로 앞의 것을 남긴다.
  - 합치기도 같은 길로 처리된다.
  - 수가 늘지 않으므로 MAX_TAGS(29)를 넘지 않는다.
- 이 PC에 북마크가 없는 키도 바꾼다. 이유: 남겨 두면 그 페이지를 북마크한 다른 PC에서 옛 이름이 다시 나타난다.
- 되돌리기는 지금 값이 `after`와 같은 키만 `before`로 돌린다. 이유: 그 사이 다른 PC나 탭에서 한 편집을 덮지 않는다.
- `isReady()`가 아니면 `notReady`를 돌려준다. 이유: 저장소가 열리기 전에는 `scheduleSave`가 저장하지 않는다(272).

**이름 확인**
- `parseTagName(text)`(tags.ts): `#`을 떼고 `cleanTag`를 거친 뒤 다음을 거절한다.
  - 빈 이름.
  - 구분자(`TAG_SEPARATOR`, 8)가 든 이름.
  - 25자를 넘는 이름(`isTooLong`).
- 오류 글은 `tags.tooLong`을 다시 쓴다.
- 이유: 태그 칸과 같은 규칙이다(009). 띄어쓰기가 든 옛 태그도 한 낱말로 바꿀 수 있다.

**allTags**
- `allTags`(136-144)는 손대지 않는다. ROADMAP 5절의 지울 목록에 그대로 둔다.

### 2단계: 보기 전환

**빼는 것과 더하는 것**
- 뺀다: `select#scope`(index.html:20), `.search-scope*`(gallery.css:762-795), 메뉴를 채우는 코드(gallery.ts:3356-3362).
- 더한다: 검색창 오른쪽에 `div#show-switch`.
  - role=radiogroup이고, 단추 4개에 roving tabindex를 쓴다.
  - 묶음 이름은 '보여 줄 것'/'Show'다.
  - 방향키 처리는 `radioStep`(palette.ts:23-38)을 쓴다. 맞으면 `radio`·`check`·`moveInGroup`(75-109)도 내보내 쓴다.
- 이유:
  - 사용자가 검색창 안 메뉴 말고 늘 보이는 전환을 원했다.
  - '보기'라는 말은 타일 크기 `#view`와 V '보기 바꾸기'와 헷갈려 쓰지 않는다.

**모양과 폭**
- 아이콘은 지금 mask 방식(gallery.css:568-580)으로 그린다. 폴더·태그는 있는 그림을 쓰고, 북마크 아이콘만 하나 더한다.
- 폭에 따라:
  - 넓으면 아이콘과 글.
  - 좁으면 아이콘만.
  - 720px 이하는 검색창 줄(gallery.css:4279-4318)에 넣는다.
- 경계(1100px 안팎)는 구현할 때 재서 정한다.

**scope와 각 보기**
- `Category`(rail.ts:12)에 'bookmarks'와 'tags'를 더하고, 지금처럼 `scope`(gallery.ts:228) 하나로 다룬다.
- scope가 'untagged'나 'duplicates'이면 전환에서는 '북마크'가 눌린 모양이다.
- 이유: 지금 render 갈래(gallery.ts:993-996)와 그 시험을 그대로 쓴다.
- 북마크: 검색 중에 그리는 길(gallery.ts:998)처럼 `renderCards(sorted(items))`에 `.cards--instant`(987)를 쓴다.
- 폴더: 지금 'folders'(993, `allFolders` 790-802).
- 전체: 지금 홈.

**거르기 칩**
- 태그 없음과 중복은 북마크 보기의 거르기 칩 `div#bookmark-filter` [모두·태그 없음·중복](radiogroup)으로 옮긴다.
- 중복 규칙 줄과 '모두 정리'는 그대로다.
- 이유: 사용자의 네 보기를 지키면서 기능을 빼지 않는다. 둘 다 북마크의 한 부분이다.

**기억, ×, Esc**
- 보기는 기억하지 않는다. 059처럼 늘 전체로 열린다.
- ×는 검색어만 지운다(`clearSearch` 1025-1029를 바꿈).
- Esc는 지금처럼 두 단계다: 검색어, 그다음 전체(3136-3143).
- 강조 테두리 `data-results`는 검색어가 있을 때만 보인다(`showScope` 1014-1022).
- 이유: 보기 전환이 밖에 보이므로, ×가 보기까지 바꾸면 놀란다.

**레일 칩과 끌기 안내**
- 레일 칩(`filterByChip` 2322-2339): 전체와 북마크(모두)에서는 그 보기 안에서 거른다. 다른 보기에서는 지금처럼 전체로 간다(2337 규칙을 넓힘).
- 끌기 안내 `#drag-hint`는 북마크 보기와 폴더 보기에서도 보인다. 평평한 목록이라 폴더 안으로만 옮길 수 있고, 지금 검색 결과와 같다.

### 2단계: 태그 보기

**화면 구성**
- section head 아래에 `ul#tag-cloud > li > button.tag-tile[data-tag-key]`를 둔다.
- 그 아래에 `section#tag-detail`(머리글과 폴더 칩)을 둔다.
- 북마크는 기존 `main#cards`에 보인다.
- 이유: 북마크 타일의 dock·편집·끌기·키보드를 그대로 쓴다.
- 레일 `nav#tag-bar`(index.html:81)는 구름과 겹치므로 숨긴다.

**타일**
- 카드와 같은 표면·모서리 변수를 쓰고, flex-wrap으로 줄짓는다. 이름과 수를 보인다.
- 이유: 사용자가 '지금 타일처럼'이라고 했다.

**크기 계산**
- m은 가장 작은 수, M은 가장 큰 수다. 거르기 전 전체 태그를 기준으로 한다.
- 단계 수 S = min(5, 1+ceil(log2(M/m))).
- 단계 = 1+round(ln(c/m)/ln(M/m)×(S−1)). M=m이면 모두 1단계다.
- 글자 크기는 15·18·22·28·36px 안팎이다. 큰 단계일수록 가늘게 쓰고, 5단계는 `--accent` 색이다.
- 이유:
  - 많이 쓴 태그는 몇 개뿐이고 나머지는 적게 쓰이는 분포라 로그가 맞다.
  - 태그가 적으면 단계도 적게 한다.
  - '약간 크게'에 맞춰, 큰 글자는 위의 몇 개 태그만 된다.

**도구**
- `#sort`(index.html:111) 자리에 `select#tag-sort`(많이 쓴 순·이름순)를 둔다.
- `#view`와 V는 다른 보기처럼 상세의 북마크 타일 크기만 바꾼다. 구름 크기는 쓰임새로만 정한다.
- `#new-folder`는 숨긴다.
- `gallery.tagSort`(localStorage)를 reset `SETTINGS_KEYS`(reset.ts:25-34)와 백업 설정(backup.ts:166-188, 343-377, 557-580)에 더한다.
- 이유:
  - 정렬은 매일 쓰는 사람에게 남겨 두는 편이 낫다.
  - BACKUP_VERSION 1은 모르는 칸을 무시하므로(343-377), 옛 파일과 새 파일이 서로 읽힌다.

**검색창**
- 태그 보기에서는 검색창이 태그 이름을 거른다(`matchesTagQuery`).
- 맞는 태그가 없으면 '‘…’ 태그가 없습니다'를 보인다.
- ↓를 누르면 첫 태그 타일로 간다(`searchToTiles` 3146-3157).

**상세**
- 머리글: '#이름 · 북마크 N개 · 폴더 M곳'과 [이름 바꾸기][지우기][닫기].
- 폴더 칩: '경로 · 수'. 누르면 `openFolder`(1213-1223)로 창이 열린다.
- 북마크바 바로 아래 북마크는 '맨 위'(`move.top`) 칩이고, 누르면 전체 보기로 간다. 북마크바는 창으로 열면 제목이 없다(renderFolderWindow 1156).
- 북마크는 같은 키로 묶인 것만 보인다.
- 상세가 열리면 구름은 최대 38vh 안팎에서 스크롤된다.

**이름 바꾸기·합치기·지우기**
- 이름 입력:
  - `askFolderName`(3164-3179)을 `askName({label, button, value, check})`로 넓힌다.
  - `#folder-name-dialog`(index.html:261-270)에 오류 줄을 더한다.
- 합치기 확인:
  - 새 이름이 다른 태그면 `confirmDelete(message, button)`로 '합치기'를 묻는다.
  - `confirmDelete`(2612-2619)는 단추 글을 받고, 닫힌 뒤 원래 글로 되돌린다.
  - 확인 글: '#a를 #b로 합칩니다. 북마크 N개에 붙고, 둘 다 붙은 M개는 하나만 남습니다'.
- 지우기 확인: 같은 확인 대화상자에 '태그 떼기' 단추로 묻는다. 확인 글: '#a를 북마크 N개에서 뗍니다'.
- 끝나면 `showStatus`(1595-1611)에 `common.undo`를 보이고, 누르면 `revertTagEdit`를 부른다.
- 이름을 바꾼 뒤에는 새 태그(합쳤으면 합친 태그)의 상세를 열어 둔다.
- 지운 뒤에는 상세를 닫고 다음 타일로 포커스를 옮긴다.

**편집 중, 동기화**
- 편집 중: `openEditor`처럼 `await editDone` 뒤에도 `editing`이면 하지 않는다(1983-1996).
  - 머리글 단추를 누르면 편집기가 blur로 먼저 닫히며 저장된다.
- 동기화: `onTagsChanged`가 캐시를 버리고 구름과 상세를 다시 그린다.
  - 열린 태그가 없어지면 상세를 닫고 상태 줄에 알린다.

**키보드와 읽기**
- 구름에서는 `tileTarget`(keyboard-nav.ts:22)으로 방향키를 처리한다. 맨 윗줄에서 ↑를 누르면 전환으로 간다.
- Enter·Space는 열기, F2는 이름 바꾸기, Delete는 지우기다(dock 키와 같음, dock.ts:63-80).
- Esc는 상세를 닫고 그 타일로 포커스를 돌린다.
- 타일에는 `aria-expanded`·`aria-controls`를 두고, 이름은 '#태그, 북마크 N개'다.
- 열 때 `announceResult`(1477)로 '#태그: 북마크 N개, 폴더 M곳'을 알린다.
- `rememberFocus`(1055-1104)가 `data-tag-key`를 기억한다.

**빈 상태와 폴더**
- 빈 상태: 안내와 '태그 없는 북마크 보기' 단추. 단추를 누르면 북마크 보기의 태그 없음으로 간다.
- 폴더 자체에는 태그를 붙이지 않는다. '폴더 M곳'은 그 태그가 붙은 북마크가 든 폴더다.
  - 이유: 057에서 폴더 태그를 사용자 결정으로 미뤘고, 이 방식은 저장 형식·따라 옮기기·독 화면을 바꾸지 않는다. 폴더 자체 태그(B)나 폴더 안 북마크에 한꺼번에 붙이기(C)는 사용자가 써 본 뒤 정한다.
- 레일 `#` 검색의 부분 일치(search.ts:43-49)는 그대로 둔다. 검색은 넓게 찾고, 관리는 정확하게 한다.

### 3단계: 빠른 북마크 추가

**메뉴**
- 새 src/background/menus.ts의 `registerMenus()`를 background.ts의 onInstalled(설치·업데이트 때)에서 부른다.
- `removeAll` 뒤 다음 항목을 만든다.
  - 부모 `console`: 제목은 `app.title`('북마크 콘솔'), contexts는 page, http·https 페이지만.
  - 그 아래 `quick-add` '북마크 추가…'.
  - 그 아래 기존 `capture-thumbnail`(id와 글은 그대로).
  - contexts action에 `quick-add-action` '이 페이지 북마크 추가…'.
- 이유:
  - 크롬은 한 확장의 최상위 항목이 둘 이상이면 긴 정식 이름 아래로 묶는다. 부모를 직접 만들어야 사용자 말대로 '앱 이름 → 북마크 추가'가 된다.
  - 탭 줄 우클릭 메뉴에는 확장이 항목을 넣을 수 없다.
- `registerCaptureMenu`(capture.ts:109-118)는 menus.ts로 옮긴다.

**크롬 단축키**
- manifest에 `commands.quick-add`를 더한다. 제안 키는 Alt+Shift+S(Mac ⌥⇧S), 설명은 `__MSG_quickAddCommand__`(_locales 두 언어)다.
- 이유:
  - ⌘/Ctrl+D는 크롬 키라 제안할 수 없다. S는 Save에서 따왔다.
  - 크롬 기본 키와 겹치지 않는다. 퀵 부분 설계가 Chromium 소스로 확인했다고 했지만 짐작으로 둔다.
- 제안 키는 4개 한도 중 2개를 쓰게 된다.

**워커 동작 (새 src/background/quick-add.ts)**
- open-gallery.ts:30-38처럼 요청을 줄 세워 하나씩 처리한다.
- `isCapturable`(capture.ts:27-35)로 웹 페이지만 받는다.
- `findPageBookmark(url)`: 먼저 `bookmarks.search({url})`로 찾고, 없으면 `getTree` 한 번으로 `normalizeUrl`을 비교한다(해시 없이).
- 찾으면 그 북마크를 쓴다. 없으면 기본 폴더 끝에 `bookmarks.create`로 만든다. 이름은 `trimBlank(title) || url`이다.
- 기본 폴더: storage.local `quickAddFolder`가 살아 있는 폴더면 그것, 아니면 `topLevel(tree).bar`(bookmarks.ts).
- 배지 코드(capture.ts:83-106)는 새 src/background/badge.ts로 빼서 같이 쓴다.
- 캡처의 `isBookmarked`(38-44, 북마크마다 차례로 해시)도 `findPageBookmark`로 바꾼다.
  - 같은 규칙이고, 3천 개에서 해시를 3천 번 하지 않아도 된다. 글은 그대로다.
- activeTab은 메뉴와 단축키가 그 탭에 주므로 새 권한이 없다.

**창 열기**
- 순서:
  1. `action.setPopup({tabId, popup: 'gallery/quick-add.html?id=…&new=1'})`
  2. `action.openPopup({windowId})`
  3. finally에서 `setPopup({tabId, popup: ''})`
- 팝업이 없거나 실패하면 `windows.create({type: 'popup', 380×560, 지금 창 오른쪽 위})`로 연다.
- 창 모드에서 이미 열려 있으면 `runtime.getContexts`로 찾아 새 주소로 바꾸고 앞으로 가져온다.
- 이유:
  - 크롬 ⌘D 말풍선과 비슷한 자리에 뜬다.
  - minimum_chrome_version이 116이라 openPopup(127 이상)이 없을 수 있다.

**작은 창 (새 src/gallery/quick-add.html·quick-add.ts)**
- scripts/build.mjs의 entryPoints에 더한다.
- 다시 쓰는 것: gallery.css, theme-boot, i18n, MetadataStore, urlKey, move-picker, tag-editor. 갤러리와 같은 언어·테마를 따르고 배경 그림은 쓰지 않는다.
- 머리: '북마크했습니다' 또는 '이미 북마크한 페이지입니다'와 주소(`displayHost`).
- 이름 칸: 바뀌면 `bookmarks.update`.
- 폴더:
  - `askMoveTarget`(gallery.ts:2652-2738)의 목록·거르기·키 처리를 move-picker.ts로 빼서 갤러리와 작은 창이 같이 쓴다.
  - `folderChoices`에 지금 폴더를 맨 앞에 표시와 함께 두는 선택지를 더한다.
  - 고르면 바로 `bookmarks.move`, `withRecent`, `quickAddFolder` 저장을 한다.
- 태그:
  - `startTagEdit`에 단독 모드를 더한다(card 없음, `lockCard` 없음, blur로 닫지 않음).
  - `save`는 태그가 바뀔 때마다 불리므로(tag-editor.ts:191), 그때 `store.setTags`와 `store.flush()`를 한다.
  - 제안은 첫 그림 뒤에 만든다. 모든 북마크 키를 Promise.all로 구해(gallery.ts:487-489처럼) `tagGroups`로 묶는다.
  - 저장소가 열리기 전에는 태그 칸을 잠근다.
- 단추:
  - '북마크 취소': 새로 만든 북마크에만 보인다. 누르면 북마크를 지우고 태그를 처음 값으로 돌린다.
  - '완료'.
- 키: ⌘/Ctrl+Enter는 완료, Esc는 닫기이고, 둘 다 flush를 기다린 뒤 닫는다. 한글 조합 중이면 무시한다. 처음 포커스는 태그 칸이다.
- 새 폴더 만들기는 넣지 않는다. 사용자 말은 '만든 폴더'였다.

**단축키 창과 메뉴 언어**
- 단축키 창: `openGalleryKey`(shortcuts-window.ts:34-41)를 `commandKey(name)`로 넓혀 두 줄(갤러리 열기, 이 페이지 북마크)을 보인다(index.html:293-320).
- 메뉴 글은 지금처럼 크롬 언어를 따른다. 워커는 갤러리 언어 설정을 읽지 못한다.
- onStartup 때 다시 등록하는 일은 이 작업에 넣지 않는다(ROADMAP 5절 다국어 마무리).

## 영향 범위

### 1단계
- 코드: src/storage/metadata-store.ts, src/gallery/tags.ts, src/gallery/tag-index.ts(새), src/gallery/bookmarks.ts, src/gallery/gallery.ts.
- 시험: tests/unit/metadata-store.test.ts, tags.test.ts, tag-index.test.ts(새), bookmarks.test.ts, tests/e2e/tags.spec.ts.

### 2단계
- 코드: src/gallery/index.html, rail.ts, gallery.ts, palette.ts, render.ts(필요할 때), messages.ts, gallery.css, reset.ts, backup.ts.
- 시험:
  - tests/unit/rail.test.ts, i18n.test.ts, palette.test.ts, backup.test.ts.
  - tests/e2e/fixtures.ts.
  - duplicates·edit-flow·home·tags.spec.ts(`#scope` 24곳).
  - search-scope.spec.ts를 show-switch.spec.ts로 옮김.
  - tag-view.spec.ts(새), top-bar.spec.ts, reset.spec.ts, cards.spec.ts.

### 3단계
- 코드:
  - src/manifest.json, src/_locales/ko·en/messages.json.
  - src/background.ts, src/background/menus.ts·quick-add.ts·badge.ts(새), src/background/capture.ts.
  - src/gallery/quick-add.html·quick-add.ts(새), tag-editor.ts, move-picker.ts, gallery.ts, messages.ts, gallery.css, shortcuts-window.ts, index.html.
  - scripts/build.mjs.
- 시험: tests/unit/manifest.test.ts, release.test.ts, move-picker.test.ts, quick-add.test.ts(새), tests/e2e/quick-add.spec.ts(새), capture.spec.ts, shortcuts.spec.ts.

### 데이터
- storage.sync 태그 문서: 내용만 바뀌고 형식은 그대로다.
- 새 키: storage.local `quickAddFolder`, localStorage `gallery.tagSort`.
- `gallery.recentFolders`는 작은 창도 쓴다.

### 문서
- docs/DECISIONS.md(078 절), docs/HANDOFF.md.
- .workflow/PROJECT_CONTEXT.md(8줄, §7.1 표, 141줄, 160줄).
- docs/ROADMAP.md(25-28줄).
- README.md(12-17, 50-56, 102-107, 140-146).
- docs/PRIVACY.md(11-16, 47-52).
- docs/STORE.md(36-49, 57-66, 81-85, 92-96).
- 화면 안 글: index.html:181(`reset.settingsNote`, messages.ts:203)과 단축키 창.

## R별 검증 방법
- R1: 단위(tag-index 묶기·이름 고르기, metadata-store 불러오기 뒤 set 없음) + e2e(tags.spec, 레일 칩 하나와 합한 수).
- R2-R6: 단위(metadata-store, FakeSyncArea의 `setCalls`·`remoteWrite`).
- R7: 단위(tags, parseTagName) + e2e(tag-view, 대화상자 오류 줄).
- R8: 단위(metadata-store).
- R9-R13: e2e(show-switch).
- R14: e2e(show-switch 키보드·aria, top-bar 폭별) + 손(VoiceOver).
- R15: 단위(tagTier 경계) + e2e(tag-view, 글자 크기 순서).
- R16: 단위(backup 설정) + e2e(tag-view 다시 열기, reset).
- R17-R19, R21-R23: e2e(tag-view).
- R20: e2e(tag-view, tags.spec.ts:66-76의 `remoteSet`으로 다른 PC 흉내).
- R24: e2e(cards.spec.ts:103-118 방식으로 3천 개) + 손(체감).
- R25: e2e(capture.spec처럼 `contextMenus.update`로 id 넷 확인) + 손(실제 우클릭).
- R26: 단위(manifest) + e2e(shortcuts, 가짜 명령 목록) + 손(chrome://extensions/shortcuts).
- R27-R29: 단위(quick-add 고르기 함수) + e2e(quick-add, `installModule`로 워커에서 직접 부르고 배지 확인).
- R30: e2e(여는 함수가 실패하면 작은 창으로 가는 길) + 손(툴바 팝업이 뜨는지).
- R31-R35: e2e(quick-add.html?id=…를 페이지로 열어 확인) + 손(바깥을 눌러 닫기).
- R36: 단위(manifest permissions).
- R37: 단위(i18n 두 언어 키) + 손(테마 셋, 스킨, 영어).
- R38: 단위(codec·backup 옛 파일, 지금 시험이 그대로 통과).
- R39: 다시 읽기(docs/ROADMAP.md 2절).
