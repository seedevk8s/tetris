# tetris 작업 기록 (WORKFLOW)

바이브 코딩으로 브라우저 실행형 테트리스 MVP를 만든 과정입니다.
**프롬프트는 입력한 원본 그대로**, 결과는 요약해서 정리했습니다.

- 작업일: 2026-08-22
- 작업 폴더: `src/exercise/hojin/day01/tetris`
- 결과물: `index.html`, `css/style.css`, `js/main.js`, `PLAN.md`, `README.md` (외부 프레임워크/빌드 도구 없음)

---

## 1. 요구사항 정의 + 계획 수립 (Plan Mode)

> 누구나 브라우저에서 바로 실행할 수 있는 간단한 프론트엔드 웹 사이트 디자인을 가진 테트리스 애플리케이션을 만들어줘. 고급 기능은 필요 없고, 점수 표시, 블록 이동 기능 등 최소한의 기능만 갖춘 MVP 버전이면 충분해. tetris라는 폴더를 만들고 그 밑에 파일을 저장해줘

**결과 요약**

Plan Mode에서 다음 순서로 계획을 세움.

1. **탐색 (Explore agent)** — `day01/` 구조 확인. `personal_landing/`이 `index.html` / `css/style.css` / `js/main.js`로 파일을 분리하는 관례와 `WORKFLOW.md`로 세션을 기록하는 관례가 있음을 확인. `tetris` 폴더/파일 충돌 없음, 저장소에 코딩 컨벤션을 강제하는 `CLAUDE.md`도 없음을 확인.
2. **설계 (Plan agent)** — MVP 범위에 맞춘 구체적 구현 계획 수립
   - 보드: `10x20` 2차원 배열, 빈칸은 `null`, 채워진 칸은 조각 타입 문자열
   - 테트로미노: 7종(I,O,T,S,Z,J,L)을 회전 상태별 `[row,col]` 오프셋 배열로 하드코딩 (런타임 행렬 회전 연산 없음 → 버그 여지 축소)
   - 회전: 제자리 → 좌 1칸 → 우 1칸 순으로 시도하는 간이 킥, 실패 시 무시(no-op). SRS 벽차기는 구현하지 않음
   - 게임 루프: `requestAnimationFrame` + delta-time 누적 방식으로 낙하 타이밍과 렌더링 분리
   - 렌더링: `<canvas>` 대신 **CSS Grid + `div.cell` 200개**(DOM 방식) — MVP 규모에서 더 단순하고 `personal_landing/`과 스타일 일관성 유지
   - 입력: `keydown` 하나로 처리, 좌우/소프트드롭은 브라우저 기본 키 반복 활용, 회전/하드드롭만 중복 입력 방지
   - 줄 클리어: 꽉 찬 행을 찾아 `splice` + `unshift`로 제거·보충, 동시 클리어 줄 수 기준 점수표(1줄 100/2줄 300/3줄 500/4줄 800)
   - 게임오버: 새 조각 스폰 위치가 막히면 종료, 오버레이 + Restart 버튼으로 재시작
3. 계획을 `/home/ubuntu/.claude/plans/delegated-swinging-mountain.md`에 작성.

---

## 2. 계획 저장 + 구현 시작

> 이 계획을 PLAN.md로 저장하고 이제 구현해보자

**결과 요약**

- 계획 파일을 `tetris/PLAN.md`로 복사
- `tetris/index.html`, `tetris/css/style.css`, `tetris/js/main.js` 작성 (계획대로 파일 3개 분리, 다크 톤 UI)
- `node --check`로 JS 문법 확인
- 헤드리스 Chromium(이전 `personal_landing` 작업에서 만들어둔 `LD_LIBRARY_PATH` 기반 로컬 라이브러리 + 정적 서버 환경 재사용)으로 실제 브라우저 플레이를 검증
  - 좌우 이동이 양쪽 벽에서 정확히 멈춤 (충돌 없음)
  - 회전이 벽 근처에서도 안전하게 동작 (무효 시 no-op, 조각이 사라지거나 깨지지 않음)
  - 60회 연속 하드드롭으로 타워가 쌓여 정상적으로 게임오버 발생
  - Restart 후 점수/줄 수 초기화, 새 조각 스폰, 재플레이 정상 동작
  - 전 구간 콘솔 에러 0건
  - 무작위 낙하만으로는 줄이 잘 완성되지 않아(같은 컬럼에 몰려 쌓임), `clearLines()`와 동일한 알고리즘을 별도 Node 스크립트로 유닛 테스트 — 1줄/4줄 동시/비연속 2줄 클리어 모두 점수·행 이동이 정확함을 확인
- 검증에 사용한 브라우저·스크린샷·서버는 세션 종료 후 정리(서버 프로세스 kill)

---

## 3. README 작성

> 이 게임에 대한 내용과 실행방법을 정리해서 README.md로 저장해줘

**결과 요약**

`tetris/README.md` 작성 — 게임 소개, 실행 방법(파일 직접 열기 / `python3 -m http.server`로 정적 서버 실행), 조작키 표, MVP 기능 범위, 파일 구조를 정리.

