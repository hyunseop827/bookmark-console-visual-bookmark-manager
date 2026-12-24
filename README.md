# Bookmark Console – Visual Bookmark Manager

[한국어](#한국어) · [English](#english)

## 한국어

**북마크 콘솔**은 크롬 북마크를 전용 탭에서 썸네일 타일로 펼쳐 보고, 태그로 모아 보는 크롬 확장 프로그램입니다. 개발자 서버 없이 내 브라우저와 크롬 동기화에만 저장합니다.

### 주요 기능

- **썸네일 타일:** 툴바 아이콘이나 단축키로 북마크 전용 탭을 엽니다(새 탭 페이지는 그대로 둡니다). 북마크는 사이트마다 색 그라데이션과 첫 글자로 보이고, 미리보기를 켜면 유튜브 썸네일과 웹 페이지가 정한 대표 이미지가 보입니다. 작은·보통·큰 타일과 목록 보기를 고릅니다.
- **골라 보기:** 검색창 옆에서 전체·북마크(폴더 안까지 모든 북마크를 하나씩)·폴더·태그 가운데 볼 것을 고릅니다. 북마크 보기에서는 태그 없는 북마크와 중복만 거를 수도 있습니다.
- **태그와 검색:** 북마크마다 태그를 붙이고, 검색창 하나로 제목·주소·폴더·태그를 찾습니다. `#힙합`처럼 `#`을 붙이면 태그에서만 찾아 같은 태그의 북마크를 모아 봅니다.
- **태그 보기:** 모든 태그를 늘어놓고 많이 쓴 태그일수록 크게 보입니다. 태그를 누르면 그 북마크와 북마크가 든 폴더가 바로 보이고, 태그 이름 바꾸기·합치기·지우기는 모든 북마크에 한 번에 적용됩니다(되돌리기 가능). 대소문자만 다른 태그는 한 태그로 보입니다.
- **바로 북마크:** 보고 있는 페이지에서 우클릭 `북마크 콘솔` → `북마크 추가…`, 또는 단축키(처음 제안은 Alt+Shift+S, 크롬OS는 Alt+Shift+K)를 누르면 바로 북마크하고, 작은 창에서 이름·폴더·태그를 넣습니다.
- **폴더 창:** 폴더는 갤러리 위에 따로 뜨는 창으로 열리고, 여러 개를 함께 열 수 있습니다. 끌어서 순서를 바꾸거나 폴더 안팎으로 옮기면 크롬 북마크에 바로 반영됩니다.
- **썸네일 꾸미기:** 북마크 썸네일을 이미지 주소, 이 PC의 사진, 직접 넣은 글자와 색으로 바꿉니다. 북마크한 페이지에서는 우클릭 메뉴로 그 화면을 썸네일로 쓸 수 있습니다. 폴더도 썸네일과 색, 모양(기본·카드·격자·캡슐)을 고릅니다.
- **키보드와 단축키:** 방향키로 타일 사이를 옮기고 Enter로 엽니다. 페이지 단축키(검색 `/`, 설정 `T` 등)는 바꿀 수 있고, 크롬 단축키로 어느 탭에서든 갤러리를 열거나(처음 제안은 맥 Alt+Shift+B, 그 밖 Alt+Shift+G) 그 페이지를 북마크합니다(Alt+Shift+S, 크롬OS는 Alt+Shift+K).
- **모두 열기:** 검색 결과나 고른 태그의 북마크를 한꺼번에 새 탭으로 열고, 그 안의 유튜브 영상은 한 탭에서 차례로 봅니다.
- **되돌리기:** ⌘Z(맥)·Ctrl+Z로 마지막에 한 일(지우기, 옮기기, 이름과 태그 고치기 등)을 되돌립니다.
- **중복 검사:** 같은 페이지를 가리키는 북마크를 모아 보이고, 하나만 남기고 지울 수 있습니다(되돌리기 가능).
- **저장 공간:** 동기화 공간을 무엇이 얼마나 쓰는지 보이고, 지운 북마크와 폴더에 남은 태그·썸네일·꾸미기를 정리합니다.
- **백업과 가져오기:** 태그·썸네일·폴더 꾸미기·사진·화면 설정을 골라 JSON 파일 하나로 내보내고, 다른 PC에서 가져옵니다.
- **테마와 언어:** 라이트·다크 테마, 배경(그림 5장 또는 단색), 한국어·영어.

### 데이터가 머무는 곳

개발자가 운영하는 서버가 없고, 분석·광고·추적 코드도 없습니다. 데이터는 아래 자리에만 있습니다.

| 데이터 | 저장 위치 | 다른 PC |
| --- | --- | --- |
| 북마크(제목·주소·폴더) | 크롬 북마크 | 크롬의 북마크 동기화를 따름 |
| 태그, 직접 정한 썸네일(이미지 주소, 글자와 색), 폴더 꾸미기(색·모양·글자·이미지 주소) | `chrome.storage.sync` | 구글 계정의 크롬 동기화로 이어짐 |
| 미리보기 캐시, 색·썸네일·모양을 고른 폴더의 이 PC 북마크 번호, 바로 북마크의 기본 폴더(마지막으로 고른 폴더와 그 북마크, 고른 시각), 업데이트를 알릴 때까지 그 버전 번호 | `chrome.storage.local` | 이 PC에만 |
| 고른 사진과 캡처한 페이지 화면 | 확장의 IndexedDB | 이 PC에만(백업 파일로 옮길 수 있음) |
| 화면 설정(테마·배경·보기·태그 정렬·언어·단축키 등), 최근 고른 폴더 | 확장 페이지의 localStorage | 이 PC에만 |

백업 파일은 설정의 `백업`에서 내보낼 때만 만들어지고, 확장은 그것을 어디로도 보내지 않습니다. 자세한 내용은 [개인정보처리방침](docs/PRIVACY.md)에 있습니다.

### 바깥 요청

확장이 보내는 요청은 아래뿐이고, 모두 내 브라우저에서 바로 나가며 개발자의 서버를 거치지 않습니다.

- **미리보기(켰을 때만):** `미리보기 켜기`로 사이트 접근을 허락한 뒤, 화면에 보이거나 곧 보일 북마크에 대해서만 요청합니다.
  - 유튜브 썸네일: 영상은 `i.ytimg.com`에서 받고, 재생목록은 `www.youtube.com/oembed`에 썸네일 주소를 물어 유튜브 이미지 서버(`*.ytimg.com`)에서 받습니다. 이때 영상·재생목록 ID가 유튜브에 전달됩니다.
  - 웹 미리보기: 북마크한 페이지를 쿠키 없이 받아 대표 이미지(`og:image` 등)를 찾아 보입니다. 이미지는 페이지가 가리키는 주소에서 받는데, 북마크한 사이트와 다른 호스트(이미지 서버 등)일 수 있습니다. 주소로 보아 내부망인 북마크와 이미지는 요청하지 않습니다(보통 이름을 쓰는 사내 사이트는 가려내지 못함).
  - `미리보기 끄기`를 누르거나 `chrome://extensions`에서 사이트 접근을 거두면 요청을 멈춥니다.
- **직접 넣은 이미지 주소:** 그 주소의 이미지를 불러옵니다.

이미지 요청에는 리퍼러를 보내지 않습니다. 보통 웹 페이지의 이미지처럼 그 서버의 쿠키는 함께 갈 수 있습니다.

### 권한

설치할 때 크롬이 묻는 것은 '북마크 읽기 및 변경' 하나입니다.

| 권한 | 이유 |
| --- | --- |
| `bookmarks` | 북마크를 읽어 타일로 보이고, 사용자가 할 때만 북마크 만들기(바로 북마크)·이름 바꾸기·폴더 만들기·옮기기·지우기를 합니다. |
| `storage` | 태그와 꾸미기를 `storage.sync`로 PC 사이에 동기화하고, 미리보기 캐시 등을 `storage.local`에 둡니다. |
| `unlimitedStorage` | 이 PC의 사진(IndexedDB)이 지워지지 않게 보관합니다. |
| `contextMenus` | 웹 페이지의 우클릭 메뉴에 `북마크 콘솔`을 두고 그 아래에 '북마크 추가…'와 '이 화면을 북마크 썸네일로 쓰기'를, 툴바 아이콘의 우클릭 메뉴에 '이 페이지 북마크 추가…'를 둡니다. |
| `activeTab` | 그 메뉴나 바로 북마크 단축키를 누른 탭에만, 누른 순간 씁니다. 바로 북마크는 그 탭의 주소와 제목을 읽고, 캡처는 그 탭의 화면을 찍습니다. |
| `http://*/*`, `https://*/*`(선택) | `미리보기 켜기`를 누를 때만 묻습니다. 북마크한 페이지를 받아 대표 이미지를 찾습니다. 미리보기를 끄면 돌려줍니다. |

### 직접 빌드해 써 보기

Node.js 22(22.12 이상)·24·26 이상 중 하나(npm 포함)와 크롬 116 이상이 필요합니다.

```sh
npm ci
npm run build
```

1. 크롬에서 `chrome://extensions`를 엽니다.
2. 오른쪽 위 `개발자 모드`를 켭니다.
3. `압축해제된 확장 프로그램 로드`를 누르고 `dist/` 폴더를 고릅니다.

이렇게 올린 확장은 PC마다 확장 ID가 달라질 수 있고, 그러면 태그 등이 PC 사이에 동기화되지 않습니다.

시험:

```sh
npx playwright install chromium   # 처음 한 번: 브라우저 시험용 Chromium
npm run typecheck                 # 타입 검사
npm test                          # 단위 시험(Vitest)
npm run test:e2e                  # 빌드한 뒤 브라우저 시험(Playwright)
npm run check                     # 위 셋을 모두
```

### 라이선스

[PolyForm Noncommercial License 1.0.0](LICENSE)을 따릅니다. 비상업적 용도라면 누구나 코드를 보고, 쓰고, 고치고, 나눌 수 있지만 상업적 이용은 허용하지 않습니다. 그래서 이 프로젝트는 오픈소스(OSI 정의)가 아니라 소스 공개입니다. 자세한 조건은 [LICENSE](LICENSE)에 있습니다.

### 이 저장소에 대해

- `AGENTS.md`, `.workflow/`, `branches/`는 이 저장소의 작업 방식(설계 → 구현 → 리뷰)과 작업마다의 기록이고, `docs/`에는 결정 기록과 개인정보처리방침 같은 문서가 있습니다. 확장을 빌드하고 쓰는 데는 필요 없습니다.
- 쓰는 사람이 알아챌 변경은 [CHANGELOG.md](CHANGELOG.md)에 적습니다. 적는 법은 그 파일 맨 위에 있습니다.
- Claude와 바이브 코딩으로 만들었습니다. 만든 이: [hyunseop827](https://github.com/hyunseop827)

---

## English

**Bookmark Console** is a Chrome extension that lays out your Chrome bookmarks as thumbnail tiles in a tab of their own and gathers them with tags. There is no developer server: your data stays in your browser and Chrome sync.

### Features

- **Thumbnail tiles:** The toolbar icon or a shortcut opens your bookmarks in a tab of their own (your New Tab page stays as it is). Each bookmark shows a color gradient and its first letter; turn on previews to see YouTube thumbnails and the image each web page names for itself. Choose small, medium or large tiles, or a list.
- **Show what you need:** Beside the search box, choose All, Bookmarks (every bookmark on its own, however deep in folders), Folders or Tags. In Bookmarks, you can also show only the bookmarks without tags, or the duplicates.
- **Tags and search:** Tag your bookmarks, and search titles, addresses, folders and tags from one box. Start a word with `#`, like `#hiphop`, to search tags only and gather the bookmarks that share a tag.
- **Tag view:** Every tag at a glance, the ones used most in bigger letters. Open a tag to see its bookmarks and the folders they are in; rename, merge or remove a tag on every bookmark at once (with undo). Tags that differ only in letter case show as one.
- **Bookmark from the page:** On the page you are viewing, right-click `Bookmark Console` → `Add bookmark…`, or press a shortcut (Alt+Shift+S is suggested, Alt+Shift+K on ChromeOS), to bookmark it at once, then name it, pick its folder and tag it in a small window.
- **Folder windows:** Folders open in windows over the gallery, several at a time. Drag to reorder, or to move bookmarks into and out of folders; your Chrome bookmarks change at once.
- **Your own thumbnails:** Set a bookmark's thumbnail from an image address, a photo on this computer, or text on a color you pick. On a bookmarked page, the right-click menu can use the page's view as its thumbnail. Folders get a thumbnail, a color and a shape (Classic, Cards, Grid, Capsule).
- **Keyboard and shortcuts:** Move between tiles with the arrow keys and open with Enter. Page shortcuts (`/` to search, `T` for settings and more) can be changed, and Chrome shortcuts open the gallery from any tab (Alt+Shift+B is suggested on a Mac, Alt+Shift+G elsewhere) or bookmark the page (Alt+Shift+S, or Alt+Shift+K on ChromeOS).
- **Open all:** Open what a search found, or a tag's bookmarks, in new tabs at once, and watch the YouTube videos among them one after another in a single tab.
- **Undo:** ⌘Z (Mac) or Ctrl+Z takes back the last thing you did: a deletion, a move, a changed name or tag and more.
- **Duplicates:** Bookmarks that point to the same page are shown together, and you can keep just one (with undo).
- **Storage:** See what uses your sync storage and how much, and clean up the tags, thumbnails and styles left over from deleted bookmarks and folders.
- **Backup and import:** Export the tags, thumbnails, folder styles, photos and display settings you choose to one JSON file, and import it on another computer.
- **Themes and languages:** Light and dark themes, a backdrop (five pictures or a solid color), English and Korean.

### Where your data stays

There is no developer server, and no analytics, advertising or tracking code. Your data is kept only here:

| Data | Where | Other computers |
| --- | --- | --- |
| Bookmarks (titles, addresses, folders) | Chrome bookmarks | Follow Chrome's bookmark sync |
| Tags, thumbnails you set (image addresses, text and colors), folder styles (colors, shapes, text, image addresses) | `chrome.storage.sync` | Synced by Chrome through your Google account |
| Preview cache, this computer's bookmark ids of the folders you gave a color, a thumbnail or a shape, the folder new bookmarks from the page go in (the one chosen last), the version number after an update until the gallery has told you of it | `chrome.storage.local` | This computer only |
| Photos you choose and page views you capture | The extension's IndexedDB | This computer only (a backup file can carry them) |
| Display settings (theme, backdrop, view, tag order, language, shortcuts and so on), the folders chosen last | The extension page's localStorage | This computer only |

A backup file is made only when you export one from `Backup` in the settings, and the extension sends it nowhere. More in the [privacy policy](docs/PRIVACY.md).

### Network requests

The extension makes only these requests, all sent straight from your browser and never through a server of the developer:

- **Previews (only when on):** after you press `Turn on previews` and allow access to websites, requests go out only for the bookmarks on screen or about to scroll into view.
  - YouTube thumbnails: videos from `i.ytimg.com`; for playlists, `www.youtube.com/oembed` gives the thumbnail address and the image comes from YouTube's image servers (`*.ytimg.com`). YouTube receives the video or playlist ID.
  - Web previews: the bookmarked page is fetched without cookies to find the image it names (`og:image` and the like), which is then loaded from the address the page gives and shown. That address may be on a different host from the bookmarked site (an image server, for example). Bookmarks and images whose address is plainly on the local network are not requested (a company's inside site with an ordinary name cannot be told apart).
  - `Turn off previews`, or removing the site access in `chrome://extensions`, stops the requests.
- **Image addresses you set:** the image at that address is loaded.

Image requests are sent without a referrer. As with images on any web page, that server's cookies may go with them.

### Permissions

On install, Chrome asks only to "Read and change your bookmarks".

| Permission | Why |
| --- | --- |
| `bookmarks` | Reads your bookmarks to show them as tiles; bookmarks a page, renames, creates folders, moves or deletes only when you do. |
| `storage` | Syncs tags and styles between your computers with `storage.sync`, and keeps the preview cache and the like in `storage.local`. |
| `unlimitedStorage` | Keeps the photos on this computer (IndexedDB) from being cleared. |
| `contextMenus` | Adds `Bookmark Console` to the right-click menu of web pages, with "Add bookmark…" and "Use this view as the bookmark thumbnail" under it, and "Bookmark this page…" to the toolbar button's right-click menu. |
| `activeTab` | Used only on the tab where you pressed one of those menu items or the shortcut that bookmarks the page, at that moment: bookmarking reads that tab's address and title, and the capture takes that tab's view. |
| `http://*/*`, `https://*/*` (optional) | Asked only when you press `Turn on previews`, to fetch bookmarked pages and find their image. Given back when previews are turned off. |

### Build and try it yourself

You need Node.js 22 (22.12 or later), 24, or 26 and later (with npm), and Chrome 116 or later.

```sh
npm ci
npm run build
```

1. Open `chrome://extensions` in Chrome.
2. Turn on `Developer mode` (top right).
3. Press `Load unpacked` and choose the `dist/` folder.

An extension loaded this way may get a different ID on each computer; tags and the like then do not sync between them.

Tests:

```sh
npx playwright install chromium   # once: Chromium for the browser tests
npm run typecheck                 # type check
npm test                          # unit tests (Vitest)
npm run test:e2e                  # build, then browser tests (Playwright)
npm run check                     # all three
```

### License

[PolyForm Noncommercial License 1.0.0](LICENSE). Anyone may read, use, change and share the code for non-commercial purposes; commercial use is not allowed. That makes this project source-available rather than open source (as the OSI defines it). The terms are in [LICENSE](LICENSE).

### About this repository

- `AGENTS.md`, `.workflow/` and `branches/` hold how this repository is worked on (design → implementation → review) and each task's records; `docs/` has documents such as the decision log and the privacy policy. None of them is needed to build or use the extension.
- Changes that users notice are listed in [CHANGELOG.md](CHANGELOG.md) (in Korean).
- Vibe-coded with Claude. Made by [hyunseop827](https://github.com/hyunseop827).
