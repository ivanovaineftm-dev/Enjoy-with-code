const HUMAN = "X";
const BOT = "O";
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const boardEl = document.querySelector(".board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusEl = document.getElementById("status");
const newGameBtn = document.getElementById("new-game");

let board = Array(9).fill(null);
let gameOver = false;
let botTurn = false;

function getWinner(state) {
  for (const [a, b, c] of WIN_LINES) {
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return state[a];
    }
  }
  return null;
}

function isDraw(state) {
  return state.every((cell) => cell !== null) && !getWinner(state);
}

function setStatus(message) {
  statusEl.textContent = message;
}

function render() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index] ?? "";
    cell.disabled = gameOver || botTurn || board[index] !== null;
  });
}

function endGame(winner) {
  gameOver = true;
  if (winner === HUMAN) {
    setStatus("Ты победила! 🎉");
  } else if (winner === BOT) {
    setStatus("Бот победил 🤖");
  } else {
    setStatus("Ничья 🤝");
  }
  render();
}

function minimax(state, isBotMove) {
  const winner = getWinner(state);
  if (winner === BOT) return { score: 1 };
  if (winner === HUMAN) return { score: -1 };
  if (isDraw(state)) return { score: 0 };

  const possibleMoves = [];

  for (let i = 0; i < state.length; i += 1) {
    if (state[i] !== null) continue;

    const nextState = [...state];
    nextState[i] = isBotMove ? BOT : HUMAN;
    const result = minimax(nextState, !isBotMove);

    possibleMoves.push({
      index: i,
      score: result.score,
    });
  }

  if (isBotMove) {
    return possibleMoves.reduce((best, move) =>
      move.score > best.score ? move : best,
    );
  }

  return possibleMoves.reduce((best, move) =>
    move.score < best.score ? move : best,
  );
}

function makeBotMove() {
  if (gameOver) return;

  botTurn = true;
  render();
  setStatus("Бот думает...");

  window.setTimeout(() => {
    const { index } = minimax(board, true);
    if (index !== undefined) {
      board[index] = BOT;
    }

    const winner = getWinner(board);
    if (winner) {
      endGame(winner);
      return;
    }

    if (isDraw(board)) {
      endGame(null);
      return;
    }

    botTurn = false;
    setStatus("Твой ход");
    render();
  }, 260);
}

function onCellClick(event) {
  if (gameOver || botTurn) return;

  const target = event.target.closest(".cell");
  if (!target) return;

  const index = Number(target.dataset.index);
  if (board[index] !== null) return;

  board[index] = HUMAN;

  const winner = getWinner(board);
  if (winner) {
    endGame(winner);
    return;
  }

  if (isDraw(board)) {
    endGame(null);
    return;
  }

  makeBotMove();
  render();
}

function resetGame() {
  board = Array(9).fill(null);
  gameOver = false;
  botTurn = false;
  setStatus("Твой ход");
  render();
}

boardEl.addEventListener("click", onCellClick);
newGameBtn.addEventListener("click", resetGame);

resetGame();
