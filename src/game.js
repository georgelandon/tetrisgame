export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const PIECES = [
  {
    name: "Hero/Line Piece",
    color: "#4e8f87",
    shape: [
      [1, 1, 1, 1]
    ]
  },
  {
    name: "Smashboy/Square",
    color: "#d6a531",
    shape: [
      [1, 1],
      [1, 1]
    ]
  },
  {
    name: "Teewee",
    color: "#9b5c8f",
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ]
  },
  {
    name: "Rhode Island Z",
    color: "#bd5c47",
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ]
  },
  {
    name: "Cleveland Z",
    color: "#6b8a3c",
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ]
  },
  {
    name: "Blue Ricky",
    color: "#4267b2",
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ]
  },
  {
    name: "Orange Ricky",
    color: "#d9762e",
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ]
  }
];

export function createEmptyBoard() {
  return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
}

export function cloneMatrix(matrix) {
  return matrix.map((row) => [...row]);
}

export function rotateMatrix(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      rotated[x][rows - 1 - y] = matrix[y][x];
    }
  }

  return rotated;
}

export function createPiece(definition) {
  return {
    name: definition.name,
    color: definition.color,
    matrix: cloneMatrix(definition.shape),
    x: Math.floor((BOARD_WIDTH - definition.shape[0].length) / 2),
    y: 0
  };
}

export function createBag() {
  const bag = [...PIECES];

  for (let i = bag.length - 1; i > 0; i -= 1) {
    const swapIndex = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[swapIndex]] = [bag[swapIndex], bag[i]];
  }

  return bag;
}

export function takeNextDefinition(queue) {
  const nextQueue = [...queue];

  if (nextQueue.length === 0) {
    nextQueue.push(...createBag());
  }

  return {
    definition: nextQueue.shift(),
    queue: nextQueue
  };
}

export function hasCollision(board, piece, offsetX = 0, offsetY = 0, matrix = piece.matrix) {
  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) {
        continue;
      }

      const boardX = piece.x + x + offsetX;
      const boardY = piece.y + y + offsetY;

      if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
        return true;
      }

      if (boardY >= 0 && board[boardY][boardX]) {
        return true;
      }
    }
  }

  return false;
}

export function mergePiece(board, piece) {
  const nextBoard = board.map((row) => [...row]);

  for (let y = 0; y < piece.matrix.length; y += 1) {
    for (let x = 0; x < piece.matrix[y].length; x += 1) {
      if (!piece.matrix[y][x]) {
        continue;
      }

      const boardX = piece.x + x;
      const boardY = piece.y + y;

      if (boardY >= 0) {
        nextBoard[boardY][boardX] = piece.color;
      }
    }
  }

  return nextBoard;
}

export function clearLines(board) {
  const keptRows = board.filter((row) => row.some((cell) => cell === null));
  const clearedLines = BOARD_HEIGHT - keptRows.length;
  const padding = Array.from({ length: clearedLines }, () => Array(BOARD_WIDTH).fill(null));

  return {
    board: [...padding, ...keptRows],
    clearedLines
  };
}

export function scoreLines(clearedLines) {
  if (clearedLines === 1) {
    return 100;
  }

  if (clearedLines === 2) {
    return 300;
  }

  if (clearedLines === 3) {
    return 500;
  }

  if (clearedLines >= 4) {
    return 800;
  }

  return 0;
}

export function spawnPiece(queue) {
  const currentPick = takeNextDefinition(queue);
  const previewPick = takeNextDefinition(currentPick.queue);

  return {
    piece: createPiece(currentPick.definition),
    nextDefinition: previewPick.definition,
    queue: previewPick.queue
  };
}

export function createInitialState() {
  const { piece, nextDefinition, queue } = spawnPiece(createBag());

  return {
    board: createEmptyBoard(),
    activePiece: piece,
    nextDefinition,
    queue,
    score: 0,
    gameOver: false
  };
}

export function tryMove(state, offsetX, offsetY) {
  if (hasCollision(state.board, state.activePiece, offsetX, offsetY)) {
    return {
      moved: false,
      state
    };
  }

  return {
    moved: true,
    state: {
      ...state,
      activePiece: {
        ...state.activePiece,
        x: state.activePiece.x + offsetX,
        y: state.activePiece.y + offsetY
      }
    }
  };
}

export function tryRotate(state) {
  const rotated = rotateMatrix(state.activePiece.matrix);
  const kickOffsets = [0, -1, 1, -2, 2];

  for (const offsetX of kickOffsets) {
    if (!hasCollision(state.board, state.activePiece, offsetX, 0, rotated)) {
      return {
        rotated: true,
        state: {
          ...state,
          activePiece: {
            ...state.activePiece,
            x: state.activePiece.x + offsetX,
            matrix: rotated
          }
        }
      };
    }
  }

  return {
    rotated: false,
    state
  };
}

export function lockActivePiece(state) {
  const mergedBoard = mergePiece(state.board, state.activePiece);
  const { board, clearedLines } = clearLines(mergedBoard);
  const { piece, nextDefinition, queue } = spawnPiece([state.nextDefinition, ...state.queue]);
  const gameOver = hasCollision(board, piece);

  return {
    board,
    activePiece: piece,
    nextDefinition,
    queue,
    score: state.score + scoreLines(clearedLines),
    gameOver
  };
}

export function stepGame(state) {
  const moved = tryMove(state, 0, 1);

  if (moved.moved) {
    return moved.state;
  }

  return lockActivePiece(state);
}

export function hardDrop(state) {
  let nextState = state;

  while (true) {
    const moved = tryMove(nextState, 0, 1);

    if (!moved.moved) {
      return lockActivePiece(nextState);
    }

    nextState = moved.state;
  }
}

export function getBoardWithActivePiece(state) {
  return mergePiece(state.board, state.activePiece);
}
