// 参数可修改
const ROWS = 9;
const COLS = 9;
const MINES = 10;

let board = [];
let minesMap = [];
let openCount = 0;
let flagCount = 0;
let gameOver = false;

const boardDiv = document.getElementById("game-board");
const restartBtn = document.getElementById("restart");
const mineCounter = document.getElementById("mine-counter");

// 用于生成、布局棋盘
function renderBoard() {
  boardDiv.innerHTML = "";
  boardDiv.style.gridTemplateRows = `repeat(${ROWS}, 1fr)`;
  boardDiv.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;

      // 左键点击 -> 挖掘
      cell.onclick = () => {
        handleOpen(cell);
      };

      // 右键点击（或长按手机） -> 标记
      cell.addEventListener('contextmenu', e => {
        e.preventDefault();
        handleFlag(cell);
      });
      cell.addEventListener('touchstart', handleTouchStart, {passive:true});
      cell.addEventListener('touchend', e => {
        if (cell._longPressTimer) {
          clearTimeout(cell._longPressTimer);
          cell._longPressTimer = null;
        }
      }, {passive:true});

      boardDiv.appendChild(cell);
    }
  }
}

// 手机长按标记
function handleTouchStart(e) {
  if (gameOver) return;
  const cell = e.target;
  cell._longPressTimer = setTimeout(() => {
    handleFlag(cell);
  }, 600);
}

// 初始化地图与雷
function initGame() {
  board = [];
  minesMap = [];
  openCount = 0;
  flagCount = 0;
  gameOver = false;
  renderBoard();

  // 随机雷分布
  let minesArr = Array(ROWS * COLS).fill(false);
  let posSet = new Set();
  while (posSet.size < MINES) {
    let pos = Math.floor(Math.random() * ROWS * COLS);
    if (!posSet.has(pos)) {
      minesArr[pos] = true;
      posSet.add(pos);
    }
  }
  for (let r = 0; r < ROWS; r++) {
    minesMap[r] = [];
    board[r] = [];
    for (let c = 0; c < COLS; c++) {
      minesMap[r][c] = minesArr[r * COLS + c];
      board[r][c] = { open: false, flag: false };
    }
  }
  updateCounter();
}

// 格子插旗
function handleFlag(cell) {
  if (gameOver) return;
  const r = parseInt(cell.dataset.row);
  const c = parseInt(cell.dataset.col);
  if (board[r][c].open) return;

  if (board[r][c].flag) {
    board[r][c].flag = false;
    cell.classList.remove("flag");
    cell.textContent = "";
    flagCount--;
  } else {
    board[r][c].flag = true;
    cell.classList.add("flag");
    cell.textContent = "🚩";
    flagCount++;
  }
  updateCounter();
}

// 格子挖掘
function handleOpen(cell) {
  if (gameOver) return;
  const r = parseInt(cell.dataset.row);
  const c = parseInt(cell.dataset.col);
  if (board[r][c].open || board[r][c].flag) return;

  cell.classList.add("open");
  board[r][c].open = true;
  cell.textContent = "";

  if (minesMap[r][c]) {
    cell.classList.add("mine");
    cell.textContent = "💣";
    revealAllMines();
    setTimeout(() => alert("游戏失败！"), 90);
    gameOver = true;
    return;
  }
  openCount++;
  const minesNear = countMines(r, c);
  cell.textContent = minesNear > 0 ? minesNear : "";

  if (minesNear === 0) {
    openAround(r, c);
  }
  if (openCount === ROWS * COLS - MINES) {
    revealAllMines();
    setTimeout(() => alert("恭喜通关！"), 90);
    gameOver = true;
  }
}

// 计算周围多少雷
function countMines(r, c) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
        if (minesMap[nr][nc]) count++;
      }
    }
  }
  return count;
}

// 打开空白区块
function openAround(r, c) {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
        const neighborCell = document.querySelector(
          `.cell[data-row='${nr}'][data-col='${nc}']`
        );
        if (!board[nr][nc].open && !board[nr][nc].flag) {
          handleOpen(neighborCell);
        }
      }
    }
  }
}

// 展示所有雷
function revealAllMines() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (minesMap[r][c]) {
        const cell = document.querySelector(
          `.cell[data-row='${r}'][data-col='${c}']`
        );
        cell.classList.add("mine");
        cell.textContent = "💣";
      }
    }
  }
  updateCounter();
}

// 更新页面雷数
function updateCounter() {
  mineCounter.textContent = `剩余雷数：${MINES - flagCount}`;
}

restartBtn.onclick = initGame;
window.onload = initGame;