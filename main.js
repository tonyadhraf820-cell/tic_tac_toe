const GameBoard = (function () {
  let gameBoard = Array.from({ length: 3 }, () => Array(3).fill(""));

  function addMark(row, col, mark) {
    if (gameBoard[row][col] === "") {
      gameBoard[row][col] = mark;
      return gameBoard;
    } else {
      return false;
    }
  }

  function getBoard() {
    return gameBoard;
  }

  function resetBoard() {
    gameBoard = Array.from({ length: 3 }, () => Array(3).fill(""));
    return gameBoard;
  }

  return { addMark, getBoard, resetBoard };
})();

function createPlayer(name, mark) {
  return { name, mark };
}
const GameController = (function () {
  let isGameFinished = false;
  const playerOne = createPlayer("Tony", "X");
  const playerTwo = createPlayer("Rocky", "O");
  let gameMessage = "";
  let winningLine = [];
  const randomNumber = Math.round(Math.random());
  let activePlayer = "";

  randomNumber === 0 ? (activePlayer = playerOne) : (activePlayer = playerTwo);

  function switchTurns() {
    activePlayer === playerOne
      ? (activePlayer = playerTwo)
      : (activePlayer = playerOne);
  }

  function checkWin(mark) {
    function finalReturn() {
      isGameFinished = true;
      gameMessage = `${mark} Won!`;
      return gameMessage;
    }
    let board = GameBoard.getBoard();

    // Main-diagonal
    if (board.every((row, i) => row[i] === mark)) {
      winningLine.push([0, 0], [1, 1], [2, 2]);
      return finalReturn();
    }
    // Anti-diagonal
    if (board.every((row, i) => row[board.length - i - 1] === mark)) {
      winningLine.push([0, 2], [1, 1], [2, 0]);
      return finalReturn();
    }
    for (let i = 0; i < board.length; i++) {
      // Row
      if (board[i].every((cell) => cell === mark)) {
        winningLine.push([i, 0], [i, 1], [i, 2]);
        return finalReturn();
      } else if (board.every((row) => row[i] === mark)) {
        // Column
        winningLine.push([0, i], [1, i], [2, i]);
        return finalReturn();
      }
    }

    if (board.every((row) => row.every((cell) => cell !== ""))) {
      isGameFinished = true;
      gameMessage = `It is a tie no one won`;
      return gameMessage;
    }
    return gameMessage;
  }
  function getGameMessage() {
    return gameMessage;
  }
  function getWinningLine() {
    return winningLine;
  }
  function playRound(row, col) {
    // 1. Exit immediately if the game is already over
    if (isGameFinished) return;

    // 2. Try to place the mark, and exit immediately if the square is taken
    const markAdded = GameBoard.addMark(row, col, activePlayer.mark);
    if (!markAdded) return "The cell is taken, choose another one";

    // 3. Only now do we know a mark was placed! Check for a win/tie and exit if found
    gameMessage = checkWin(activePlayer.mark);
    if (gameMessage) return gameMessage;

    // 4. If none of the exits above happened, switch turns and show the board
    switchTurns();
    return console.table(GameBoard.getBoard());
  }
  function resetGame() {
    GameBoard.resetBoard();
    isGameFinished = false;
    gameMessage = "";
    winningLine = [];
  }
  return { playRound, resetGame, getGameMessage, getWinningLine };
})();

const DisplayController = (function () {
  const uiBoard = document.querySelector(".board");
  const reset = document.querySelector(".reset");
  const gameMessage = document.querySelector(".gameMessage");
  const wrapper = document.querySelector(".wrapper");
  function renderWinningLine() {
    const svgLine = document.querySelector("svg line");
    const winningLine = GameController.getWinningLine();
    if (winningLine.length === 0) {
      svgLine.style.display = "none";
      return;
    }
    svgLine.style.display = "block";
    const firstStartRow = winningLine[0][0];
    const firstStartCol = winningLine[0][1];
    const lastStartRow = winningLine[winningLine.length - 1][0];
    const lastStartCol = winningLine[winningLine.length - 1][1];
    const firstCell = document.querySelector(
      `[data-row="${firstStartRow}"][data-col="${firstStartCol}"]`,
    );
    const lastCell = document.querySelector(
      `[data-row="${lastStartRow}"][data-col="${lastStartCol}"]`,
    );
    const wrapperRect = wrapper.getBoundingClientRect();

    const firstRect = firstCell.getBoundingClientRect();

    const lastRect = lastCell.getBoundingClientRect();
    const x1 = firstRect.left - wrapperRect.left + firstRect.width / 2;
    const x2 = lastRect.left - wrapperRect.left + lastRect.width / 2;
    const y1 = firstRect.top - wrapperRect.top + firstRect.height / 2;
    const y2 = lastRect.top - wrapperRect.top + lastRect.height / 2;

    svgLine.setAttribute("x1", x1);
    svgLine.setAttribute("x2", x2);
    svgLine.setAttribute("y1", y1);
    svgLine.setAttribute("y2", y2);
  }

  function renderBoard() {
    const board = GameBoard.getBoard();
    uiBoard.replaceChildren();

    for (let i = 0; i < board.length; i++) {
      board[i].forEach((el, j) => {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.row = i;
        cell.dataset.col = j;
        const cellText = document.createElement("span");
        cellText.textContent = el;
        cell.append(cellText);
        uiBoard.append(cell);
      });
    }
    gameMessage.textContent = GameController.getGameMessage();
    renderWinningLine();
  }
  uiBoard.addEventListener("click", function (event) {
    const cell = event.target.closest(".cell");
    if (cell) {
      GameController.playRound(
        Number(cell.dataset.row),
        Number(cell.dataset.col),
      );
      renderBoard();
    } else {
      return;
    }
  });
  reset.addEventListener("click", () => {
    GameController.resetGame();
    renderBoard();
  });
  renderBoard();
})();
