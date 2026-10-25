# 002 갤러리 탭 진입점 — 설계

## 요청

> 순차적으로 진행하되, 일단 끝까지 하는 걸 목표로합니다. 병합도 알아서 합니다. 원격도 설정했으니, 병합 후 푸쉬까지 합니다.
> 결정사항은 일단 추천안대로 하고, 이후 한번에 설명합니다.

작업 목록의 2번 항목: "갤러리 탭 진입점 (`feature`): 툴바 아이콘을 누르면 전용 탭을 엽니다. 이미 열려 있으면 `runtime.getContexts`로 찾아 그 탭으로 포커스만 옮깁니다."
프로젝트 설명 §9: 단축키는 `commands`의 `_execute_action`, 사용자가 `chrome://extensions/shortcuts`에서 지정. §8: `tabs` 권한 불필요.

## 목표

툴바 아이콘(또는 사용자가 지정한 단축키)으로 갤러리 탭을 열고, 중복 탭을 만들지 않는다.

## 완료 조건

- R1: 열린 갤러리 탭이 없을 때 툴바 아이콘을 누르면 `chrome-extension://<ID>/gallery/index.html`이 새 탭으로 열린다.
- R2: 갤러리 탭이 이미 열려 있으면(주소 뒤 `?…`·`#…`가 붙어 있어도) 새 탭을 만들지 않고 그 탭을 활성화하고 그 창에 포커스를 준다.
- R3: 갤러리 탭이 여러 개면 `getContexts`가 돌려준 첫 번째 탭에만 포커스를 준다.
- R4: 찾은 탭이 포커스 전에 닫혀 `tabs.update`가 실패하면 새 갤러리 탭을 연다.
- R5: 다른 확장·다른 페이지·주소 없음·잘못된 주소는 갤러리 탭으로 보지 않는다.
- R6: manifest에 `commands._execute_action`이 기본 키 없이 있고, `permissions`·`host_permissions`는 여전히 없다(`tabs` 권한 없이 동작).
- R7: `npm run check`(타입 검사·단위 시험·브라우저 시험)가 통과한다.

## 설계와 이유

- **찾기:** `chrome.runtime.getContexts({ contextTypes: ['TAB'] })` 결과에서 `tabId >= 0`이고 문서 주소가 갤러리 페이지인 첫 컨텍스트를 고른다. 주소 비교는 프로토콜·호스트·경로만 본다(뒤에 필터 등을 `?`·`#`로 붙여도 같은 갤러리로 보기 위해). `URL.origin`은 `chrome-extension:` 주소에서 `"null"`이 되는 구현이 있어(Node에서 확인) 쓰지 않는다.
- **포커스:** `tabs.update(tabId, { active: true })` 뒤 `windows.update(windowId, { focused: true })`. 둘 다 `tabs` 권한이 필요 없다(브라우저 시험으로 확인).
- **여러 개일 때:** 첫 번째에 포커스. 사용자가 직접 연 여분 탭은 닫지 않는다(사용자 탭을 건드리지 않기 위해).
- **실패 처리:** 포커스 중 오류(탭이 막 닫힘 등)면 새 탭을 연다. 클릭이 아무 일도 안 하는 것보다 낫다. `getContexts` 자체의 오류는 처리하지 않는다(크롬 114+에서 항상 있음, `minimum_chrome_version` 114).
- **단축키:** `commands._execute_action`을 기본 키 없이 넣는다. 기본 키는 다른 단축키와 충돌할 수 있어 사용자가 정하게 한다(§9). 설명은 `북마크 갤러리 열기`.
- **구조:** 로직은 `src/background/open-gallery.ts`, 서비스 워커는 클릭 리스너만 등록한다. 시험을 위해 전역에 함수를 노출하지 않는다.
- **시험의 한계:** Playwright는 툴바 버튼을 누를 수 없다. 그래서 흐름은 크롬 API를 흉내 낸 단위 시험으로 보고, 브라우저 시험은 리스너 등록과 실제 크롬에서 `getContexts`·`tabs.update`·`windows.update`·`tabs.create`가 권한 없이 동작하는지를 본다.

## 영향 범위

서비스 워커(`src/background.ts`), 새 모듈 `src/background/open-gallery.ts`, `src/manifest.json`(commands), 시험(`tests/unit/`, `tests/e2e/`). 권한 변화 없음.

## R별 검증 방법

- R1·R2·R3·R4: `tests/unit/open-gallery.test.ts`(크롬 API 흉내)와 `tests/e2e/entry.spec.ts`(실제 API 동작).
- R5: `tests/unit/open-gallery.test.ts`의 `isGalleryUrl` 시험.
- R6: `tests/unit/manifest.test.ts`.
- R7: `npm run check`.
