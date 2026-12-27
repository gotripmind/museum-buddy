# Museum Buddy — 박물관 선택

<https://eden.gotripmind.com/>의 모바일 박물관 가이드 목록. 현재 실제 공개된 Met 가이드를 연결하며, 없는 가이드를 준비된 것처럼 표시하지 않는다.

## 새 박물관 등록

박물관 가이드를 `/another-museum-city/`에 배포하고 `site/catalog.json`의 `museums`에 아래 항목을 추가한다.

```json
{"slug":"another-museum-city","title":"박물관 이름","titleEn":"Museum name","city":"도시","country":"나라"}
```

각 가이드는 Met 가이드와 같은 `guides.json` 형식을 제공한다. 목록의 추천 시간·지점 수·대표 작품 사진·사진 출처는 해당 가이드에서 읽으므로 이 저장소에서 복제 관리하지 않는다. 박물관·도시 검색과 지역 필터는 등록 데이터에서 자동으로 구성된다.

카드는 해당 박물관의 `/#/guides/{slug}` 화면으로 이동한다. 스크립트가 차단되거나 데이터를 읽지 못하면 Met 가이드 직접 링크를 제공한다. 데이터 문자열을 HTML로 삽입하지 않으며 가이드 경로는 slug와 상대 경로로 검증한다.

## 검증과 배포

`npm test`로 목록 등록·추가·검색·필터·경로를 검사한다. 로컬 화면은 `python3 -m http.server 3003 --bind 127.0.0.1 --directory site`로 확인한다.

`.github/workflows/pages.yml`은 main에 push할 때 테스트를 통과한 `site/`만 GitHub Pages에 배포한다. 저장소 Pages 설정의 Source는 GitHub Actions다. 별도 서버·유료 API·방화벽 포트는 필요 없다. 작품 사진의 출처와 라이선스는 각 카드에서 펼쳐 확인할 수 있다.

## GoTripMind 운영 기준

대표 저장소는 https://github.com/gotripmind/museum-buddy 이며 기본 브랜치는 `main`이다. 운영 URL은 https://eden.gotripmind.com 이다. [관리 이전 조사 및 rollback](docs/OPERATIONS-MIGRATION.md)을 따른다. 기존 계정의 저장소와 Pages는 안정화 검증 전 삭제하지 않는다.
