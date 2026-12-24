# 프로젝트 설명

- 프로젝트: chrome-extension-project

# PROJECT_CONTEXT — Bookmark Console(북마크 콘솔) 크롬 확장

> 상태: 첫 출시(0.1.0)를 2026-12-24에 웹스토어에 올렸다. 기능은 §15의 4단계까지 만들었고, 심사와 게시의 지금 상태와 남은 일은 `docs/ROADMAP.md` 맨 위에 있다.
> 지금 제품: 툴바 아이콘이나 단축키로 북마크 전용 탭을 열어 북마크와 폴더를 타일이나 목록으로 보인다. 볼 것(전체·북마크·폴더·태그)을 고르고, 검색창 하나로 찾고, 폴더는 따로 뜨는 창으로 열고, 고른 타일은 오른쪽 독에서 다룬다. 태그, 썸네일(미리보기·이미지 주소·사진·페이지 화면·글자와 색), 폴더 꾸미기, 중복 정리, 마지막에 한 일 되돌리기, 보이는 북마크 모두 열기와 유튜브로 이어 보기, 보고 있는 페이지 바로 북마크, 저장 공간 보기와 정리, 백업과 초기화가 있다.
> 어디에 무엇이 있나: 코드 지도·지킬 것·함정은 `docs/HANDOFF.md`, 정한 것과 이유는 `docs/DECISIONS.md`(작업 번호순), 쓰는 사람이 알아챌 변경은 `CHANGELOG.md`, 작업마다의 기록은 `branches/<번호>-…/`.
> 작업이 끝나도 여기에 번호를 더하지 않는다. 이 문서의 사실이 바뀔 때만 고친다.

---

## 1. 한 줄 요약

크롬 북마크를 **전용 탭**에서 썸네일 카드(타일)로 "촤르르" 펼쳐 보여주는 크롬 확장(Manifest V3)이다.
카드마다 이름·썸네일·태그를 관리하고, 태그로 검색해 재생목록처럼 모아 볼 수 있다.

- UI는 레트로 콘솔(PS2/PS3 메뉴) 같은 몽환적인 감성으로 만든다.
- 외부 서버 없이 크롬 동기화만으로 여러 PC에서 태그·썸네일 주소·폴더 꾸미기를 동기화한다(사진과 화면 설정은 그 PC에만 있다, §7.1).
- 크롬 웹스토어에 공개하고 홍보할 예정이다.

## 2. 문제 정의

- 크롬 북마크가 너무 많은데, 텍스트 목록이라 썸네일이 없어서 찾기 어렵다.
- 유튜브 영상·재생목록을 장르/주제별(예: 힙합)로 모아 보기 어렵다.
- 크롬 북마크에는 태그 기능이 없다.

## 3. 요구사항 (사용자 확정)

### 3.1 보기
- 확장 아이콘(진입점)을 누르면 **북마크 전용 탭이 따로 하나 열린다.** 전체 북마크가 타일/카드 형태로 쫙 펼쳐진다.
- 새 탭 페이지(New Tab)는 덮어쓰지 않는다.
- 레이아웃을 사용자가 설정할 수 있다. 정한 것과 하지 않은 것은 §11에 있다.

### 3.2 카드별 관리
1. **이름 바꾸기**
2. **썸네일 바꾸기**
   - (a) 웹 기본 미리보기
   - (b) 유튜브는 영상 썸네일
   - (c) 사용자 지정 사진 업로드
   - 나중에 더함: 이미지 주소(020), 보고 있는 페이지 화면(037), 직접 넣은 글자와 색(063). 폴더도 썸네일·색·모양을 고른다(057, 064~074)
3. **태그 붙이기**

### 3.3 태그 검색
- 태그로 검색하고 필터링한다.
- 예: "힙합"을 검색하면 힙합 태그를 단 항목이 재생목록처럼 전부 뜬다.

### 3.4 UI 감성
- PS2/PS3 메뉴처럼 카드가 "촤르르" 순차로 등장한다.
- 전체적으로 몽환적인 분위기를 낸다.

