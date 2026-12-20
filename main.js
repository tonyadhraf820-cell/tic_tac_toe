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
  const playerOne = createPlayer("Tony", "x");
  const playerTwo = createPlayer("Rocky", "o");

  const randomNumber = Math.round(Math.random());
  let activePlayer = "";

  randomNumber === 0 ? (activePlayer = playerOne) : (activePlayer = playerTwo);

  function switchTurns() {
    activePlayer === playerOne
      ? (activePlayer = playerTwo)
      : (activePlayer = playerOne);
  }

  function checkWin(mark) {
    let board = GameBoard.getBoard();
    if (
      board.every((row, i) => row[i] === mark) ||
      board.every((row, i) => row[board.length - i - 1] === mark)
    ) {
      isGameFinished = true;
      return `${mark} Won!`;
    }
    for (let i = 0; i < board.length; i++) {
      if (
        board[i].every((cell) => cell === mark) ||
        board.every((row) => row[i] === mark)
      ) {
        isGameFinished = true;
        return `${mark} Won!`;
      }
    }
    if (board.every((row) => row.every((cell) => cell !== ""))) {
      isGameFinished = true;
      return `It is a tie no one won`;
    }
  }
  function playRound(row, col) {
    // 1. Exit immediately if the game is already over
    if (isGameFinished) return;

    // 2. Try to place the mark, and exit immediately if the square is taken
    const markAdded = GameBoard.addMark(row, col, activePlayer.mark);
    if (!markAdded) return "The cell is taken, choose another one";

    // 3. Only now do we know a mark was placed! Check for a win/tie and exit if found
    const winMsg = checkWin(activePlayer.mark);
    if (winMsg) return winMsg;

    // 4. If none of the exits above happened, switch turns and show the board
    switchTurns();
    return console.table(GameBoard.getBoard());
  }
  return { playRound };
})();
