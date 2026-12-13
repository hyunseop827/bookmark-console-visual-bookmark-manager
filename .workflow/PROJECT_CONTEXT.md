# 프로젝트 설명

- 프로젝트: chrome-extension-project

# PROJECT_CONTEXT — Bookmark Console(북마크 콘솔) 크롬 확장

> 마지막 업데이트: 2026-12-13
> 상태: §15의 1단계(MVP)와 2단계(썸네일 확장: 재생목록 019, 직접 지정 020, 웹 미리보기 021) 구현 완료 — 갤러리 탭, 카드, 유튜브 썸네일, 이름 바꾸기, 태그와 태그 검색, `storage.sync` 저장, 폴더, 썸네일 지정·웹 미리보기. 보안 점검 반영(022), 출시 자료(아이콘·배포 zip·스크린샷·개인정보처리방침·등록 문안, 023), 콘솔풍 UI와 라이트·다크 테마(024), 끄는 동안 비켜서기(025), 폴더 모양 타일(026), 전체·태그 검색(029), 테마 설정 시스템·라이트·다크(030), 타일 크기·목록 보기(031), 키보드 내비게이션(032), 합성 효과음(033, 035에서 뺌), 배경 선택 기반(034: 기본·단색, 테마용 배경을 더할 수 있는 구조), 테마 팔레트 미리보기(036), 페이지 화면으로 썸네일(037: 우클릭 메뉴·단축키, `activeTab`·`contextMenus`), 단축키 설정(038), 콘솔 홈 레이아웃(040: 디자인 시안 B — 시계·검색 알약, 카테고리 레일과 태그 휠, 구역 제목, 오른쪽 독, 키 안내), 기본 배경 그림 5장 + 단색(041), 고르고 열기·독 고정 크기·테마 라이트/다크만·정리용 보기(태그 없음·중복)(042), 폴더 패널과 함께 보이는 독·고른 타일 강조(043), 따로 뜨는 폴더 창(044), 첫인상 다듬기(045), 편집 흐름 다듬기(046), 찾기와 정리 돕기(047), 타일 고정 폭·작은 시계(048), 쉬운 단축키 설정(049), 상단 정보와 레일 정리(050), 단순한 머리글과 설정(051), 독 칸과 머리글 자리(052), 한국어와 영어(053), 레일과 검색 정리(054), 시계와 독 안의 키 안내(055), 여러 폴더 창(056), 폴더 색(057), 로고 시안(058, `design/logo/`), 검색창 안의 범위 메뉴와 결과 끌기·목록 보기 독(059), 폴더 창을 고르면 독에 그 폴더(060), 상단 바·만든 이 정보·미리보기 하나로(061), 중복 검사(062), 독에서 태그·썸네일 편집과 글자·색 썸네일(063), 폴더 썸네일과 모양(064), 폴더마다 보기(065), 설정 초기화(066), 폴더마다 모양과 새 모양(067), 첫 설치 환영 화면(068), 폴더 설정과 새 폴더 모양(069), 로고 시안 2차와 웹스토어 등록 따라하기(070, `design/logo-v2/`, `docs/PUBLISH_GUIDE.md`), 바다 앱 아이콘(071, `src/icons/icon.svg`: 확장 아이콘·탭·상단 바·설정·환영 창), 환영 화면의 건너뛰기 없앰(072), 백업 내보내기와 가져오기(073), 폴더 모양 넷과 미리보기 잘림(074), 이름 Bookmark Console과 스토어 등록 자료(075, 홍보 타일·영어 문안·방침 연락처)

---

## 1. 한 줄 요약

크롬 북마크를 **전용 탭**에서 썸네일 카드(타일)로 "촤르르" 펼쳐 보여주는 크롬 확장(Manifest V3)이다.
카드마다 이름·썸네일·태그를 관리하고, 태그로 검색해 재생목록처럼 모아 볼 수 있다.