---

## 4. 작업 기록 저장 + 커밋/푸시

> 지금까지 작업한 프롬프트와 결과를 정리해서 WORKFLOW.md로 저장해줘. 프롬프트는 원본 그대로 저장하고, 결과는 요약해서 저장해주면 되. 저장 후에는 commit & push 해줘

**결과 요약** — 이 문서(`WORKFLOW.md`) 작성 후 `tetris/` 전체를 커밋하고 원격 저장소로 푸시.

---

## 파일 구조

```
tetris/
├── index.html      # 구조 (보드, 점수판, 조작 안내, 게임오버 오버레이)
├── css/style.css   # 스타일 (CSS Grid 보드, 색상, 반응형 레이아웃)
├── js/main.js      # 게임 로직 (상태, 충돌, 회전, 낙하, 줄 삭제, 입력)
├── PLAN.md         # 구현 계획 문서
├── README.md       # 게임 소개 + 실행 방법
└── WORKFLOW.md     # 이 문서
```

---

## 5. CLAUDE.md 생성 + 작업 규칙 설정

> tetris 폴더에 CLAUDE.md 파일을 만들어줘. 앞으로 입력하는 모든 프롬프트에 대해서, 프롬프트 원본과 그 요약된 결과를 WORKFLOW.md에 저장하게 해줘. git pull을 할때는 rebase를 하지 말고 merge로 처리하게 해줘.

**결과 요약**

- `tetris/CLAUDE.md` 작성 — 실행 방법(`python3 -m http.server`, `node --check`로 문법 확인), 아키텍처 개요(단일 IIFE 구조의 `js/main.js` 안에서 상태·충돌·회전·게임 루프·락/클리어/스폰 순환·렌더링·입력·재시작이 어떻게 연결되는지)를 정리.
- 앞으로의 작업 규칙 2가지를 `CLAUDE.md`에 명시:
  1. 이후 모든 프롬프트는 원본 그대로 + 결과 요약을 `WORKFLOW.md`에 기록 (이번 항목부터 바로 적용)
  2. `git pull`은 rebase 대신 merge로 처리 (`git pull --no-rebase` 또는 `pull.rebase false`)

---

## 6. GitHub Pages 배포 가이드 작성

> tetris 어플리케이션을 github pages에 배포하려고 하는데, 그 방법을 정리해서 DEPLOY.md로 저장해줘

**결과 요약**

`tetris/DEPLOY.md` 작성. `index.html`이 CSS/JS를 상대경로로 불러오므로 어떤 하위 경로에 배포해도 그대로 동작함을 확인하고, 이 저장소가 여러 수강생이 함께 쓰는 모노레포라는 점을 고려해 두 가지 방법을 정리:

- **방법 A (권장)** — 저장소 자체를 Pages로 설정(Settings → Pages → `main` / root), `.../src/exercise/hojin/day01/tetris/` 하위 경로로 접속. 다른 수강생 폴더와 충돌 없음. 저장소 관리자 권한 필요.
- **방법 B** — `tetris/` 폴더만 개인 저장소로 복사해 독립적으로 배포(모노레포 Pages 설정을 건드리지 않는 대안).
- 배포 후 확인 사항(콘솔 에러, 캐시 새로고침)과 관련 문서(`README.md`/`PLAN.md`/`CLAUDE.md`) 링크를 정리.

---

## 7. 개인 저장소 배포 가이드로 재정리 (SSH 인증 반영)

> 나의 github 계정은 seedevk8s이고 repo는 tetris로 할거야. 방법 A로 해서 배포하는 방법을 순서대로 정리하고 방법 B는 삭제해줘.
>
> 그리고 git은 ssh 인증을 하고 있으니 그거에 맞춰서 문서를 작성해줘

**결과 요약**

- 제공된 계정(`seedevk8s`)·저장소명(`tetris`)은 개인 저장소 배포 방식이므로, 이전 문서의 "두 가지 방법(A/B)" 구조를 없애고 **개인 저장소(`seedevk8s/tetris`) 배포 절차 하나**로 `DEPLOY.md`를 재작성:
  1. GitHub에서 `seedevk8s/tetris` 빈 저장소 생성
  2. 모노레포의 `tetris/` 폴더 내용을 별도 폴더로 복사
  3. 새 git 저장소로 초기화 + 커밋
  4. SSH 원격(`git@github.com:seedevk8s/tetris.git`) 연결 후 푸시
  5. Settings → Pages에서 `main` / root로 활성화
  6. `https://seedevk8s.github.io/tetris/` 접속 확인
  7. 이후 모노레포에서 수정한 내용을 배포 저장소로 다시 복사·푸시하는 업데이트 절차
- 추가 요청에 따라 원격 연결 방식을 **SSH로 통일** — HTTPS 대안 문구를 제거하고, `ssh -T git@github.com`으로 인증 상태를 먼저 확인하는 단계와 기존 모노레포 push에 쓰던 키를 그대로 쓸 수 있다는 안내를 추가.
