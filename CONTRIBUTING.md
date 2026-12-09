# 전술판 공동 관리

## 팀원 작업 방식

1. Write 권한이 있으면 main이 아닌 작업 브랜치를 생성합니다. Read 권한이면 Fork에서 작업합니다.
2. SSIT는 `ssit/plays.js`, MORE는 `more/plays.js`에서 전술을 추가·수정·삭제합니다.
3. 필요한 경우 테스트의 기존 전술 개수, 필수 전술 ID, 단계 수 등 회귀 검증 기준도 함께 업데이트합니다. 테스트를 무조건 삭제하거나 건너뛰지 않습니다.
4. main을 대상으로 Pull Request를 생성합니다.
5. Playbook validation이 통과하고 @bjpark-lab의 리뷰를 받은 뒤 병합합니다.
6. main 병합 후 GitHub Pages가 자동 배포됩니다(Pages 활성화 필요).

## 관리자 설정 (GitHub 웹 UI에서 적용 필요)

Settings → Rules → Rulesets → New branch ruleset.

- Ruleset name: Protect main
- Enforcement status: Active
- Target branches: main (default branch)
- Require a pull request before merging: on
- Required approvals: 1
- Require review from Code Owners: on
- Dismiss stale pull request approvals when new commits are pushed: on
- Require status checks to pass: on, Playbook validation (PR에서 체크가 한 번 실행된 뒤 선택 가능)
- Restrict deletions / Block force pushes: on
- 팀원은 bypass list에 추가하지 않습니다. 관리자 자신도 예외 없이 적용하려면 bypass list를 비워 둡니다(관리자 자신이 작성한 PR은 다른 유효 리뷰어가 필요할 수 있음).

CODEOWNERS는 리뷰 요청 대상을 지정하는 파일이며, 자체적으로 직접 push나 승인 없는 병합을 차단하지 않습니다. 실제 강제는 위 Ruleset 설정으로 활성화합니다.