- UI는 레트로 콘솔(PS2/PS3 메뉴) 같은 몽환적인 감성으로 만든다.
- 외부 서버 없이 크롬 동기화만으로 여러 PC에서 데이터를 동기화한다.
- 크롬 웹스토어에 공개하고 홍보할 예정이다.

## 2. 문제 정의

- 크롬 북마크가 너무 많은데, 텍스트 목록이라 썸네일이 없어서 찾기 어렵다.
- 유튜브 영상·재생목록을 장르/주제별(예: 힙합)로 모아 보기 어렵다.
- 크롬 북마크에는 태그 기능이 없다.

## 3. 요구사항 (사용자 확정)

### 3.1 보기
- 확장 아이콘(진입점)을 누르면 **북마크 전용 탭이 따로 하나 열린다.** 전체 북마크가 타일/카드 형태로 쫙 펼쳐진다.
- 새 탭 페이지(New Tab)는 덮어쓰지 않는다.
- 레이아웃을 사용자가 설정할 수 있다. 세부 옵션은 미정이다(§11).

### 3.2 카드별 관리
1. **이름 바꾸기**
2. **썸네일 바꾸기**
   - (a) 웹 기본 미리보기
   - (b) 유튜브는 영상 썸네일
   - (c) 사용자 지정 사진 업로드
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
- 기본 UI 언어는 한국어로 하고, 영어 지원을 고려한다.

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
| 썸네일: 유튜브 영상 | ✅ | `https://i.ytimg.com/vi/<VIDEO_ID>/hqdefault.jpg`. 표시만 하므로 권한 불필요 |
| 썸네일: 유튜브 재생목록 | ✅ | `https://www.youtube.com/oembed?url=<재생목록 URL>&format=json`의 `thumbnail_url` 사용 |
| 썸네일: 웹 미리보기 | ✅ (권한 필요) | 페이지 HTML의 `og:image`/`twitter:image`를 파싱. 해당 사이트 host 권한 필요 |
| 썸네일: 내 사진·페이지 화면 캡처(037) | ⚠️ | 로컬 저장은 가능하지만 PC 간 동기화는 불가(§7) |
| 태그 + 태그 검색 | ✅ | 크롬 북마크에 태그 필드가 없으므로 확장 저장소에 별도 저장 |
| 레이아웃 설정 | ✅ | 설정값은 `storage.sync`에 저장 |
| 콘솔풍 몽환 UI | ✅ | 확장 페이지는 일반 웹페이지라 Canvas/CSS 애니메이션, 키보드 내비게이션, 효과음 모두 가능 |

## 7. 데이터·동기화 설계 (권장안, 잠정)

### 7.1 저장 위치

| 데이터 | 저장소 | 동기화 |
|---|---|---|
| 북마크 제목 / URL / 폴더 | 크롬 북마크 (`chrome.bookmarks`) | 크롬 북마크 동기화 |
| 태그, 썸네일 "모드"(자동/유튜브/웹/URL/사진/아이콘), 레이아웃 설정, 폴더 색(057, 폴더 자리 해시 → 색) | `chrome.storage.sync` | 크롬 계정으로 PC 간 동기화 |
| 웹 미리보기 이미지 URL 캐시 | `chrome.storage.local` | PC별. 각 PC에서 다시 수집 |
| 사용자 업로드 사진(리사이즈·압축) | IndexedDB + `unlimitedStorage` | 동기화 안 됨 |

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
- `getBytesInUse`로 사용량을 표시하고, 한도에 가까우면 경고한다.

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

## 8. 권한 계획 (초안)