### 3.5 동기화 / 의존성
- 크롬을 여러 PC에서 쓰므로 **PC 간 동기화가 필수**다.
- **외부 서버·외부 서비스에 의존하지 않는다.** 사용자의 크롬/구글 계정 동기화만 사용한다.

### 3.6 배포
- 크롬 웹스토어에 공개하고 홍보할 예정이다.

## 4. 작업 원칙 (협업자/AI 어시스턴트용)

- 외부 서버, 분석·추적 코드, 서드파티 백엔드를 추가하지 않는다.
- 새 권한을 추가할 때는 이유와 설치 경고에 주는 영향을 기록한다.
- `chrome.storage.sync` 쓰기는 반드시 모아서(debounce/배치) 처리한다. 쓰기 횟수 한도가 있다(§7).
- PlayStation / PS2 / PS3 명칭·로고·효과음·배경 자산은 사용하지 않는다. "레트로 콘솔 감성"으로 오마주하되 디자인은 오리지널로 만든다.
- 화면 글은 한국어와 영어를 함께 낸다(053). 새 글은 `src/gallery/messages.ts`에 ko·en을 같이 더한다. 크롬 언어가 한국어면 한국어, 그 밖에는 영어로 시작한다.

## 5. 시장 조사 요약 (2026-10 기준)

**결론:** "크롬 북마크 그대로 + 썸네일 타일 + 태그 + 전용 탭"을 한 번에 하는 확장은 찾지 못했다. 콘솔 감성 UI까지 더하면 차별점이 충분하다.

| 분류 | 예시 | 한계 |
|---|---|---|
| 새 탭 덮어쓰기형 타일 | Visual Bookmarks(k-ivan, 20K+ 사용자, GitHub 소스 공개), StartGrid, Signpost, TabGrid(자유 배치·타일 크기 5종·열/행/간격 조절) | 새 탭을 점유하고 태그가 없음. TabGrid는 크롬 북마크를 import해서 따로 관리함 |
| 전용 탭/대시보드형 | Bookmark Dashboard(1K+, 폴더 단위 위젯, 부분 유료), Gridmarks(MIT 오픈소스, 그리드/리스트), TabNest(자체 저장소), Bookmarks New Tab Page(아이콘으로도 열림) | 북마크 단위 썸네일 + 태그 조합이 없음 |
| 썸네일 + 태그 | Raindrop.io(그리드/메이슨리 보기, 태그), BookmarkAI(유튜브 전용, AI 자동 태그) | 크롬 북마크가 아닌 별도 서비스 |
| 크롬 북마크 + 유튜브 썸네일 | Bookmark Manager Youtube | 태그 없음, 사용자 극소 |
| 크롬 북마크 + 태그 | Tag Bookmarks(~1K), Bookmark Tags(2K+, 제목에 `#태그` 삽입 방식) | 썸네일 없음 |
| 과거 유사 사례(중단) | Dewey(태그+스크린샷, 2014), MindSky(썸네일·태그·폴더 내 유튜브 연속재생) | 서비스 종료 |
| 크롬 기본 기능 | 사이드 패널 북마크 "시각적 보기" | 썸네일이 붙은 리스트일 뿐, 타일·태그 없음 |

## 6. 기술 타당성 체크 결과

| 기능 | 가능 | 구현 메모 |
|---|---|---|
| 전용 탭에 카드로 표시 | ✅ | `chrome.bookmarks.getTree()`로 전체 로드. `action.onClicked`에서 `tabs.create` 호출 |
| 이름 바꾸기 | ✅ | `chrome.bookmarks.update(id, { title })`. 크롬 북마크 자체가 바뀌므로 자동 동기화됨 |
| 썸네일: 유튜브 영상 | ✅ | `https://i.ytimg.com/vi/<VIDEO_ID>/hqdefault.jpg`. 표시만 하므로 권한은 필요 없음. 061부터 미리보기를 켰을 때만 보임 |
| 썸네일: 유튜브 재생목록 | ✅ | `https://www.youtube.com/oembed?url=<재생목록 URL>&format=json`의 `thumbnail_url` 사용. 061부터 미리보기를 켰을 때만 |
| 썸네일: 웹 미리보기 | ✅ (권한 필요) | 페이지 HTML의 `og:image`/`twitter:image`를 파싱. 해당 사이트 host 권한 필요 |
| 썸네일: 내 사진·페이지 화면 캡처(037) | ⚠️ | 로컬 저장은 가능하지만 PC 간 동기화는 불가(§7) |
| 태그 + 태그 검색 | ✅ | 크롬 북마크에 태그 필드가 없으므로 확장 저장소에 별도 저장 |
| 레이아웃 설정 | ✅ | 이 PC의 `localStorage`에 저장(031). PC 간 공유는 `docs/ROADMAP.md` 6절 |
| 콘솔풍 몽환 UI | ✅ | 확장 페이지는 일반 웹페이지라 CSS 애니메이션과 키보드 내비게이션이 됨(효과음은 넣지 않음, 035) |

