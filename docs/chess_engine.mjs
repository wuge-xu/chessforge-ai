/**
 * ChessForge AI — Dual Xiangqi (9x10) & International Chess (8x8)
 * FEN Parser, Material/Positional Evaluator, Blunder Classifier & Puzzle Engine.
 */

export const XIANGQI_VALUES = {
  K: 10000, k: -10000,
  R: 900,   r: -900,
  C: 450,   c: -450,
  N: 400,   n: -400,
  B: 200,   b: -200,
  A: 200,   a: -200,
  P: 100,   p: -100,
};

export const XIANGQI_LABELS = {
  K: "帅", k: "将",
  R: "车", r: "車",
  C: "炮", c: "砲",
  N: "马", n: "馬",
  B: "相", b: "象",
  A: "仕", a: "士",
  P: "兵", p: "卒",
};

export const CHESS_VALUES = {
  K: 10000, k: -10000,
  Q: 900,   q: -900,
  R: 500,   r: -500,
  B: 330,   b: -330,
  N: 320,   n: -320,
  P: 100,   p: -100,
};

export const CHESS_UNICODE = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

export function parseFenBoard(fen, expectedRows, expectedCols) {
  const parts = String(fen || "").trim().split(/\s+/);
  const rowsRaw = (parts[0] || "").split("/");
  if (rowsRaw.length !== expectedRows) {
    throw new Error(`Invalid FEN: expected ${expectedRows} rows, got ${rowsRaw.length}`);
  }
  const board = [];
  for (const rowStr of rowsRaw) {
    const row = [];
    for (const ch of rowStr) {
      if (ch >= "1" && ch <= "9") {
        for (let i = 0; i < Number(ch); i++) row.push(null);
      } else {
        row.push(ch);
      }
    }
    if (row.length !== expectedCols) {
      throw new Error(`Invalid FEN row '${rowStr}': expected ${expectedCols} cols, got ${row.length}`);
    }
    board.push(row);
  }
  return {
    board,
    sideToMove: parts[1] === "b" ? "b" : "w",
  };
}

export function evaluateXiangqiFen(fen) {
  const { board, sideToMove } = parseFenBoard(fen, 10, 9);
  let score = 0;
  let redPieces = 0;
  let blackPieces = 0;

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (!p) continue;
      let val = XIANGQI_VALUES[p] || 0;
      // River-crossing bonus for Pawns (兵/卒过河翻倍价值)
      if (p === "P" && r <= 4) val += 100;
      if (p === "p" && r >= 5) val -= 100;
      // Center file control bonus for Chariot/Cannon/Knight
      if ("RCN".includes(p) && c >= 2 && c <= 6) val += 25;
      if ("rcn".includes(p) && c >= 2 && c <= 6) val -= 25;
      score += val;
      if (p === p.toUpperCase()) redPieces++;
      else blackPieces++;
    }
  }

  return {
    game: "xiangqi",
    sideToMove,
    centipawns: score,
    advantage: score > 120 ? "红方优势 (Red Ahead)" : score < -120 ? "黑方优势 (Black Ahead)" : "均势 (Equal)",
    redPieces,
    blackPieces,
    board,
  };
}

export function evaluateChessFen(fen) {
  const { board, sideToMove } = parseFenBoard(fen, 8, 8);
  let score = 0;
  let whitePieces = 0;
  let blackPieces = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      let val = CHESS_VALUES[p] || 0;
      // Center 4x4 control bonus
      if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
        val += p === p.toUpperCase() ? 20 : -20;
      }
      score += val;
      if (p === p.toUpperCase()) whitePieces++;
      else blackPieces++;
    }
  }

  return {
    game: "chess",
    sideToMove,
    centipawns: score,
    advantage: score > 100 ? "白方优势 (White Ahead)" : score < -100 ? "黑方优势 (Black Ahead)" : "均势 (Equal)",
    whitePieces,
    blackPieces,
    board,
  };
}

export function classifyMoveSwing(evalBeforeCp, evalAfterCp, moverSide = "w") {
  const delta = moverSide === "w" ? evalAfterCp - evalBeforeCp : evalBeforeCp - evalAfterCp;
  if (delta >= 150) return { label: "妙手 (Brilliant)", code: "brilliant", delta };
  if (delta >= -40) return { label: "好棋 (Good)", code: "good", delta };
  if (delta >= -120) return { label: "不精确 (Inaccuracy)", code: "inaccuracy", delta };
  if (delta >= -250) return { label: "失误 (Mistake)", code: "mistake", delta };
  return { label: "大漏着 (Blunder)", code: "blunder", delta };
}

export const PUZZLES = {
  xiangqi: [
    {
      id: "xq_zhongpao",
      title: "中国象棋残局 · 双车错 / 重炮绝杀",
      fen: "3ak4/4a4/9/9/9/9/9/4C4/3R5/4K3C w",
      hint: "利用中路重炮与底线车配合，注意将帅照面限制！",
      solution: "车六进八（或炮五平五重炮叫杀）",
      tier: "free",
    },
    {
      id: "xq_wocao",
      title: "中国象棋杀法 · 卧槽马配合单车",
      fen: "3ak4/4a4/5N3/9/9/9/9/9/2R6/4K4 w",
      hint: "红马跃至对方士角卧槽位，先将军迫使黑将移位，再车底线绝杀。",
      solution: "马四进三将军，将5平6，车七进八绝杀！",
      tier: "free",
    },
    {
      id: "xq_opening",
      title: "中炮对屏风马 · 经典开局局面评估",
      fen: "r1bakab1r/9/1cn4cn/p1p1p1p1p/9/9/P1P1P1P1P/1C2C2N1/9/RNBAKAB1R w",
      hint: "红方中炮直指中卒，黑方双马护中，先看子力与河界控制。",
      solution: "马二进三出子护中兵，保持先手。",
      tier: "free",
    },
  ],
  chess: [
    {
      id: "ch_backrank",
      title: "国际象棋战术 · 底线闷杀 (Back-Rank Mate)",
      fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
      hint: "黑王被自己的三个兵挡住退路，白车直插底线！",
      solution: "1. Rd8#（底线绝杀）",
      tier: "free",
    },
    {
      id: "ch_fork",
      title: "国际象棋战术 · 骑士抽将 (Royal Knight Fork)",
      fen: "4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1",
      hint: "白马跳到中心格可同时攻击黑王与黑后！",
      solution: "1. Nxd5 或寻找同时攻击王/后的 Nc7+/Nd5 战术格",
      tier: "free",
    },
    {
      id: "ch_sicilian",
      title: "西西里防御 · 中局子力与中心控制",
      fen: "r1bqkbnr/pp1ppppp/2n5/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      hint: "经典开放西西里结构，白方准备 d4 夺取中心。",
      solution: "3. d4 cxd4 4. Nxd4（中心主动权）",
      tier: "free",
    },
  ],
};
