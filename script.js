
const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");
const result = document.getElementById("result");
const resultText = document.getElementById("resultText");

const newGameBtn = document.getElementById("newGame");
const resetScoresBtn = document.getElementById("resetScores");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let computerMode = false;
let soundOn = true;
let audioContext = null;

let scores = {
  X: 0,
  O: 0,
  Draw: 0
};

const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// SOUND EFFECTS
function playSound(frequency, duration = 0.18) {
  if (!soundOn) return;

  try {
    audioContext = audioContext ||
      new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.12, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);

  } catch (error) {
    console.log("Sound unavailable");
  }
}

// UPDATE SCOREBOARD
function updateScores() {
  document.getElementById("scoreX").textContent = scores.X;
  document.getElementById("scoreO").textContent = scores.O;
  document.getElementById("scoreDraw").textContent = scores.Draw;
}

// CHECK WINNER
function checkWinner() {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;

    if (
      board[a] &&
      board[a] === board[b] &&
      board[a] === board[c]
    ) {
      return combo;
    }
  }

  return null;
}

// MAKE A MOVE
function makeMove(index) {
  if (!gameActive || board[index] !== "") return;

  board[index] = currentPlayer;

  cells[index].textContent = currentPlayer;
  cells[index].classList.add(currentPlayer.toLowerCase());
  cells[index].disabled = true;

  playSound(currentPlayer === "X" ? 550 : 400);

  const winningCombo = checkWinner();

  if (winningCombo) {
    endGame(winningCombo);
    return;
  }

  if (board.every(cell => cell !== "")) {
    endGame(null);
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";

  updateStatus();

  if (computerMode && currentPlayer === "O") {
    statusText.textContent = "Computer is thinking...";

    setTimeout(() => {
      computerMove();
    }, 450);
  }
}

// UPDATE TURN
function updateStatus() {
  if (computerMode && currentPlayer === "O") {
    statusText.textContent = "Computer's Turn";
  } else {
    statusText.textContent = "Player " + currentPlayer + "'s Turn";
  }
}

// COMPUTER AI
function findBestMove(player) {
  for (const combo of winningCombos) {
    const empty = combo.filter(i => board[i] === "");
    const filled = combo.filter(i => board[i] === player);

    if (empty.length === 1 && filled.length === 2) {
      return empty[0];
    }
  }

  return -1;
}

function computerMove() {
  if (!gameActive || !computerMode || currentPlayer !== "O") {
    return;
  }

  let move = findBestMove("O");

  // Block player X
  if (move === -1) {
    move = findBestMove("X");
  }

  // Take center
  if (move === -1 && board[4] === "") {
    move = 4;
  }

  // Take corner
  if (move === -1) {
    const corners = [0, 2, 6, 8].filter(i => board[i] === "");

    if (corners.length > 0) {
      move = corners[Math.floor(Math.random() * corners.length)];
    }
  }

  // Choose any remaining space
  if (move === -1) {
    const emptyCells = board
      .map((value, index) => value === "" ? index : -1)
      .filter(index => index !== -1);

    if (emptyCells.length > 0) {
      move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
  }

  if (move !== -1) {
    makeMove(move);
  }
}

// WINNING SOUND
function victorySound() {
  playSound(523, 0.2);

  setTimeout(() => playSound(659, 0.2), 180);
  setTimeout(() => playSound(784, 0.3), 360);
  setTimeout(() => playSound(1046, 0.5), 550);
}

// END GAME
function endGame(combo) {
  gameActive = false;

  if (combo) {
    combo.forEach(index => {
      cells[index].classList.add("winner");
    });

    scores[currentPlayer]++;
    updateScores();

    if (computerMode && currentPlayer === "O") {
      statusText.textContent = "Computer Wins! 🤖";
      resultText.textContent = "Computer Wins! 🤖";
    } else {
      statusText.textContent = "Player " + currentPlayer + " Wins! 🎉";
      resultText.textContent = "Player " + currentPlayer + " Wins! 🏆";
    }

    victorySound();

    setTimeout(() => {
      result.classList.remove("hidden");
    }, 700);

  } else {
    scores.Draw++;
    updateScores();

    statusText.textContent = "It's a Draw! 🤝";
    resultText.textContent = "It's a Draw! 🤝";

    playSound(300, 0.4);

    setTimeout(() => {
      result.classList.remove("hidden");
    }, 350);
  }
}

// CLEAR BOARD ONLY
function clearBoard() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.disabled = false;
    cell.className = "cell";
  });

  result.classList.add("hidden");

  statusText.textContent = "Player X's Turn";
}

// NEW GAME
// Scores will remain unchanged
function newGame() {
  clearBoard();
  playSound(600, 0.15);
}

// RESET SCORES
// Scores and board both become zero/empty
function resetScores() {
  scores = {
    X: 0,
    O: 0,
    Draw: 0
  };

  updateScores();
  clearBoard();

  playSound(800, 0.2);
}

// CELL CLICK
cells.forEach((cell, index) => {
  cell.addEventListener("click", () => {

    if (computerMode && currentPlayer === "O") {
      return;
    }

    makeMove(index);
  });
});

// NEW GAME BUTTON
newGameBtn.addEventListener("click", newGame);

// RESET SCORES BUTTON
resetScoresBtn.addEventListener("click", () => {
  const confirmReset = confirm(
    "Are you sure you want to reset all scores?"
  );

  if (confirmReset) {
    resetScores();
  }
});

// PLAY AGAIN BUTTON
document.getElementById("playAgain").addEventListener("click", newGame);

// 2 PLAYERS MODE
document.getElementById("pvp").addEventListener("click", () => {
  computerMode = false;

  document.getElementById("pvp").classList.add("active");
  document.getElementById("cpu").classList.remove("active");

  document.getElementById("playerOLabel").textContent = "PLAYER O";

  newGame();
});

// COMPUTER MODE
document.getElementById("cpu").addEventListener("click", () => {
  computerMode = true;

  document.getElementById("cpu").classList.add("active");
  document.getElementById("pvp").classList.remove("active");

  document.getElementById("playerOLabel").textContent = "COMPUTER";

  newGame();
});

// SOUND ON/OFF
document.getElementById("sound").addEventListener("click", function() {
  soundOn = !soundOn;

  this.textContent = soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";

  if (soundOn) {
    playSound(700);
  }
});

// INITIALIZE GAME
updateScores();
clearBoard();