## 7. 데이터·동기화 설계

### 7.1 저장 위치

| 데이터 | 저장소 | 동기화 |
|---|---|---|
| 북마크 제목 / URL / 폴더 | 크롬 북마크 (`chrome.bookmarks`) | 크롬 북마크 동기화 |
| 태그(`m`, `c0`…), 북마크 썸네일(`th.<URL 키>`: 이미지 주소, 또는 글자와 색), 폴더 색 `fc`·모양 `fs`·글자나 이미지 주소 `fl.<폴더 키>` | `chrome.storage.sync` | 크롬 계정으로 PC 간 동기화 |
| 미리보기 캐시(웹 `og:<URL 키>`, 재생목록 `ytpl:<ID>`), 이름이 바뀌거나 옮겨진 폴더로 꾸미기를 따라 옮기는 기록(`folderColorIds`·`folderLookIds`·`folderShapeIds`), 빠른 북마크 추가의 기본 폴더(`quickAddFolder`, 078)와 작은 창이 마지막으로 고른 북마크와 그 폴더, 고른 시각(`quickAddChoice`, 079), 업데이트를 알릴 때까지 그 버전(`updatedTo`, 080) | `chrome.storage.local` | PC별 |
| 고른 사진과 캡처한 화면(줄인 WebP. 북마크는 URL 키, 폴더는 `f:<이 PC 폴더 번호>`) | IndexedDB `bookmark-gallery`/`photos` + `unlimitedStorage` | 동기화 안 됨(백업 파일로 옮김, 073) |
| 화면 설정(`gallery.`으로 시작: `view`·`folderViews`·`sort`·`tagSort`·`theme`·`backdrop`·`shortcuts`·`language`), 폴더 창 자리(`folderWindow`), 최근 고른 폴더(`recentFolders`), 단축키 안내 표시(`shortcutHint`) | 확장 페이지의 `localStorage` | PC별 |

### 7.2 `storage.sync` 한도 (반드시 고려)

| 항목 | 한도 |
|---|---|
| 전체 용량 | 102,400 bytes (약 100KB) |
| 항목당 용량 | 8,192 bytes |
| 최대 항목 수 | 512개 |
| 쓰기 횟수 | 분당 120회, 시간당 1,800회 |

대응 방안:
- 태그 사전(이름 목록)과 인덱스로 압축해서 저장한다.
- 여러 키로 청크를 나눠 저장한다.
- 저장은 debounce로 모아서 한다.
- 용량이나 항목 수가 한도의 90%에 이르면 경고한다. 쓴 양은 설정의 `저장 공간`이 태그·썸네일·폴더 꾸미기로 나눠 보이고, 지운 북마크와 폴더에 남은 것은 거기서 누를 때만 지운다(080).

참고: `storage.local`은 기본 10MB이고, `unlimitedStorage`가 있으면 한도가 해제된다.

### 7.3 키 설계
- 북마크 ID는 PC마다 다르다. 그래서 메타데이터는 **정규화한 URL의 해시**를 키로 연결한다.
- 같은 URL의 북마크가 여러 개면 태그를 공유한다(허용).

