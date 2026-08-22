# Tetris MVP — 브라우저 실행형 테트리스

## Context

사용자는 `day01/` 아래에 브라우저에서 바로 실행 가능한 최소 기능(MVP) 테트리스를 원한다. 요구사항: 점수 표시, 블록 이동 등 최소 기능만. 고급 기능(홀드, 고스트 피스, SRS 벽차기, 사운드 등)은 불필요. 앞서 만든 `personal_landing/`과 같은 폴더 아래(`day01/tetris/`)에, 같은 파일 분리 관례(HTML/CSS/JS 3개 파일, 빌드 도구 없음)를 따라 만든다.

탐색 결과: `day01/`에는 아직 `tetris` 폴더/파일이 없어 충돌 없음. 저장소 어디에도 코딩 컨벤션을 강제하는 `CLAUDE.md`는 없고, `personal_landing/WORKFLOW.md`처럼 "원본 프롬프트 + 결과 요약"을 기록하는 관례가 있다.

## 결과물 위치

```
day01/tetris/
├── index.html
├── css/style.css
└── js/main.js
```

빌드 도구 없음, 외부 라이브러리 없음. `file://`로 직접 열어도 동작해야 한다.

## 핵심 설계 결정

- **보드 표현**: `ROWS=20, COLS=10`인 2차원 배열 `board[r][c]`, 빈 칸은 `null`, 채워진 칸은 조각 타입 문자열(`'T'`, `'I'` 등)을 저장. 색상은 렌더링 시 `COLORS` 맵에서 조회.
- **테트로미노 데이터**: 7종(I,O,T,S,Z,J,L)을 회전 상태별 `[row,col]` 오프셋 배열 4개(O는 1개로 재사용)로 하드코딩. 런타임 행렬 회전 연산은 쓰지 않음 — 버그 여지를 줄이기 위함.
- **회전**: 회전 후 `isValidPosition()`으로 제자리 → 왼쪽 1칸 → 오른쪽 1칸 순으로 시도, 전부 실패하면 회전 무시(no-op). SRS 벽차기는 구현하지 않음.
- **게임 루프**: `requestAnimationFrame` 단일 루프 + delta-time 누적 방식으로 낙하 타이밍(`dropInterval`, 기본 800ms)과 렌더링을 분리. `setInterval`은 별도로 쓰지 않음(이중 타이머로 인한 상태 충돌 방지).
- **렌더링**: `<canvas>`가 아니라 **CSS Grid + `div.cell` 200개**를 DOM에 미리 생성해두고 매 프레임 배경색만 갱신. MVP 규모(200칸)에서 캔버스보다 단순하고, `personal_landing/`과 같이 "CSS가 시각적 요소를 담당"하는 스타일에도 맞음.
- **입력**: `keydown` 리스너 하나로 방향키(이동/소프트드롭) + 회전키 처리. 좌우/소프트드롭은 브라우저 기본 키 반복을 그대로 활용(자연스러운 홀드 이동), 회전만 `keysDown` Set으로 중복 입력을 걸러 한 번 누르면 한 번만 회전. 방향키/스페이스는 `preventDefault()`로 페이지 스크롤 방지.
- **라인 클리어 + 점수**: 매 칸이 채워진 행을 찾아 `splice`로 제거 후 빈 행을 위에 `unshift`. 점수는 동시 클리어 줄 수 기준 표(1줄 100 / 2줄 300 / 3줄 500 / 4줄 800).
- **락 & 게임오버**: 조각이 한 칸도 못 내려가면 그 자리에 보드에 병합(락) → 라인 클리어 → 새 조각 스폰 → 스폰 위치가 이미 막혀 있으면 게임오버. 락 딜레이는 두지 않음(즉시 락, MVP 단순화).
- **재시작**: 게임오버 시 `requestAnimationFrame` 루프를 멈추고 오버레이(최종 점수 + Restart 버튼) 표시. 버튼 클릭 시 상태 초기화 후 루프 재시작.

## `js/main.js` 함수 구성 (호출 관계)

- 상수/데이터: `COLS`, `ROWS`, `SHAPES`, `COLORS`, `SCORE_TABLE`
- 초기화: `initBoardDOM()`, `createEmptyBoard()`, `spawnPiece()`, `init()`/`restart()`
- 충돌/기하: `getPieceCells(piece)`, `isValidPosition(cells)`
- 동작: `moveLeft()`, `moveRight()`, `softDrop()`, `hardDrop()`(nice-to-have), `tryRotate()`, `lockPiece()`
- 클리어/점수: `clearLines()`, `updateScoreDOM()`
- 루프: `loop(timestamp)`, `tickGravity()`
- 렌더: `render()`
- 입력: `handleKeyDown(e)`, `handleKeyUp(e)`
- 게임오버: `checkGameOver()`, `showGameOverOverlay()`, `hideGameOverOverlay()`
- 부트스트랩: 파일 하단에서 DOM 생성 → 초기화 → 리스너 등록 → 루프 시작

호출 흐름: `handleKeyDown` → 이동/회전 함수 → `isValidPosition`/`getPieceCells` → (실패 시) `lockPiece` → `clearLines` + `spawnPiece` → `checkGameOver`. `loop`는 매 프레임 `tickGravity`(동일한 락 경로 재사용) + `render` 호출.

## `index.html` / `css/style.css` 개요

- `index.html`: `<link>`로 CSS 연결, `<div id="board">`(빈 상태, JS가 200개 셀 생성), 점수 표시 `<div id="score">`, 조작키 안내 텍스트, 게임오버 오버레이(`#game-over-overlay`, 기본 숨김) + Restart 버튼, 마지막에 `<script src="js/main.js">`. 인라인 style/script 없음.
- `css/style.css`: `#board`를 CSS Grid로 10x20 셀 배치, `.cell` 기본/빈칸 스타일, 오버레이 모달 스타일, 페이지 전체 레이아웃(가운데 정렬, 최소한의 다크 톤).

## 검증 계획 (브라우저 실제 실행)

이전 작업에서 이미 구축해 둔 headless Chromium 환경(`LD_LIBRARY_PATH`로 로컬 추출한 `libnspr4`/`libnss3`/`libasound2`, `python3 -m http.server`)을 재사용해 Playwright로 직접 플레이하며 확인:

1. 로드 시 빈 10x20 보드, 점수 0, 조각 스폰 확인
2. 좌/우 이동이 벽에서 정확히 멈추는지
3. 소프트드롭이 바닥/블록을 통과하지 않는지
4. 회전이 벽/바닥 근처에서 안전하게 동작(무효 시 no-op)하는지
5. 쌓인 블록 위에 새 조각이 올바르게 안착하는지
6. 한 줄 클리어 시 점수 +100, 위 블록이 한 칸씩 내려오는지
7. 2/3/4줄 동시 클리어 시 점수 표(300/500/800)가 정확히 적용되는지
8. 게임오버(스폰 불가) 시 오버레이+최종 점수 표시, 루프 정지
9. Restart 클릭 후 보드/점수 초기화 및 재플레이 가능 확인
10. DevTools 콘솔에 에러 없는지(키 연타, 벽에서 회전 등 엣지 케이스 포함)
