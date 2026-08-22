# GitHub Pages 배포 가이드

이 프로젝트는 빌드 없이 동작하는 순수 정적 파일(HTML/CSS/JS)이라 GitHub Pages로 바로 배포할 수 있습니다.
`index.html`이 CSS/JS를 상대경로(`css/style.css`, `js/main.js`)로 불러오므로 어떤 저장소/경로에서 서빙되어도 그대로 동작합니다.

- GitHub 계정: `seedevk8s`
- 배포용 저장소: `tetris` (개인 계정에 새로 생성)
- 배포 후 접속 주소: `https://seedevk8s.github.io/tetris/`

## 순서

### 1. GitHub에서 새 저장소 생성

1. https://github.com/new 접속 (계정: `seedevk8s`)
2. Repository name: `tetris`
3. Public 선택
4. **"Add a README file" 등 초기화 옵션은 모두 체크 해제** (빈 저장소로 생성 — 이후 로컬에서 푸시할 때 충돌 방지)
5. **Create repository** 클릭

### 2. 로컬에 배포용 폴더 준비

이 모노레포의 `tetris/` 폴더 내용을 별도 폴더로 복사합니다.

```bash
mkdir -p ~/deploy/tetris
cp -r /home/ubuntu/work/kosa-vibecoding-2026-4th/src/exercise/hojin/day01/tetris/* ~/deploy/tetris/
cd ~/deploy/tetris
```

### 3. 새 git 저장소로 초기화하고 커밋

```bash
git init
git add .
git commit -m "Deploy tetris to GitHub Pages"
git branch -M main
```

### 4. GitHub 원격 저장소 연결 후 푸시 (SSH)

이 환경의 git은 SSH 인증을 사용하므로, 원격 주소도 SSH 형식(`git@github.com:...`)으로 등록합니다.

```bash
# (선택) SSH 인증이 정상 동작하는지 먼저 확인
ssh -T git@github.com
# "Hi seedevk8s! You've successfully authenticated..." 메시지가 뜨면 정상

git remote add origin git@github.com:seedevk8s/tetris.git
git push -u origin main
```

> 만약 `seedevk8s` 계정용 SSH 키가 별도로 등록되어 있지 않다면, 기존에 이 모노레포(`weable-kosa/kosa-vibecoding-2026-4th`)를 push할 때 쓰던 것과 같은 키를 그대로 사용할 수 있습니다 (같은 계정이라면 GitHub에 등록된 키를 그대로 인식합니다).

### 5. GitHub Pages 활성화

1. https://github.com/seedevk8s/tetris → **Settings → Pages**
2. **Source**: `Deploy from a branch`
3. **Branch**: `main`, 폴더: `/ (root)`
4. **Save**

### 6. 접속 확인

몇 분 후 아래 주소에서 접속 가능합니다.

```
https://seedevk8s.github.io/tetris/
```

## 배포 후 확인할 점

- 보드가 정상적으로 렌더링되는지, 키보드 조작(←/→/↓/↑/Space)이 동작하는지 확인
- 브라우저 개발자 도구 콘솔에 404나 에러가 없는지 확인 (경로 문제가 있다면 대부분 여기서 드러남)
- 변경사항이 안 보이면 캐시 때문일 수 있으니 강력 새로고침(Ctrl+Shift+R) 후 재확인

## 이후 업데이트 방법

이 배포용 저장소(`seedevk8s/tetris`)는 모노레포와 별도의 독립된 저장소입니다. 게임을 수정한 뒤 배포에 반영하려면, 모노레포의 `tetris/` 폴더 변경 내용을 다시 `~/deploy/tetris/`로 복사하고 커밋·푸시하면 됩니다.

```bash
cp -r /home/ubuntu/work/kosa-vibecoding-2026-4th/src/exercise/hojin/day01/tetris/* ~/deploy/tetris/
cd ~/deploy/tetris
git add .
git commit -m "Update tetris"
git push
```

## 참고

- 배포용 빌드 스텝은 없습니다 — 정적 파일을 그대로 푸시하면 됩니다.
- 실행/조작 방법은 `README.md`, 구현 배경은 `PLAN.md`, 코드 구조는 `CLAUDE.md`를 참고하세요.
