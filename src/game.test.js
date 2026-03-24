import assert from "node:assert/strict";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PIECES,
  clearLines,
  createEmptyBoard,
  createPiece,
  hasCollision,
  rotateMatrix,
  scoreLines,
  tryMove
} from "./game.js";

function test(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error.message);
    process.exitCode = 1;
  }
}

test("all seven tetrominoes use the requested names", () => {
  const names = PIECES.map((piece) => piece.name);

  assert.deepEqual(names, [
    "Hero/Line Piece",
    "Smashboy/Square",
    "Teewee",
    "Rhode Island Z",
    "Cleveland Z",
    "Blue Ricky",
    "Orange Ricky"
  ]);
});

test("rotation turns the Hero/Line Piece vertical", () => {
  const hero = createPiece(PIECES[0]);
  const rotated = rotateMatrix(hero.matrix);

  assert.equal(rotated.length, 4);
  assert.equal(rotated[0].length, 1);
});

test("movement stops at the left wall", () => {
  const piece = createPiece(PIECES[1]);
  piece.x = 0;

  const moved = tryMove({
    board: createEmptyBoard(),
    activePiece: piece
  }, -1, 0);

  assert.equal(moved.moved, false);
});

test("collision detects occupied cells", () => {
  const board = createEmptyBoard();
  const piece = createPiece(PIECES[1]);
  board[piece.y][piece.x] = "#000";

  assert.equal(hasCollision(board, piece), true);
});

test("line clearing removes a filled row and preserves board size", () => {
  const board = createEmptyBoard();
  board[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("#123");

  const cleared = clearLines(board);

  assert.equal(cleared.clearedLines, 1);
  assert.equal(cleared.board.length, BOARD_HEIGHT);
  assert.equal(cleared.board[0].every((cell) => cell === null), true);
});

test("scoring matches classic clears", () => {
  assert.equal(scoreLines(1), 100);
  assert.equal(scoreLines(2), 300);
  assert.equal(scoreLines(3), 500);
  assert.equal(scoreLines(4), 800);
});
