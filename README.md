# Museum Buddy

가족을 위한 모바일 박물관 가이드. 서비스 주소는 <https://eden.gotripmind.com>이다.

첫 가이드는 뉴욕 메트로폴리탄 미술관이다. 서버, DB, 외부 런타임 패키지 없이 정적 파일로 동작한다.

## 구조

| 경로 | 역할 |
|---|---|
| `apps/home/` | 박물관 선택 화면과 목록(`catalog.json`) |
| `apps/guide/` | 모든 박물관이 함께 쓰는 가이드 앱 |
| `content/guides/{slug}/` | 박물관별 데이터, 사진, 지도, 출처 |
| `scripts/` | 콘텐츠 검증과 빌드 |
| `tests/unit/`, `tests/browser/` | 자동 테스트, Chrome 화면 검사 |
| `docs/` | [콘텐츠 구조](docs/data-model.md), 운영 기록 |

빌드하면 `dist/`에 홈은 `/`, 가이드는 `/{slug}/`로 생성된다. `dist/`는 커밋하지 않는다.

## 실행

Python 3.10 이상과 Node.js가 필요하다. npm 패키지 설치는 없다.

```bash
python3 -m pip install -r requirements-dev.txt
npm run validate   # 콘텐츠 검증
npm test           # 자동 테스트
npm run dev        # 빌드 후 http://127.0.0.1:3002
```

화면 검사는 `npm run dev`를 켜 둔 상태에서 실행한다. Python `websockets`가 필요하다.

```bash
google-chrome --headless --remote-debugging-port=9222 --user-data-dir=/tmp/museum-buddy-chrome about:blank
python3 tests/browser/home_check.py
python3 tests/browser/guide_check.py
```

## 새 박물관 추가

1. `content/guides/{slug}/`에 `manifest.json`, `data/`, `schema/`, `assets/`, `preview/`를 만든다. 폴더명, `slug`, `guideId`는 같아야 한다.
2. `apps/home/catalog.json`의 `museums`에 추가한다.

```json
{"slug":"another-museum-city","title":"박물관 이름","titleEn":"Museum name","city":"도시","country":"나라"}
```

앱 코드는 복제하지 않는다. 목록과 콘텐츠 폴더가 맞지 않으면 빌드가 중단된다.

## 콘텐츠 원칙

- `data/guide.json`이 원본이다. `preview/index.html`의 내장 데이터도 같아야 검증을 통과한다.
- 사진의 출처와 이용 조건을 유지한다. 제한된 사진은 공식 페이지 링크만 표시한다.
- 성경 기록, 박물관 설명, 화가의 해석을 구분한다.
- 진행 기록은 사용자의 브라우저에만 저장된다. 배포된 `slug`와 `stableId`는 바꾸지 않는다.
- 제목 글꼴은 나눔바른고딕을 줄인 파일이다(SIL OFL 1.1). 라이선스는 `apps/guide/app/fonts/`에 있다.

## 배포

`main`에 push하면 GitHub Actions가 검증, 테스트, 빌드 후 `dist/`를 GitHub Pages에 배포한다. 기능은 별도 브랜치에서 작업한다.
