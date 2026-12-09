# Basketball Playbooks

SSIT / MORE 팀 농구 전술판의 독립 저장소.

- 사이트: https://bjpark-lab.github.io/basketball/
- SSIT (16개): https://bjpark-lab.github.io/basketball/ssit/
- MORE (22개): https://bjpark-lab.github.io/basketball/more/

## 구성

- `ssit/`, `more/`: 전술 데이터와 각 팀의 화면
- `shared/`: 공통 전술판 렌더러 및 스타일
- `ssit/original/`: 원본 HTML 자료
- `plays/`, `horns-pin-down/`: 기존 주소 호환용 리다이렉트
- `tests/`: 데이터 및 브라우저 자동 검증

GitHub Pages의 배포 소스를 GitHub Actions로 설정합니다. main 변경 시 데이터 검증과 Chromium 테스트를 수행하고 통과하면 독립적으로 배포합니다.

## 이전 출처

기존 저장소 [bjpark-lab/bjpark-lab.github.io](https://github.com/bjpark-lab/bjpark-lab.github.io/tree/cae0d65f35151ae4d700ce3b17026a3cbdc76657/basketball)의 `basketball/` 폴더를 옮겼습니다. 이전 기준 커밋: `cae0d65f35151ae4d700ce3b17026a3cbdc76657`.
이전 변경 이력은 해당 저장소에서 확인할 수 있습니다.