### 7.4 사용자 사진 동기화 문제
- 100KB 한도 때문에 이미지 자체는 동기화할 수 없다.
- 대안:
  1. 이미지 URL로 지정한다. 주소만 동기화되므로 다른 PC에서도 보인다.
  2. 백업 내보내기/가져오기(JSON + 이미지)를 제공한다. (073에서 만듦)
  3. 사용자 본인 구글 드라이브의 appData 폴더를 쓴다. 다만 "외부 의존 없음" 원칙과 충돌하므로 **보류**한다.
- 다른 PC에 사진이 없으면 자동 썸네일로 대체해서 보여준다.

### 7.5 동시 편집 충돌
- 1차 버전은 last-write-wins로 처리한다.
- `chrome.storage.onChanged`로 다른 PC의 변경을 실시간 반영한다.

## 8. 권한

### `permissions`
- `bookmarks`, `storage`, `unlimitedStorage`
- `activeTab`, `contextMenus`: 누른 그 탭만 그 순간 읽는다. 우클릭 메뉴로 화면을 찍어 썸네일로 쓰고(037), 우클릭 메뉴·툴바 아이콘 메뉴·단축키 `quick-add`로 그 탭의 주소와 제목을 읽어 바로 북마크한다(078). 탭 없이 온 단축키는 주소를 읽지 못하므로 북마크하지 않고 알린다. 둘 다 설치 경고 없음.
- `favicon`은 쓰지 않는다(설치 경고가 붙음, 003). 그림이 없으면 사이트별 색 그라데이션과 첫 글자를 보인다.

### `optional_host_permissions`
- `https://www.youtube.com/*`: 필요 없음으로 확인(019). 재생목록 oEmbed가 CORS로 확장 페이지를 허용한다.
- `http://*/*`, `https://*/*`: 웹 미리보기용(021). `<all_urls>` 대신 웹 페이지만.

권한 요청 방식:
- 설치할 때가 아니라, 사용자가 기능을 쓰는 순간 `chrome.permissions.request()`로 요청한다.
- 이 호출은 사용자 클릭 핸들러 안에서 바로 해야 한다.
- 이렇게 하면 설치 경고가 최소화된다.

### `tabs` 권한은 불필요
- 이미 열린 갤러리 탭은 `chrome.runtime.getContexts({ contextTypes: ['TAB'] })`(Chrome 116+)로 찾는다.
- 찾은 뒤 `tabs.update` / `windows.update`로 포커스를 옮긴다.

## 9. 진입점

- **기본:** 툴바 아이콘을 클릭하면 갤러리 탭이 열린다. 이미 열려 있으면 그 탭으로 포커스만 옮긴다(중복 탭 방지).
- **단축키:** `commands`의 `_execute_action`. 설치할 때 맥에는 Alt+Shift+B를(049), 그 밖에는 Alt+Shift+G를(080, 윈도·리눅스의 크롬이 Alt+Shift+B를 자기 키로 씀) 제안하고(다른 확장과 겹치면 크롬이 비워 둠), 사용자가 `chrome://extensions/shortcuts`에서 바꾼다. 078부터 `quick-add`(이 페이지 북마크, 설치할 때 Alt+Shift+S 제안, 크롬OS는 Alt+Shift+K)도 있다. 갤러리 단축키 창의 첫 칸 '어느 탭에서든'이 두 키(없으면 '정해지지 않음')를 보이고, 갤러리 키가 없으면 정하는 세 단계를 보인다.
- 크롬 북마크 관리자(Ctrl+Shift+O)를 이 화면으로 바꾸는 `chrome_url_overrides.bookmarks`는 쓰지 않는다(002). 확장 하나가 덮어쓸 수 있는 페이지는 1개뿐이다.
- 새 탭 덮어쓰기는 하지 않는다.

## 10. UI 방향

