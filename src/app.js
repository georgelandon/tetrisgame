import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  createInitialState,
  createPiece,
  getBoardWithActivePiece,
  hardDrop,
  stepGame,
  tryMove,
  tryRotate
} from "./game.js";

const boardCanvas = document.getElementById("board");
const nextCanvas = document.getElementById("next");
const scoreElement = document.getElementById("score");
const statusElement = document.getElementById("status");
const nextPieceNameElement = document.getElementById("nextPieceName");
const restartButton = document.getElementById("restartButton");

const boardContext = boardCanvas.getContext("2d");
const nextContext = nextCanvas.getContext("2d");
const cellSize = boardCanvas.width / BOARD_WIDTH;

let state = createInitialState();
let lastTick = 0;
const dropIntervalMs = 650;

function drawCell(context, x, y, size, fill) {
  context.fillStyle = fill;
  context.fillRect(x * size, y * size, size, size);
  context.strokeStyle = "rgba(29, 29, 29, 0.25)";
  context.strokeRect(x * size, y * size, size, size);
}

function renderBoard() {
  boardContext.clearRect(0, 0, boardCanvas.width, boardCanvas.height);
  const displayBoard = getBoardWithActivePiece(state);

  for (let y = 0; y < BOARD_HEIGHT; y += 1) {
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      const fill = displayBoard[y][x] ?? "#efe7d7";
      drawCell(boardContext, x, y, cellSize, fill);
    }
  }
}

function renderNextPiece() {
  const previewPiece = createPiece(state.nextDefinition);
  const size = 24;
  nextContext.clearRect(0, 0, nextCanvas.width, nextCanvas.height);

  const offsetX = Math.floor((nextCanvas.width - previewPiece.matrix[0].length * size) / 2 / size);
  const offsetY = Math.floor((nextCanvas.height - previewPiece.matrix.length * size) / 2 / size);

  for (let y = 0; y < previewPiece.matrix.length; y += 1) {
    for (let x = 0; x < previewPiece.matrix[y].length; x += 1) {
      if (!previewPiece.matrix[y][x]) {
        continue;
      }

      drawCell(nextContext, x + offsetX, y + offsetY, size, previewPiece.color);
    }
  }

  nextPieceNameElement.textContent = state.nextDefinition.name;
}

function renderHud() {
  scoreElement.textContent = String(state.score);
  statusElement.textContent = state.gameOver ? "Game over. Press R or use Restart Game." : "Game in progress.";
}

function render() {
  renderBoard();
  renderNextPiece();
  renderHud();
}

function restartGame() {
  state = createInitialState();
  lastTick = 0;
  render();
}

function handleAction(action) {
  if (action !== "restart" && state.gameOver) {
    return;
  }

  if (action === "left") {
    state = tryMove(state, -1, 0).state;
  } else if (action === "right") {
    state = tryMove(state, 1, 0).state;
  } else if (action === "down") {
    state = stepGame(state);
  } else if (action === "rotate") {
    state = tryRotate(state).state;
  } else if (action === "drop") {
    state = hardDrop(state);
  } else if (action === "restart") {
    restartGame();
    return;
  }

  render();
}

function tick(timestamp) {
  if (!lastTick) {
    lastTick = timestamp;
  }

  if (!state.gameOver && timestamp - lastTick >= dropIntervalMs) {
    state = stepGame(state);
    lastTick = timestamp;
    render();
  }

  window.requestAnimationFrame(tick);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowdown", "arrowup", " ", "x", "r"].includes(key)) {
    event.preventDefault();
  }

  if (key === "arrowleft") {
    handleAction("left");
  } else if (key === "arrowright") {
    handleAction("right");
  } else if (key === "arrowdown") {
    handleAction("down");
  } else if (key === "arrowup" || key === "x") {
    handleAction("rotate");
  } else if (key === " ") {
    handleAction("drop");
  } else if (key === "r") {
    handleAction("restart");
  }
});

restartButton.addEventListener("click", () => {
  handleAction("restart");
});

render();
window.requestAnimationFrame(tick);