### `permissions`
- `bookmarks`, `storage`, `unlimitedStorage`
- `activeTab`, `contextMenus`(037): 우클릭 메뉴로 그 탭 화면만 캡처해 썸네일로(단축키는 049에서 뺌). 둘 다 설치 경고 없음.
- `favicon`은 선택 사항이다. 설치 경고가 붙으므로, 대체 아트(그라데이션 + 첫 글자)로 갈지 결정이 필요하다.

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
- **단축키:** `commands`의 `_execute_action`. 설치할 때 Alt+Shift+B를 제안하고(049, 다른 확장과 겹치면 크롬이 비워 둠), 사용자가 `chrome://extensions/shortcuts`에서 바꾼다. 갤러리 단축키 창의 첫 칸이 지금 키나 정하는 세 단계를 보인다.
- **옵션:** `chrome_url_overrides.bookmarks`로 크롬 북마크 관리자(Ctrl+Shift+O)를 이 화면으로 대체할 수 있다. 확장 하나당 덮어쓸 수 있는 페이지는 1개뿐이다.
- 새 탭 덮어쓰기는 하지 않는다.

## 10. UI 방향

- **레퍼런스 감성:** PS2/PS3 메뉴(XMB). 상표·자산은 사용하지 않는다(§4, §12).
- **배경:** 직접 그린 그림 5장(오로라·밤바다·노을·성운·안개 숲, SVG, 천천히 움직임) 또는 단색, 테마와 따로 고름(041). 처음 계획한 물결 리본(024~034)은 041에서 그림으로 바꿈.
- **카드:** 16:9 썸네일과 유리 질감. 포커스되면 글로우가 생기고 살짝 확대된다.
- **등장 효과:** 카드가 순차(stagger)로 페이드/슬라이드되며 "촤르르" 등장한다. 필터를 바꿀 때마다 다시 재생한다.
- **카테고리 바:** XMB처럼 가로 바(전체 / 유튜브 / 태그들)를 둔다. 방향키로 이동하고 Enter로 연다.
- **효과음:** 넣지 않는다(033에서 넣었다가 사용자 요청으로 035에서 뺌).
- **성능:** 북마크 수천 개를 대비한다.
  - 이미지는 lazy loading한다.
  - 화면에 보이는 카드만 애니메이션한다.
  - `content-visibility`를 활용한다.
- **접근성:** `prefers-reduced-motion`이면 애니메이션을 최소화한다.

## 11. 레이아웃 설정 후보 (미정)

- 카드 크기 / 열 수
- 밀도(촘촘 / 여유)
- 그리드 ↔ 리스트 전환
- 정렬: 최근 추가 / 이름 / 폴더 순
- 폴더별 그룹 표시 여부
- 배경 테마(월별 자동 색 변화 등), 애니메이션 강도

참고할 확장:
- TabGrid: 열·행·셀 크기·간격 조절, 타일 크기 5종
- StartGrid: 그리드·타일 크기·제목·파비콘·정렬·폴더 미리보기 조절

## 12. 배포·홍보 체크리스트

- [ ] 크롬 웹스토어 개발자 등록비 $5 결제 (1회, 계정의 모든 확장에 적용)
- [ ] 이름·설명·스크린샷·사운드에 PlayStation/PS2/PS3 명칭·로고·효과음을 쓰지 않기. "레트로 콘솔 감성"으로 표현하기
- [ ] 설치 경고 최소화 (선택 권한 활용) → 설치율에 유리
- [ ] 홍보 포인트: 외부 서버 없음, 데이터가 내 크롬 밖으로 안 나감
- [ ] 웹스토어 개인정보(Privacy practices) 항목 작성
- [ ] 해외 홍보 시 다국어(`_locales` ko/en) 대응

## 13. 개발 메모

- Manifest V3를 사용한다.
- **동기화 테스트 주의:** 개발 중 압축해제 로드를 하면 PC마다 확장 ID가 달라질 수 있다. 그러면 `storage.sync`가 PC 간에 이어지지 않는다. 동기화 테스트는 manifest에 `key`를 고정하거나 웹스토어에 비공개로 등록한 뒤에 한다.
- **유튜브 URL 파싱 대상:**
  - `watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`
  - `m.` / `music.` 서브도메인
  - `list=`(재생목록)
