/* =========================================================
   Tetris MVP - vanilla JS
   ========================================================= */
(function () {
  'use strict';

  var COLS = 10;
  var ROWS = 20;

  var COLORS = {
    I: '#4dd8e6',
    O: '#e6d84d',
    T: '#b24de6',
    S: '#4de665',
    Z: '#e6544d',
    J: '#4d6fe6',
    L: '#e6924d'
  };

  /* Rotation states as [row, col] offsets relative to the piece anchor.
     O only needs one state (visually symmetric) - reused for all 4. */
  var SHAPES = {
    I: [
      [[0, 0], [0, 1], [0, 2], [0, 3]],
      [[0, 0], [1, 0], [2, 0], [3, 0]],
      [[0, 0], [0, 1], [0, 2], [0, 3]],
      [[0, 0], [1, 0], [2, 0], [3, 0]]
    ],
    O: [
      [[0, 0], [0, 1], [1, 0], [1, 1]]
    ],
    T: [
      [[0, 0], [0, 1], [0, 2], [1, 1]],
      [[0, 1], [1, 1], [1, 2], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [0, 1]],
      [[0, 0], [1, 0], [2, 0], [1, 1]]
    ],
    S: [
      [[0, 1], [0, 2], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[0, 1], [0, 2], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1], [2, 1]]
    ],
    Z: [
      [[0, 0], [0, 1], [1, 1], [1, 2]],
      [[0, 1], [1, 0], [1, 1], [2, 0]],
      [[0, 0], [0, 1], [1, 1], [1, 2]],
      [[0, 1], [1, 0], [1, 1], [2, 0]]
    ],
    J: [
      [[0, 0], [1, 0], [1, 1], [1, 2]],
      [[0, 1], [0, 2], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [0, 2]],
      [[0, 0], [0, 1], [1, 0], [2, 0]]
    ],
    L: [
      [[0, 2], [1, 0], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [2, 2]],
      [[1, 0], [1, 1], [1, 2], [0, 0]],
      [[0, 0], [0, 1], [1, 1], [2, 1]]
    ]
  };

  var TYPES = Object.keys(SHAPES);

  var SCORE_TABLE = { 1: 100, 2: 300, 3: 500, 4: 800 };

  var BASE_DROP_INTERVAL = 800;
  var MIN_DROP_INTERVAL = 120;
  var SPEEDUP_PER_LINE = 15;

  /* -------------------------------------------------------
     State
     ------------------------------------------------------- */
  var board = createEmptyBoard();
  var current = null;
  var cellElements = [];
  var boardEl = document.getElementById('board');
  var scoreEl = document.getElementById('score');
  var linesEl = document.getElementById('lines');
  var overlayEl = document.getElementById('game-over-overlay');
  var finalScoreEl = document.getElementById('final-score');
  var restartBtn = document.getElementById('restart-btn');

  var score = 0;
  var linesCleared = 0;
  var dropInterval = BASE_DROP_INTERVAL;
  var dropTimer = 0;
  var lastTime = null;
  var isGameOver = false;
  var rafId = null;
  var keysDown = {};

  /* -------------------------------------------------------
     Board / DOM setup
     ------------------------------------------------------- */
  function createEmptyBoard() {
    var b = [];
    for (var r = 0; r < ROWS; r++) b.push(new Array(COLS).fill(null));
    return b;
  }

  function initBoardDOM() {
    boardEl.innerHTML = '';
    cellElements = [];
    for (var i = 0; i < ROWS * COLS; i++) {
      var cell = document.createElement('div');
      cell.className = 'cell';
      boardEl.appendChild(cell);
      cellElements.push(cell);
    }
  }

  /* -------------------------------------------------------
     Piece geometry / collision
     ------------------------------------------------------- */
  function getPieceCells(piece) {
    var offsets = SHAPES[piece.type][piece.rotation % SHAPES[piece.type].length];
    return offsets.map(function (o) {
      return [piece.row + o[0], piece.col + o[1]];
    });
  }

  function isValidPosition(cells) {
    for (var i = 0; i < cells.length; i++) {
      var r = cells[i][0];
      var c = cells[i][1];
      if (c < 0 || c >= COLS || r >= ROWS) return false;
      if (r < 0) continue; // above the visible board is fine while spawning
      if (board[r][c] !== null) return false;
    }
    return true;
  }

  /* -------------------------------------------------------
     Spawning
     ------------------------------------------------------- */
  function spawnPiece() {
    var type = TYPES[Math.floor(Math.random() * TYPES.length)];
    var shapeWidth = 4; // all rotation offset tables fit within a 4-wide box
    current = {
      type: type,
      rotation: 0,
      row: 0,
      col: Math.floor((COLS - shapeWidth) / 2)
    };

    if (!isValidPosition(getPieceCells(current))) {
      triggerGameOver();
    }
  }

  /* -------------------------------------------------------
     Movement / actions
     ------------------------------------------------------- */
  function moveBy(dRow, dCol) {
    var candidate = { type: current.type, rotation: current.rotation, row: current.row + dRow, col: current.col + dCol };
    if (isValidPosition(getPieceCells(candidate))) {
      current.row = candidate.row;
      current.col = candidate.col;
      return true;
    }
    return false;
  }

  function moveLeft() { moveBy(0, -1); }
  function moveRight() { moveBy(0, 1); }

  function softDrop() {
    if (!moveBy(1, 0)) {
      lockPiece();
    }
  }

  function hardDrop() {
    while (moveBy(1, 0)) { /* keep dropping */ }
    lockPiece();
  }

  function tryRotate() {
    var nextRotation = (current.rotation + 1) % SHAPES[current.type].length;
    var kicks = [0, -1, 1];

    for (var i = 0; i < kicks.length; i++) {
      var candidate = {
        type: current.type,
        rotation: nextRotation,
        row: current.row,
        col: current.col + kicks[i]
      };
      if (isValidPosition(getPieceCells(candidate))) {
        current.rotation = nextRotation;
        current.col = candidate.col;
        return;
      }
    }
    // all attempts failed - rotation rejected, no-op
  }

  function lockPiece() {
    var cells = getPieceCells(current);
    cells.forEach(function (cell) {
      var r = cell[0];
      var c = cell[1];
      if (r >= 0 && r < ROWS) board[r][c] = current.type;
    });

    clearLines();
    spawnPiece();
  }

  /* -------------------------------------------------------
     Line clearing / scoring
     ------------------------------------------------------- */
  function clearLines() {
    var fullRows = [];
    for (var r = 0; r < ROWS; r++) {
      if (board[r].every(function (cell) { return cell !== null; })) {
        fullRows.push(r);
      }
    }

    if (fullRows.length === 0) return;

    fullRows.forEach(function (r) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(null));
    });

    score += SCORE_TABLE[fullRows.length] || fullRows.length * 100;
    linesCleared += fullRows.length;
    dropInterval = Math.max(MIN_DROP_INTERVAL, BASE_DROP_INTERVAL - linesCleared * SPEEDUP_PER_LINE);

    updateScoreDOM();
  }

  function updateScoreDOM() {
    scoreEl.textContent = String(score);
    linesEl.textContent = String(linesCleared);
  }

  /* -------------------------------------------------------
     Game loop
     ------------------------------------------------------- */
  function tickGravity() {
    softDrop();
  }

  function loop(timestamp) {
    if (isGameOver) return;

    if (lastTime === null) lastTime = timestamp;
    var delta = timestamp - lastTime;
    lastTime = timestamp;

    dropTimer += delta;
    if (dropTimer >= dropInterval) {
      tickGravity();
      dropTimer = 0;
    }

    render();
    rafId = requestAnimationFrame(loop);
  }

  /* -------------------------------------------------------
     Rendering
     ------------------------------------------------------- */
  function render() {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var idx = r * COLS + c;
        var type = board[r][c];
        cellElements[idx].style.backgroundColor = type ? COLORS[type] : '';
      }
    }

    if (current) {
      getPieceCells(current).forEach(function (cell) {
        var r = cell[0];
        var c = cell[1];
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
          cellElements[r * COLS + c].style.backgroundColor = COLORS[current.type];
        }
      });
    }
  }

  /* -------------------------------------------------------
     Input
     ------------------------------------------------------- */
  function handleKeyDown(e) {
    if (isGameOver) return;

    var key = e.key;
    var singleFireKeys = ['ArrowUp', ' ', 'Spacebar'];

    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].indexOf(key) !== -1) {
      e.preventDefault();
    }

    if (singleFireKeys.indexOf(key) !== -1) {
      if (keysDown[key]) return;
      keysDown[key] = true;
    }

    switch (key) {
      case 'ArrowLeft':
        moveLeft();
        break;
      case 'ArrowRight':
        moveRight();
        break;
      case 'ArrowDown':
        softDrop();
        dropTimer = 0;
        break;
      case 'ArrowUp':
        tryRotate();
        break;
      case ' ':
      case 'Spacebar':
        hardDrop();
        dropTimer = 0;
        break;
      default:
        return;
    }

    render();
  }

  function handleKeyUp(e) {
    delete keysDown[e.key];
  }

  /* -------------------------------------------------------
     Game over / restart
     ------------------------------------------------------- */
  function triggerGameOver() {
    isGameOver = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    finalScoreEl.textContent = String(score);
    overlayEl.classList.remove('hidden');
  }

  function restart() {
    board = createEmptyBoard();
    score = 0;
    linesCleared = 0;
    dropInterval = BASE_DROP_INTERVAL;
    dropTimer = 0;
    lastTime = null;
    isGameOver = false;
    keysDown = {};

    updateScoreDOM();
    overlayEl.classList.add('hidden');
    spawnPiece();
    render();
    rafId = requestAnimationFrame(loop);
  }

  /* -------------------------------------------------------
     Bootstrap
     ------------------------------------------------------- */
  initBoardDOM();
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  restartBtn.addEventListener('click', restart);

  restart();
})();