- **레퍼런스 감성:** PS2/PS3 메뉴(XMB). 상표·자산은 사용하지 않는다(§4, §12).
- **배경:** 직접 그린 그림 5장(오로라·밤바다·노을·성운·안개 숲, SVG, 천천히 움직임) 또는 단색, 테마와 따로 고름(041). 처음 계획한 물결 리본(024~034)은 041에서 그림으로 바꿈. 창이 뒤에 있거나, 창(대화상자)이 떠 있거나, 10초 동안 아무것도 하지 않으면 그림이 멈춘다(079).
- **카드:** 16:9 그림과 이름을 감싸는 상자(051). 마우스를 올리거나 포커스하면 조금 떠오르고, 고르면 빛나는 링이 생긴다(043, 045).
- **등장 효과:** 카드가 순차(stagger)로 페이드/슬라이드되며 "촤르르" 등장한다. 한 번 들어온 타일은 같은 페이지에서 다시 움직이지 않고, 검색 결과와 `북마크` 보기, 연 태그의 북마크는 바로 보인다(045, 078). 태그 보기로 바꾸면 태그 타일이 차례로 들어온다(078).
- **카테고리 바:** 검색창 오른쪽의 `보여 줄 것`(전체·북마크·폴더·태그, 078)과 타일 위의 태그 휠(040, 059). 방향키로 옮긴다.
- **효과음:** 넣지 않는다(033에서 넣었다가 사용자 요청으로 035에서 뺌).
- **성능:** 북마크 수천 개를 대비한다.
  - 이미지는 lazy loading한다.
  - 화면에 보이는 카드만 애니메이션한다.
  - `content-visibility`를 활용한다.
- **접근성:** 움직임 줄이기(`prefers-reduced-motion`)를 켜면 모든 움직임을 멈춘다. 작은 글자는 두 테마의 배경 그림과 단색 위에서 대비 4.5:1 이상이고(예외는 `docs/DECISIONS.md` 079), 윈도 고대비(forced colors)에서도 포커스·고른 것·놓을 자리·아이콘이 보인다(079). 배경 그림 위에 바로 놓인 것의 포커스 테두리는 바로 옆 색과 3:1 이상이다(080).

## 11. 레이아웃 설정

정한 것(모두 이 PC에만 기억):
- 타일 크기 셋(작은·보통·큰)과 목록(031, 048, 052), 폴더마다 따로(065)
- 정렬: 북마크 순서 / 이름 / 최근 추가(016, 051). 태그는 많이 쓴 순 / 이름순(078)
- 테마(라이트·다크)와 배경(그림 5장 또는 단색)을 따로 고름(030, 041, 042)

하지 않은 것(필요해지면 새로 정함): 열 수·밀도(촘촘/여유), 폴더별로 묶어 보이기, 위치를 직접 놓는 배치, 월별로 바뀌는 배경, 애니메이션 강도. 화면 설정을 PC끼리 같게 하는 일은 `docs/ROADMAP.md` 6절에 있다.

참고할 확장:
- TabGrid: 열·행·셀 크기·간격 조절, 타일 크기 5종
- StartGrid: 그리드·타일 크기·제목·파비콘·정렬·폴더 미리보기 조절

## 12. 배포·홍보 체크리스트

- [x] 크롬 웹스토어 개발자 등록비 결제 (1회, 계정의 모든 확장에 적용)
- [x] 이름·설명·스크린샷·사운드에 PlayStation/PS2/PS3 명칭·로고·효과음을 쓰지 않기(035, 075). "레트로 콘솔 감성"으로 표현하고, 앞으로도 지킨다(§4)
- [x] 설치 경고 최소화: 설치할 때 묻는 것은 '북마크 읽기 및 변경' 하나(021, 037)
- 홍보 포인트: 개발자 서버가 없고, 개발자는 아무 데이터도 받지 않음(동기화와 미리보기가 있어 '크롬 밖으로 안 나감'이라고는 쓰지 않음, 082)
- [x] 웹스토어 개인정보(Privacy practices) 항목 작성: 붙여 넣을 글은 `docs/STORE.md`에 있다
- [x] 다국어(`_locales` ko/en)와 영어 등록 문안(053, 075)

## 13. 개발 메모

- Manifest V3를 사용한다.
- **동기화 테스트 주의:** 개발 중 압축해제 로드를 하면 PC마다 확장 ID가 달라질 수 있다. 그러면 `storage.sync`가 PC 간에 이어지지 않는다. 동기화 테스트는 manifest에 `key`를 고정하거나 웹스토어에 비공개로 등록한 뒤에 한다.
- **유튜브 URL 파싱 대상:**
  - `watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`
  - `m.` / `music.` 서브도메인
  - `list=`(재생목록)
