import test from "node:test";
import assert from "node:assert/strict";
import {
  PUZZLES,
  evaluateXiangqiFen,
  evaluateChessFen,
  classifyMoveSwing,
} from "../docs/chess_engine.mjs";

test("evaluates all built-in Xiangqi (9x10) FEN puzzles cleanly", () => {
  for (const p of PUZZLES.xiangqi) {
    const ev = evaluateXiangqiFen(p.fen);
    assert.equal(ev.game, "xiangqi");
    assert.equal(ev.board.length, 10);
    assert.equal(ev.board[0].length, 9);
    assert.ok(ev.redPieces >= 2);
  }
});

test("evaluates all built-in International Chess (8x8) FEN puzzles cleanly", () => {
  for (const p of PUZZLES.chess) {
    const ev = evaluateChessFen(p.fen);
    assert.equal(ev.game, "chess");
    assert.equal(ev.board.length, 8);
    assert.equal(ev.board[0].length, 8);
  }
});

test("Xiangqi river-crossing pawn gets higher evaluation than uncrossed pawn", () => {
  const uncrossed = evaluateXiangqiFen("4k4/9/9/9/9/9/4P4/9/9/4K4 w");
  const crossed = evaluateXiangqiFen("4k4/9/9/4P4/9/9/9/9/9/4K4 w");
  assert.ok(crossed.centipawns > uncrossed.centipawns);
});

test("classifyMoveSwing distinguishes brilliant, good, mistake, and blunder accurately", () => {
  assert.equal(classifyMoveSwing(0, 220, "w").code, "brilliant");
  assert.equal(classifyMoveSwing(50, 35, "w").code, "good");
  assert.equal(classifyMoveSwing(50, -150, "w").code, "mistake");
  assert.equal(classifyMoveSwing(50, -350, "w").code, "blunder");
});
