/* jshint esversion: 6 */
/*global document, setTimeout, clearTimeout */
// Game state

let sequence = [];
let playerIndex = 0;
let round = 0;
let bestRound = 0;
let acceptingInput = false;
let flashTime = 500;
let pauseTime = 300;
let gameId = 0;
let turnTimeLimit = 5000;
let turnTimer;

// Wait for the DOM to finish loading before running the game

document.addEventListener("DOMContentLoaded", function () {
    let startButton = document.getElementById("start-button");
    startButton.addEventListener("click", startGame);

    let pads = document.getElementsByClassName("pad");

    for (let i = 0; i < pads.length; i += 1) {
        pads[i].addEventListener("click", padClicked);
    }

    document.addEventListener("keydown", function (event) {
        if (event.repeat) {
            return;
        }

        if (event.key === "1") {
            checkPress(0);
        } else if (event.key === "2") {
            checkPress(1);
        } else if (event.key === "3") {
            checkPress(2);
        } else if (event.key === "4") {
            checkPress(3);
        }
    });
});

/**
 * Adds a random pad number (0 to 3) to the end of the sequence
 * Pad numbers start at 0, so 0 is pad-0 (the pad labelled 1), up
 * to 3 for pad-3 (labelled 4).
 */
function addRandomStep() {
    let randomPad = Math.floor(Math.random() * 4);
    sequence.push(randomPad);
}

/**
 * Runs when a pad is clicked: finds which pad it was and checks it
 */
function padClicked(event) {
    let pad = event.currentTarget;
    let padNumber = parseInt(pad.id.slice(-1), 10);
    pad.blur();
    checkPress(padNumber);
}

/**
 * Lights up a pad for a certain amount of time, then turns it off again
 */
function flashPad(padNumber) {
    let pad = document.getElementById("pad-" + padNumber);
    pad.classList.add("lit");

    setTimeout(function () {
        pad.classList.remove("lit");
    }, flashTime);
}

/**
 * Flashes a pad after a delay, unless a new game has started since
 */
function flashPadLater(padNumber, delay, currentGame) {
    setTimeout(function () {
        if (currentGame !== gameId) {
            return;
        }
        flashPad(padNumber);
    }, delay);
}

/**
 * Plays the sequence by flashing each pad in turn
 * with a short pause between them
 */
function playSequence() {
    acceptingInput = false;
    playerIndex = 0;

    let currentGame = gameId;

    for (let i = 0; i < sequence.length; i += 1) {
        flashPadLater(sequence[i], i * (flashTime + pauseTime), currentGame);
    }

    // Lets the player start clicking once the last pad is no longer lit
    setTimeout(
        function () {
            if (currentGame !== gameId) {
                return;
            }
            acceptingInput = true;
            let goMessage = `Go! ${turnTimeLimit / 1000} seconds per pad`;
            document.getElementById("status").textContent = goMessage;
            startTurnTimer();
        },
        sequence.length * (flashTime + pauseTime)
    );
}

/**
 * Starts (or restarts) the countdown for the player's next press
 * If it reaches zero, the game ends
 */
function startTurnTimer() {
    clearTimeout(turnTimer);

    turnTimer = setTimeout(function () {
        gameOver(
            `Time's up! You reached round ${round}. Press Start to play again.`
        );
    }, turnTimeLimit);
}

/**
 * Stops the countdown
 */
function stopTurnTimer() {
    clearTimeout(turnTimer);
}

/**
 * Starts the next round by adding a step to the sequence,
 * updating the round number then playing the sequence
 */
function nextRound() {
    round += 1;
    document.getElementById("round").textContent = round;
    addRandomStep();
    document.getElementById("status").textContent = "Watch the pattern...";
    playSequence();
}

/**
 * Starts a new game from round 1
 */
function startGame() {
    gameId += 1;
    stopTurnTimer();

    document.getElementById("start-button").blur();

    sequence = [];
    round = 0;
    nextRound();
}

/**
 * Checks the pad the player pressed
 */
function checkPress(padNumber) {
    if (acceptingInput === false) {
        return;
    }

    flashPad(padNumber);

    if (padNumber === sequence[playerIndex]) {
        playerIndex += 1;

        if (playerIndex === sequence.length) {
            stopTurnTimer();
            acceptingInput = false;
            let doneMessage = "Well done! Get ready for the next round...";
            document.getElementById("status").textContent = doneMessage;
            let currentGame = gameId;
            setTimeout(function () {
                if (currentGame !== gameId) {
                    return;
                }
                nextRound();
            }, 1000);
        } else {
            startTurnTimer();
        }
    } else {
        gameOver(
            `Wrong pad! You reached round ${round}. Press Start to play again.`
        );
    }
}

/**
 * Ends the game, shows the given message and updates the best round
 */
function gameOver(message) {
    stopTurnTimer();
    acceptingInput = false;
    document.getElementById("status").textContent = message;

    if (round > bestRound) {
        bestRound = round;
        document.getElementById("best").textContent = bestRound;
    }
}
