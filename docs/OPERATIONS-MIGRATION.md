# GoTripMind 관리 이전 보고서 — 2026-12-28 KST

## 현재 연결 구조

Cloudflare 권한 DNS(vicente.ns.cloudflare.com, blakely.ns.cloudflare.com) → eden.gotripmind.com CNAME gotripmind.github.io → GitHub Pages → gotripmind/museum-buddy main → .github/workflows/pages.yml → site/ 배포.
Pages API build_type=workflow, source main /, cname=eden.gotripmind.com, https_enforced=true. main의 디렉터리를 직접 게시하는 방식이 아니라 main push로 Actions가 site/를 게시한다.
운영 커밋: 0606caf30061db7da1ad49f74fc4a3211e666136.
최근 Actions 2건 모두 success. 최신: https://github.com/gotripmind/museum-buddy/actions/runs/52165750057

## 연결 및 권한 인벤토리

- gh 활성 계정: jinkimh. 정상 인증되지만 대상 저장소 권한은 pull=true, push/admin/maintain=false.
- gotripmind 공개 저장소: museum-buddy 1개 확인. 공개 목록으로 비공개 저장소의 존재를 배제할 수 없다.
- museum-buddy 계정의 기존 공개 저장소: metropolitan-museum-of-art-new-york, museum-buddy.github.io. 모두 Pages 활성.
- jinkimh 공개 저장소 46개 목록은 백업 jinkimh-repos.json 참조. 이번 서비스의 직접 배포 연결은 발견하지 못했다. 비공개·다른 호스트 전체 조사 완료를 의미하지 않는다.
- 기존 작업 디렉터리 metropolitan-museum-of-art-new-york: origin git@github.com:museum-buddy/metropolitan-museum-of-art-new-york.git, HEAD 40779c4b8fedfab9fe85e8614512268bdba97c36, 변경 없음.
- 새 기본 작업 디렉터리 gotripmind-museum-buddy: origin https://github.com/gotripmind/museum-buddy.git, main.
- 상위 museum-buddy/.git은 이 실행 환경에서 비어 있는 보호 디렉터리이며 Git 작업 트리로 인식되지 않는다. 상위 remote를 임의로 만들지 않았다.
- Actions workflow active. contents:read, 배포 job pages:write/id-token:write, github-pages environment 사용. 외부 서버 배포나 별도 API 키는 workflow에서 요구하지 않는다.
- secrets/variables 조회 HTTP 403: 목록과 연결 상태 확인 불가. 비어 있다고 판정하지 않았다. 초기 jq 오류도 보존했다.
- 환경에 존재하는 관련 이름: ANTHROPIC_API_KEY, FLASK_SECRET_KEY, OPENAI_API_KEY, SSH_CLIENT, SSH_CONNECTION, TTS_APP_PASSWORD. 값은 출력·저장하지 않았으며 이 정적 서비스와의 연관성은 미확인.

## 기존 서버 조사

네트워크 제한 환경의 초기 ss/systemctl 결과는 실제 호스트 결과가 아니므로 판단에서 제외했다. 호스트 접근을 허용한 읽기 전용 재조사 결과를 사용했다.
nginx active, 포트 80, default server_name _, root /var/www/html. 읽을 수 있는 nginx 설정에서 eden용 reverse proxy/SSL 연결은 발견하지 못했다. caddy는 enabled이나 현재 failed; 원인·Caddy 설정·컨테이너 내부 경로는 이번 조사에서 확정하지 않았다.
systemd 실행 서비스에는 pdf2jpg, tada-web-editor, tts_app 등이 있다. 전체 목록과 열린 포트는 host-services.txt, host-ports.txt 참조. 3000, 8000, 8080, 8100, 8200, 8765~8767, 8800, 8888 등 여러 서비스가 존재하므로 소유·의존 관계 확인 없이 종료하면 안 된다. 3002 리스너는 관측되지 않았다.
호스트 443 리스너는 관측되지 않았다. 운영 eden의 TLS는 GitHub Pages에서 제공하며 호스트 nginx 인증서와 별개다. /etc/letsencrypt/live는 접근 가능한 인증서 목록을 얻지 못했다. 부재로 단정하지 않는다.
정적 앱 운영에는 현재 별도 서버가 필요하지 않다. 기존 서버·DB·포트·방화벽은 모두 보존했다.

## 실제 변경

1. 대상 저장소를 gotripmind-museum-buddy에 별도 clone. 원본 작업 트리와 기존 remote 보존.
2. 상위 OPERATIONS.md에 기본 작업 저장소·서비스·안전 수칙 기록.
3. 새 clone README의 대표 서비스 주소를 eden으로 수정하고 운영 문서 연결.
4. 이 보고서를 docs/OPERATIONS-MIGRATION.md로 추가하고 로컬 커밋. 원격 push 또는 배포 변경 없음.
5. 전용 Ed25519 SSH 키를 상위 .credentials/에 생성(디렉터리 700, 개인키 600). 개인키는 Git 저장소 밖이며 백업·문서에 포함하지 않는다. 공개키: .credentials/gotripmind_ed25519.pub. 새 clone의 local core.sshCommand에 해당 키와 IdentitiesOnly=yes 설정. origin은 등록 전까지 HTTPS 유지.

## 검증

