# 041 ISSUES

## ISSUE-001 (차단) 설계 문서의 SVG 크기가 실제와 다름

- 상태: 수정됨
- 관련 R: R2
- 위치: `branches/041-feature-picture-backdrops/DESIGN.md` "설계와 이유" 첫 항목의 "장마다 2~4KB"
- 기대·실제: 문서는 장마다 2~4KB라 하지만 실제 SVG는 1495~2297바이트이고, dusk·nebula·ocean 세 장은 2KB보다 작음.
- 근거: `wc -c src/gallery/backdrops/*.svg` → aurora 2297, dusk 1495, mist 2145, nebula 1587, ocean 1779.

## ISSUE-002 (권고) 결정 기록의 SVG 크기가 실제와 다름

- 상태: 수정됨
- 관련 R: 없음
- 위치: `docs/DECISIONS.md` "배경 그림 (041)"의 "SVG, 장마다 2~4KB"
- 기대·실제: ISSUE-001과 같음(실제 1.5~2.3KB).
- 근거: 같은 `wc -c` 결과.