- **썸네일 비율:** `hqdefault.jpg`는 4:3(위아래 검은 띠)이다. 16:9 카드에서 `object-fit: cover`를 쓰면 띠가 잘려 나간다.
- **보너스 아이디어 (확인 필요):** 태그로 모은 유튜브 영상을 `https://www.youtube.com/watch_videos?video_ids=ID1,ID2,...`로 묶어 이어보기. 출처가 2015년 글이라 현재 동작하는지 검증되지 않았다.

## 14. 미정 사항 (결정 필요)

- [x] 확장 이름 / 브랜딩 — `Bookmark Console – Visual Bookmark Manager`, 한국어 `북마크 콘솔 – 비주얼 북마크 매니저`(075)
- [ ] 태그 저장 방식 확정
  - 권장: `storage.sync` + URL 해시 키
  - 대안: 북마크 제목에 `#태그` 삽입
- [x] 사용자 사진 동기화 전략: 로컬 + 이미지 URL, 백업은 4단계 (020)
- [ ] 레이아웃 설정 범위 (§11)
- [ ] 진입점: 툴바 탭만 쓸지, 북마크 관리자 대체도 추가할지
- [ ] `favicon` 권한 사용 여부
- [x] 효과음: 넣지 않음 (035)
- [ ] 수익화 여부

## 15. 다음 단계 (제안)

1. **MVP:** 갤러리 탭, 카드 렌더링, 이름 변경, 태그 + 검색, 유튜브 썸네일, `storage.sync` 저장
2. **썸네일 확장:** 웹 미리보기(선택 권한), 사진 업로드(로컬), 이미지 URL 지정
3. **콘솔풍 UI 완성:** 배경 애니메이션, 캐스케이드, 키보드 내비게이션 (효과음은 035에서 뺌)
4. **부가 기능:** 레이아웃 설정, 백업 내보내기/가져오기(073)
5. **출시:** 아이콘·스크린샷·소개 영상 준비 → 웹스토어 등록 → 홍보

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
- 빌드: `npm run build` — `dist/`를 지우고 압축해제 확장을 새로 만든다
- 타입 검사: `npm run typecheck`
- 시험(단위): `npm test` — Vitest, `tests/unit/`
- 시험(브라우저): `npm run test:e2e` — 빌드한 뒤 Playwright가 `dist/`를 Chromium에 확장으로 올려 `tests/e2e/`를 실행한다
- 전체 확인: `npm run check` — 타입 검사 + 단위 시험 + 브라우저 시험
- 실제 실행: `npm run build` 뒤 크롬 `chrome://extensions`에서 개발자 모드를 켜고 "압축해제된 확장 프로그램 로드"로 `dist/`를 고른다. 자동 확인은 브라우저 시험으로 한다
- 아이콘: `npm run icons` — `scripts/icons.mjs`가 Playwright의 Chromium으로 `src/icons/icon.svg`(48·128px)와 `icon-small.svg`(16·32px)에서 `src/icons/icon-{16,32,48,128}.png`를 다시 그린다(결과는 커밋)
- 배포 패키지: `npm run package` — source map 없이 `dist/`를 다시 빌드하고 `release/bookmark-console-<버전>.zip`을 만든다(웹스토어 업로드용)
- 스토어 스크린샷: `npm run screenshots` — 빌드한 뒤 headless Chromium으로 예시 북마크·태그 갤러리를 영어(다크 `release/screenshot-1.png`, 라이트 `release/screenshot-2.png`)와 한국어(`release/screenshot-ko-1.png`, `release/screenshot-ko-2.png`)로 1280×800에 찍고, 작은 홍보 타일 `release/promo-small.png`(440×280)를 그린다. 예시 페이지와 썸네일 그림은 스크립트가 만들어 돌려주고(`scripts/screenshot-pictures.mjs`), 그 밖의 바깥 요청은 끊는다
- 빌드 결과물: `dist/`, `node_modules/`, `test-results/`, `playwright-report/`, `release/`
