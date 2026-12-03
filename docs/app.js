import {
  PUZZLES,
  XIANGQI_LABELS,
  CHESS_UNICODE,
  evaluateXiangqiFen,
  evaluateChessFen,
} from "./chess_engine.mjs";

let activeGame = "xiangqi";
let activePuzzle = PUZZLES.xiangqi[0];

const boardTitle = document.getElementById("boardTitle");
const turnBadge = document.getElementById("turnBadge");
const puzzleButtons = document.getElementById("puzzleButtons");
const boardGrid = document.getElementById("boardGrid");
const fenInput = document.getElementById("fenInput");
const evalCp = document.getElementById("evalCp");
const evalAdv = document.getElementById("evalAdv");
const pieceRatio = document.getElementById("pieceRatio");
const coachBox = document.getElementById("coachBox");
const solutionBox = document.getElementById("solutionBox");
const proMsg = document.getElementById("proMsg");

function renderPuzzleButtons() {
  const list = PUZZLES[activeGame];
  puzzleButtons.innerHTML = "";
  for (const p of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = p.title;
    if (activePuzzle && activePuzzle.id === p.id) btn.classList.add("active");
    btn.addEventListener("click", () => {
      activePuzzle = p;
      fenInput.value = p.fen;
      solutionBox.textContent = "";
      renderPuzzleButtons();
      renderBoardAndEval(p.fen, p.hint);
    });
    puzzleButtons.appendChild(btn);
  }
}

function renderBoardAndEval(fen, hintText = "") {
  try {
    const res = activeGame === "xiangqi" ? evaluateXiangqiFen(fen) : evaluateChessFen(fen);
    boardTitle.textContent = activeGame === "xiangqi" ? "中国象棋棋盘 (9×10)" : "国际象棋棋盘 (8×8)";
    turnBadge.textContent = res.sideToMove === "w" ? "当前行棋：红/白方" : "当前行棋：黑方";

    evalCp.textContent = (res.centipawns >= 0 ? "+" : "") + res.centipawns;
    evalAdv.textContent = res.advantage;
    pieceRatio.textContent =
      activeGame === "xiangqi"
        ? `红 ${res.redPieces} : 黑 ${res.blackPieces}`
        : `白 ${res.whitePieces} : 黑 ${res.blackPieces}`;

    boardGrid.innerHTML = "";
    const cols = activeGame === "xiangqi" ? 9 : 8;
    boardGrid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    res.board.forEach((row, r) => {
      row.forEach((cell, c) => {
        const div = document.createElement("div");
        if (activeGame === "xiangqi") {
          div.className = "cell xq";
          if (cell) {
            const pEl = document.createElement("div");
            pEl.className = `piece-xq ${cell === cell.toUpperCase() ? "red" : "black"}`;
            pEl.textContent = XIANGQI_LABELS[cell] || cell;
            div.appendChild(pEl);
          }
        } else {
          div.className = `cell ${(r + c) % 2 === 0 ? "ch-light" : "ch-dark"}`;
          div.textContent = cell ? CHESS_UNICODE[cell] || cell : "";
        }
        boardGrid.appendChild(div);
      });
    });

    coachBox.textContent = hintText
      ? `教练思路：${hintText}`
      : `已完成自定义 FEN 实时评估：当前局面分 ${res.centipawns}（${res.advantage}）。`;
  } catch (err) {
    coachBox.textContent = `FEN 格式错误：${err.message}`;
  }
}

document.getElementById("tabXiangqi").addEventListener("click", () => {
  activeGame = "xiangqi";
  activePuzzle = PUZZLES.xiangqi[0];
  document.getElementById("tabXiangqi").classList.add("active");
  document.getElementById("tabChess").classList.remove("active");
  fenInput.value = activePuzzle.fen;
  solutionBox.textContent = "";
  renderPuzzleButtons();
  renderBoardAndEval(activePuzzle.fen, activePuzzle.hint);
});

document.getElementById("tabChess").addEventListener("click", () => {
  activeGame = "chess";
  activePuzzle = PUZZLES.chess[0];
  document.getElementById("tabChess").classList.add("active");
  document.getElementById("tabXiangqi").classList.remove("active");
  fenInput.value = activePuzzle.fen;
  solutionBox.textContent = "";
  renderPuzzleButtons();
  renderBoardAndEval(activePuzzle.fen, activePuzzle.hint);
});

document.getElementById("btnEvalFen").addEventListener("click", () => {
  solutionBox.textContent = "";
  renderBoardAndEval(fenInput.value);
});

document.getElementById("btnShowSolution").addEventListener("click", () => {
  solutionBox.textContent = activePuzzle ? `参考正解：${activePuzzle.solution}` : "自定义局面请结合子力评估复盘。";
});

document.getElementById("btnCopyReport").addEventListener("click", async () => {
  const md = `# ChessForge AI 复盘简报\n- 棋种: ${activeGame}\n- FEN: \`${fenInput.value}\`\n- 局面分: ${evalCp.textContent} (${evalAdv.textContent})\n- 教练建议: ${coachBox.textContent}\n`;
  try {
    await navigator.clipboard.writeText(md);
    solutionBox.textContent = "已复制 Markdown 复盘报告到剪贴板！";
  } catch {
    solutionBox.textContent = "复盘报告已生成。";
  }
});

document.getElementById("btnUnlockPro").addEventListener("click", () => {
  proMsg.textContent = "支持闲鱼/爱发电购买整局 AI 深度复盘（¥9.9/局）或棋类脚本定制，联系作者即可极速交付！";
});

fenInput.value = activePuzzle.fen;
renderPuzzleButtons();
renderBoardAndEval(activePuzzle.fen, activePuzzle.hint);