- **썸네일 비율:** `hqdefault.jpg`는 4:3(위아래 검은 띠)이다. 16:9 카드에서 `object-fit: cover`를 쓰면 띠가 잘려 나간다.
- **유튜브로 이어 보기(080):** 모인 영상을 `https://www.youtube.com/watch_videos?video_ids=ID1,ID2,...`로 묶어 연다. 유튜브가 문서로 약속한 주소는 아니다(2026-12-22에 되는 것을 확인, 한 번에 50개까지).

## 14. 미리 정해야 했던 것

- [x] 확장 이름 / 브랜딩 — `Bookmark Console – Visual Bookmark Manager`, 한국어 `북마크 콘솔 – 비주얼 북마크 매니저`(075)
- [x] 태그 저장 방식 — `storage.sync` + URL 해시 키(005)
- [x] 사용자 사진 동기화 전략: 로컬 + 이미지 URL(020), 백업 파일(073)
- [x] 레이아웃 설정 범위 — §11
- [x] 진입점 — 툴바 아이콘과 단축키. 북마크 관리자는 대체하지 않음(002, 049). 보고 있는 페이지 바로 북마크(078)
- [x] `favicon` 권한 — 쓰지 않음(003)
- [x] 효과음 — 넣지 않음(035)
- [ ] 수익화 여부 — 정하기 전까지 무료로 올린다. 수익화하면 스토어의 판매자(Trader) 여부도 바뀐다(`docs/PUBLISH_GUIDE.md` 1절)

## 15. 단계

1. **MVP:** 갤러리 탭, 카드, 이름 바꾸기, 태그와 검색, 유튜브 썸네일, 동기화 저장 — 끝남(001~007)
2. **썸네일 확장:** 재생목록, 이미지 주소와 사진, 웹 미리보기 — 끝남(019~021)
3. **콘솔풍 UI:** 배경, 차례 등장, 키보드 — 끝남(024~041)
4. **부가 기능:** 보기와 정렬, 백업 — 끝남(016, 031, 065, 073)
5. **출시:** 웹스토어 등록 → 홍보(소개 영상은 선택). 순서는 `docs/PUBLISH_GUIDE.md`. 그 뒤의 일은 `docs/ROADMAP.md`

## 16. 참고 링크

### 공식 문서·자료
- storage 한도 정의(Chromium): https://chromium.googlesource.com/chromium/src/+/main/extensions/common/api/storage.json
- 파비콘 API: https://developer.chrome.com/docs/extensions/how-to/ui/favicons
- runtime API(`getContexts`): https://developer.chrome.com/docs/extensions/reference/api/runtime
- 웹스토어 개발자 등록비: https://blog.chromium.org/2020/03/new-developer-dashboard-and.html
- YouTube oEmbed 사용 예: https://laracasts.com/discuss/channels/laravel/how-to-get-video-id-and-thumbnail-of-youtube-playlist

### 참고 확장 (경쟁 / 레퍼런스)
- Visual Bookmarks: https://github.com/k-ivan/visual-bookmarks-chrome
- Gridmarks: https://github.com/copetus/gridmarks
- Bookmark Dashboard: https://www.bookmark-dashboard.online/
- Raindrop.io: https://www.raindrop.io
- 그 외: TabGrid, StartGrid, Signpost, Tag Bookmarks, Bookmark Tags, Bookmark Manager Youtube (크롬 웹스토어에서 검색)

## 17. 실행·검증 명령