https://eden.gotripmind.com/ 및 /metropolitan-museum-of-art-new-york/index.html 포함 실제 앱·데이터·사진·글꼴 12개 URL 모두 HTTP 200이며 checkout 파일과 바이트 일치. 상세 경로와 SHA256은 asset-checks.json 참조.
가이드 진입 URL: https://eden.gotripmind.com/metropolitan-museum-of-art-new-york/#/guides/metropolitan-museum-of-art-new-york
해시 라우트는 서버에 전송되지 않는다. HTML/JS/데이터 및 기존 단위 테스트 검증까지 수행했고 브라우저의 클릭·지도·로컬 저장 전체 E2E는 미실행.
초기 탐색의 /museum-buddy.json은 404였으나 실제 앱 경로가 아니다. 실제 catalog.json은 200이고 원본과 일치한다.
TLS 호스트명 검증 성공, TLSv1.3, Let's Encrypt YR2, 인증서 만료 2027-03-27 17:05:25 GMT.
npm test: 4개 통과. 신규 배포는 수행하지 않았으며 배포 자동화는 기존 성공 이력과 workflow·운영 파일 비교로 확인했다.

## 백업 및 rollback

상위 migration-records/2026-12-28에 양쪽 저장소의 변경 전 Git bundle과 tracked-source tar.gz, Pages/Actions/권한/DNS/호스트 메타데이터, 운영 HTML 샘플, 검증 결과를 저장했다. 개인키·토큰·환경값·호스트 원본 설정 전문은 포함하지 않는다. Git bundle은 이력 백업이므로 외부 공개하지 않는다. SHA256SUMS.json으로 파일 무결성 확인 가능.
양쪽 bundle은 git bundle verify로 검증한다. 복구는 기존 저장소를 덮어쓰지 말고 별도 디렉터리에 git clone <bundle> <restore-dir> 후 diff로 검토한다.
로컬 문서 변경 rollback은 해당 커밋 revert; 새 clone 사용을 중단해도 기존 서비스에는 영향 없음. 전용 키 설정 rollback: 새 clone에서 git config --local --unset core.sshCommand. 개인키와 기존 연결은 삭제하지 않는다.
향후 운영 파일 rollback은 대상 main에 알려진 정상 커밋의 site/를 복구하는 새 커밋을 만들고 PR/검토 후 push, Actions 성공·URL 비교까지 확인한다. 강제 push하지 않는다.
향후 DNS 변경은 Cloudflare 레코드·TTL·proxy 상태를 먼저 내보낸 후 영향과 복구값을 제시하고 별도 승인받는다. 현재 eden CNAME은 gotripmind.github.io이며 변경 불필요하다. 기존 proxy 상태·TTL 원본은 DNS 관리자 접근이 없어 미백업.
서버 종료·방화벽 변경·저장소 이전은 이번에 실행하지 않았으며, 각각 의존 서비스·규칙 백업·재시작/원복 절차를 작성하고 별도 승인 후에만 진행한다.

## 기존 연결 유지 및 비활성화 후보

jinkimh gh 인증은 유지한다. gotripmind 전용 인증과 push/배포 검증을 끝낸 뒤 이 프로젝트에서만 사용 중단할 후보이며 전역 logout은 다른 프로젝트에 영향이 있어 자동 수행하지 않는다.
museum-buddy 계정의 기존 두 저장소와 Pages는 기존 북마크·직접 링크를 위해 유지한다. gotripmind 안정화, 접근량·소유권·리디렉션 검토 후 비활성화 후보로만 분류한다.
기존 서버는 이 서비스의 의존 관계가 발견되지 않았으나 다른 서비스가 실행 중이므로 비활성화 대상으로 확정하지 않는다.

## 사용자 조치 및 다음 단계

1. gotripmind로 GitHub에 로그인하여 Settings → SSH and GPG keys → New SSH key에 생성한 공개키를 Authentication Key로 등록한다. 저장소 deploy key로 등록하면 계정 전환이 아닌 저장소 전용 접근이므로 계정 키가 기본 선택이다. 개인키는 전달하지 않는다.
2. 키 등록 후 전용 키로 ssh -T git@github.com 실행, greeting이 gotripmind인지 확인하고 git ls-remote 검증. 그때 새 clone origin을 git@github.com:gotripmind/museum-buddy.git으로 전환한다. SSH는 gh API 인증을 바꾸지 않는다.
3. gh auth login으로 gotripmind API 인증 추가/전환. 토큰을 대화에 붙이지 않는다. gh api user와 대상 permissions로 push·설정 관리 권한 확인 후 secrets/variables 이름만 재조회한다.
4. 로컬 운영 문서 커밋 검토 후 대상 main에 push하여 실제 배포 재검증. 현재 jinkimh에는 push 권한이 없어 미수행.
5. 브라우저에서 홈→Met→상세→지도·진행 저장 검증. Cloudflare 담당 계정/zone 권한·TTL/proxy 원본 기록 확보.
6. 필요하면 caddy failed와 기존 서버 서비스의 소유·의존 관계 별도 조사. 서비스 폐기 결정과 전역 인증 삭제는 별도 승인 대상으로 남긴다.

## SSH 공개키 등록 후 연결 확인

사용자가 공개키 등록 완료를 알린 뒤 전용 키로 GitHub SSH 인증을 확인했다. 응답 계정은 gotripmind이며 대상 main의 ls-remote 결과는 기존 운영 커밋 0606caf30061db7da1ad49f74fc4a3211e666136과 일치했다. 새 clone origin을 git@github.com:gotripmind/museum-buddy.git으로 전환했다. 기존 저장소 remote와 전역 SSH 설정은 변경하지 않았다. 위 등록 대기·HTTPS 유지 기록은 이전 조사 시점의 상태다. gh API 인증은 여전히 jinkimh이며 SSH 계정 전환과 별개다. 운영 문서 커밋의 push·배포 결과는 상위 migration-records/2026-12-28/change-record.json에 이어 기록한다.
