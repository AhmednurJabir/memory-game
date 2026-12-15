// Game state

let sequence = [];
let playerIndex = 0;
let round = 0;
let bestRound = 0;
let acceptingInput = false;

// Wait for the DOM to finish loading before running the game

document.addEventListener("DOMContentLoaded", function() {

});

/**
 * Adds a random pad number (0 to 3) to the end of the sequence
 * Pad numbers start at 0, so 0 is pad-0 (the pad labelled 1), up to 3 for pad-3 (labelled 4).
 */
function addRandomStep() {

    let randomPad = Math.floor(Math.random() * 4);
    sequence.push(randomPad);
    
}