- 설치: `npm ci` (처음 한 번은 브라우저 시험용 Chromium도 받는다: `npx playwright install chromium`)
- 빌드: `npm run build` — `dist/`를 지우고 압축해제 확장을 새로 만든다. esbuild가 TypeScript 진입점 넷(`background.ts`, `gallery/gallery.ts`, `gallery/quick-add.ts`, `gallery/theme-boot.ts`)과 스타일시트를 묶는다. 스타일시트는 `src/gallery/gallery.css`가 `src/gallery/styles/`의 부분 29개를 차례로 `@import`만 하고, 빌드가 `dist/gallery/gallery.css` 한 파일로 합친다(079). 그 밖의 `src/` 파일은 그대로 복사하되, 숨은 파일과 확장에 들지 않는 파일(`scripts/shipped.mjs`에 적음: `src/icons/icon-small.svg`)은 복사하지 않는다(079)
- 타입 검사: `npm run typecheck`
- 시험(단위): `npm test` — Vitest, `tests/unit/`
- 시험(브라우저): `npm run test:e2e` — 빌드한 뒤 Playwright가 `dist/`를 Chromium에 확장으로 올려 `tests/e2e/`를 하나씩 실행한다. 고른 파일만 돌리려면 `npm run test:e2e -- tests/e2e/<파일>`
- 전체 확인: `npm run check` — 타입 검사 + 단위 시험 + 빌드 + 브라우저 시험. 작업의 전체 시험은 이것을 아래 GitHub의 확인에서 돌린 결과다(`AGENTS.md` 3절)
- GitHub의 확인(`.github/workflows/check.yml`, 079): 어느 브랜치든 문서 밖의 파일을 바꾼 push마다 저절로 돈다. `*.md`(버전 시험이 읽는 `CHANGELOG.md`는 빼고), `docs/`, `branches/`, `design/`, `.workflow/`, `LICENSE`, `workflow`, `workflow.cmd`만 바꾼 push에는 돌지 않는다. 손으로도 돌린다(`gh workflow run check --ref <브랜치>` 또는 Actions 페이지의 단추). ubuntu-24.04와 Node 26에서 `npm ci`, Chromium과 그 라이브러리, 한글 글꼴(나눔고딕)을 받은 뒤 `npm run check`를 한다(크롬 언어 한국어 `LANGUAGE=ko`, 시간대 서울). 거기서는 실패한 브라우저 시험을 한 번 더 하고, 두 번째에 통과하면 실패가 아니라 flaky로 적는다. 확인이 실패하면 실패한 시험의 화면(`test-results/`)을 7일 동안 남긴다. 같은 브랜치에 새로 push하면 앞의 확인은 멈춘다. 한 번에 13분쯤 걸린다(43c817d에서 12분 46초)
- 실제 실행: `npm run build` 뒤 크롬 `chrome://extensions`에서 개발자 모드를 켜고 "압축해제된 확장 프로그램 로드"로 `dist/`를 고른다. 자동 확인은 브라우저 시험으로 한다
- 아이콘: `npm run icons` — `scripts/icons.mjs`가 Playwright의 Chromium으로 `src/icons/icon.svg`(48·128px)와 `icon-small.svg`(16·32px)에서 `src/icons/icon-{16,32,48,128}.png`를 다시 그린다(결과는 커밋)
- 배포 패키지: `npm run package` — source map 없이 `dist/`를 다시 빌드하고 `release/bookmark-console-<버전>.zip`을 만든다(웹스토어 업로드용). 버전은 빌드한 `manifest.json`에서 읽고, 숨은 파일과 확장에 들지 않는 파일(`scripts/shipped.mjs`)은 넣지 않는다(079). 들어가는 파일 목록은 `tests/unit/release.test.ts`가 지킨다
- 스토어 스크린샷: `npm run screenshots` — 빌드한 뒤 headless Chromium으로 예시 북마크·태그 갤러리를 영어(다크 `release/screenshot-1.png`, 라이트 `release/screenshot-2.png`)와 한국어(`release/screenshot-ko-1.png`, `release/screenshot-ko-2.png`)로 1280×800에 찍고, 작은 홍보 타일 `release/promo-small.png`(440×280)를 그린다. 예시 페이지와 썸네일 그림은 스크립트가 만들어 돌려주고(`scripts/screenshot-pictures.mjs`), 그 밖의 바깥 요청은 끊는다
- 빌드 결과물: `dist/`, `node_modules/`, `test-results/`, `playwright-report/`, `release/`
