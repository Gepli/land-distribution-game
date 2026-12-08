const startButton = document.querySelector("#button-start");
const startScreen = document.querySelector("#start-screen");
const nameForm = document.querySelector("#player-name");
const difficultyForm = document.querySelector("#difficulty");
const leaderboardButton = document.querySelector("#button-leaderboard");
const loadButton = document.querySelector("#button-load");
const rulesButton = document.querySelector("#button-rules");
const playerForm = document.querySelector("#player-form");

const loadScreen = document.querySelector("#load-screen");
const loadGames = document.querySelector("#load-games");

const leaderboardScreen = document.querySelector("#leaderboard-screen");
const leaderboard = document.querySelector("#leaderboard");
const leaderboardTabs = document.querySelector("#leaderboard-tabs")

const rulesScreen = document.querySelector("#rules-screen");

const gameScreen = document.querySelector("#game-screen");
const map = document.querySelector("#board");
const playerDisplay = document.querySelector("#player-name-display");
const difficultyDisplay = document.querySelector("#difficulty-display");
const saveButton = document.querySelector("#button-save");
const timer = document.querySelector("#timer");

const winMessage = document.querySelector("#win-message");

map.addEventListener('contextmenu', preventDefault);
map.addEventListener('mouseup', tileClick);

document.addEventListener('click', toMenu);

saveButton.addEventListener('click', saveGame);
loadGames.addEventListener('click', loadGame);
loadButton.addEventListener('click', openLoadMenu);

leaderboardButton.addEventListener('click', openLeaderboard);
rulesButton.addEventListener('click', openRules);
startButton.addEventListener('click', start);
leaderboardTabs.addEventListener('click', lboardTabButtonClicked);
playerForm.addEventListener('submit', preventDefault)

let name;
let startBoard = [];
let difficulty;
let n;
let seconds = 0;
let won = false;
let currLboardDiff = "easy";

// general

function toMenu(e) {
    if (e.target.matches(".controls .back")) {
        startScreen.classList.remove("hidden");
        gameScreen.classList.add("hidden");
        loadScreen.classList.add("hidden");
        leaderboardScreen.classList.add("hidden");
        rulesScreen.classList.add("hidden");
    }
}

// main menu (start-screen)
function start() {
    if (nameForm.value.trim() != '') {
        difficulty = difficultyForm.value;
        n = difficulty === "easy" ? 5 : (difficulty === "medium" ? 7 : 10);
        name = nameForm.value;
        seconds = 0;
        won = false;
        displayTime();

        winMessage.classList.add("hidden");
        startScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");
        nameForm.classList.remove("missing");

        makeBoard();
        playerDisplay.innerHTML = name;
        difficultyDisplay.innerHTML = difficulty === "easy" ? "Könnyű (5x5)" : (difficulty === "medium" ? "Közepes (7x7)" : "Nehéz (10x10)");
    } else {
        nameForm.classList.add("missing");
        nameForm.value = '';
    }
}

function openLoadMenu() {
    renderSavedGames();
    startScreen.classList.add("hidden");
    loadScreen.classList.remove("hidden");
}

function openLeaderboard() {
    renderLboardDiff(currLboardDiff);
    startScreen.classList.add("hidden");
    leaderboardScreen.classList.remove("hidden");
}

function openRules() {
    startScreen.classList.add("hidden");
    rulesScreen.classList.remove("hidden");
}

// game (game-screen)

function makeBoard() {
    startBoard = [];
    initBoard(n);
    fillBoard();
    printBoard();
}

function initBoard() {
    let i = 0;
    while (i < n) {
        let j = 0;
        let row = [];
        while (j < n) {
            row.push(0);
            j += 1;
        }
        startBoard.push(row);
        i += 1;
    }
}

function fillBoard() {
    if (difficulty === "easy") {
        startBoard[0][0] = 1;
        startBoard[0][2] = 5;
        startBoard[2][1] = 1;
        startBoard[3][3] = 5;
        startBoard[4][0] = 1;
    } else if (difficulty === "medium") {
        startBoard[0][0] = 12;
        startBoard[0][6] = 4;
        startBoard[3][0] = 1;
        startBoard[3][2] = 1;
        startBoard[5][0] = 7;
        startBoard[5][5] = 3;
    } else if (difficulty === "hard") {
        startBoard[0][0] = 12;
        startBoard[0][7] = 7;
        startBoard[2][4] = 2;
        startBoard[4][0] = 5;
        startBoard[4][4] = 1;
        startBoard[4][6] = 2;
        startBoard[4][9] = 1;
        startBoard[6][4] = 1;
        startBoard[6][6] = 1;
        startBoard[6][8] = 1;
        startBoard[7][0] = 13;
        startBoard[7][5] = 1;
        startBoard[8][7] = 4;
    }
}

function printBoard() {
    let rowNum = 0;
    let table = "";
    for (const row of startBoard) {
        let column = 0;
        table += "<tr>";
        for (const cell of row) {
            if (cell === 0) {
                table += `<td class='empty-cell' data-row=${rowNum} data-column=${column}></td>`;
            } else if (cell > 0) {
                table += `<td class='house-cell' data-row=${rowNum} data-column=${column}> <div class='house-icon'>🏠<span class='house-number'>${cell}</span></div></td>`;
            }
            column += 1;
        }
        rowNum += 1;
        table += "</tr>";
    }

    map.innerHTML = table;
}

function preventDefault(e) {
    e.preventDefault();
}

function tileClick(e) {
    if (e.target.matches('td') && ! won) {
        if (e.target.classList.contains("empty-cell")) {
            if (!e.target.classList.contains("marked")) {
                if (e.button === 0) {
                    e.target.classList = ["wall-cell"];
                } else if (e.button === 2) {
                    e.target.classList.add("marked");
                    e.target.innerHTML = "🚩";
                }
            } else {
                if (e.button === 2) {
                    e.target.classList.remove("marked");
                    e.target.innerHTML = '';
                }
            }
        } else if (e.target.classList.contains("wall-cell")) {
            if (e.button === 0) {
                e.target.classList = ["empty-cell"]
            }
        }
        checkErrors();

        if (isWon()) {
            won = true;
            winMessage.classList.remove("hidden");
            saveToLeaderboard(name, seconds, difficulty);
        }
    }
}

function isWon() {
    return allTilesDecided() &&  allWallsConnected() && allWallsSpacedCorrectly() && allEstatesCorrect();
}

function allEstatesCorrect() {
    let i =  0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (! map.rows[i].cells[j].classList.contains("wall-cell")) {
                if (! containsOneHouse(landDFS(map.rows[i].cells[j]))) {
                    return false;
                }
                if (! isEnclosedLandCorrect(landDFS(map.rows[i].cells[j]))) {
                    return false;
                }
            }
            j += 1;
        }
        i += 1;
    }

    return true;
}

function touchingTiles(i, j) {
    let tiles = [];
    if (i >= 1) {
        tiles.push(map.rows[i - 1].cells[j]);
    }
    if (j >= 1) {
        tiles.push(map.rows[i].cells[j - 1]);
    }
    if (i < n - 1) {
        tiles.push(map.rows[i + 1].cells[j]);
    }
    if (j < n - 1) {
        tiles.push(map.rows[i].cells[j + 1]);
    }

    return tiles;
}

function landDFS(tile) {
    let land = [];
    if (!tile.classList.contains("wall-cell")) {
        let queue = [tile];
        land.push(tile);
        while (queue.length != 0) {
            let cur = queue.pop();
            let nexts = touchingTiles(parseInt(cur.dataset.row), parseInt(cur.dataset.column));
            for (const t of nexts) {
                if (!land.includes(t) && !t.classList.contains("wall-cell")) {
                    land.push(t);
                    queue.push(t);
                }
            }
        }
    }
    return land;
}

function wallDFS(tile) {
    let walls = [];
    if (tile.classList.contains("wall-cell")) {
        let queue = [tile];
        walls.push(tile);
        while (queue.length != 0) {
            let cur = queue.pop();
            let nexts = touchingTiles(parseInt(cur.dataset.row), parseInt(cur.dataset.column));
            for (const t of nexts) {
                if ((!listContainsTile(walls, t)) && t.classList.contains("wall-cell")) {
                    walls.push(t);
                    queue.push(t);
                }
            }
        }
    }
    return walls;
}

function listContainsTile(list, tile) {
    for (const t of list) {
        if (t.dataset.row === tile.dataset.row && t.dataset.column === tile.dataset.column) {
            return true;
        }
    }
    return false;
}

function allTilesDecided() {
    let i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (map.rows[i].cells[j].classList.contains("empty-cell") && !map.rows[i].cells[j].classList.contains("marked")) {
                return false;
            }
            j += 1;
        }
        i += 1;
    }

    return true;
}

function allWallsConnected() {
    let wallCount = 0;
    let wallTile;
    let i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (map.rows[i].cells[j].classList.contains("wall-cell")) {
                wallCount += 1;
                wallTile = map.rows[i].cells[j];
            }
            j += 1;
        }
        i += 1;
    }

    if (wallCount === 0) {
        return false;
    }
    return wallCount === wallDFS(wallTile).length;
}

function isEnclosedLandCorrect(land) {
    //requires check for 1 house on land before using
    let houseNumber = -1;
    let lands = 0;

    for (const tile of land) {
        if (tile.classList.contains("house-cell")) {
            lands += 1;
            houseNumber = parseInt(tile.querySelector(".house-number").innerHTML);
        } else {
            lands += 1;
        }
    }

    return houseNumber === lands;
}

function containsOneHouse(land) {
    let houses = 0;

    for (const tile of land) {
        if (tile.classList.contains("house-cell")) {
            houses += 1;
        }
    }

    return houses === 1
}

function allWallsSpacedCorrectly() {
    let i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (map.rows[i].cells[j].classList.contains("wall-cell")) {
                if (!wallSpacedCorrectly(i, j)) {
                    return false
                }
            }
            j += 1;
        }
        i += 1;
    }

    return true;
}

function wallSpacedCorrectly(i, j) {
    if (i > 0 && j < n - 1) {
        if (map.rows[i].cells[j + 1].classList.contains("wall-cell")
            && map.rows[i - 1].cells[j].classList.contains("wall-cell")
            && map.rows[i - 1].cells[j + 1].classList.contains("wall-cell")) {
            return false;
        }
    }
    if (i < n - 1 && j < n - 1) {
        if (map.rows[i].cells[j + 1].classList.contains("wall-cell")
            && map.rows[i + 1].cells[j].classList.contains("wall-cell")
            && map.rows[i + 1].cells[j + 1].classList.contains("wall-cell")) {
            return false;
        }
    }
    if (i < n - 1 && j > 0) {
        if (map.rows[i].cells[j - 1].classList.contains("wall-cell")
            && map.rows[i + 1].cells[j].classList.contains("wall-cell")
            && map.rows[i + 1].cells[j - 1].classList.contains("wall-cell")) {
            return false;
        }
    }
    if (i > 0 && j > 0) {
        if (map.rows[i].cells[j - 1].classList.contains("wall-cell")
            && map.rows[i - 1].cells[j].classList.contains("wall-cell")
            && map.rows[i - 1].cells[j - 1].classList.contains("wall-cell")) {
            return false;
        }
    }

    return true;
}

function checkErrors() {
    let i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            map.rows[i].cells[j].classList.remove("error-cell");
            j += 1;
        }
        i += 1;
    }

    i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (map.rows[i].cells[j].classList.contains("wall-cell") && !wallSpacedCorrectly(i, j)) {
                map.rows[i].cells[j].classList.add("error-cell");
            }
            j += 1;
        }
        i += 1;
    }

    i = 0;
    while (i < n) {
        let j = 0;
        while (j < n) {
            if (!map.rows[i].cells[j].classList.contains("wall-cell")) {
                const land = landDFS(map.rows[i].cells[j]);
                if (containsOneHouse(land)) {
                    if (!isEnclosedLandCorrect(land)) {
                        for (const tile of land) {
                            tile.classList.add("error-cell");
                        }
                    }
                }
            }
            j += 1;
        }
        i += 1;
    }
}

// timer
setInterval(increaseTime, 1000)

function increaseTime() {
    if (gameScreen.checkVisibility()) {
        if (!won) {
            seconds += 1;
            displayTime();
        }
    }
}

function displayTime() {
    let min = Math.floor(seconds / 60);
    let sec = seconds - min * 60;
    sec = sec < 10 ? `0${sec}` : sec;
    min = min < 10 ? `0${min}` : min;

    timer.innerHTML = `${min}:${sec}`;
}

function saveToLeaderboard(name, seconds, diff) {
    let leaderboardData = JSON.parse(localStorage.getItem("leaderboard") || '{"easy":[],"medium":[],"hard":[]}');

    leaderboardData[diff].push({name: name, seconds: seconds});

    leaderboardData[diff].sort((a, b) => a.seconds - b.seconds);

    leaderboardData[diff] = leaderboardData[diff].slice(0, 3);

    localStorage.setItem("leaderboard", JSON.stringify(leaderboardData));
}

function lboardTabButtonClicked(e) {
    if (e.target.matches("button")) {
        renderLboardDiff(e.target.dataset.difficulty);
    }
}

function renderLboardDiff(diff) {
    const leaderboardData = JSON.parse(localStorage.getItem("leaderboard") || '{"easy":[],"medium":[],"hard":[]}');

    let lboard = "";

    lboard += `<div>`;
    const title = diff === "easy" ? "Könnyű (5x5)" : (diff === "medium" ? "Közepes (7x7)" : "Nehéz (10x10)")
    lboard += `<h2>${title}</h2>`;

    const scores = leaderboardData[diff] || [];

    if (scores.length === 0) {
        lboard += `<p>Még nincs elért eredmény ezen a pályán.</p>`;
    } else {
        lboard += `<ol>`;
        for (const score of scores) {
            let min = Math.floor(score.seconds / 60);
            let sec = score.seconds - 60*min;
            sec = sec < 10 ? `0${sec}` : sec;
            min = min < 10 ? `0${min}` : min;

            const time = `${min}:${sec}`;
            
            lboard += `<li><b>${score.name}</b>: ${time}</li>`;
        }
        lboard += `</ol>`;
    }
    lboard += `</div>`;

    leaderboard.innerHTML = lboard;
}

// game saving

function saveGame() {
    let board = [];
    for (let i = 0; i < n; i++) {
        let row = [];
        for (let j = 0; j < n; j++) {
            const cell = map.rows[i].cells[j];

            if (cell.classList.contains("wall-cell")) {
                row.push("wall");
            } else if (cell.classList.contains("marked")) {
                row.push("marked");
            } else if (cell.classList.contains("house-cell")) {
                const num = cell.querySelector(".house-number").textContent;
                row.push(`house:${num}`);
            } else {
                row.push("empty");
            }
        }
        board.push(row);
    }

    const saveData = [name, difficulty, board, seconds];

    let savedGames = JSON.parse(localStorage.getItem("savedGames") || "[]");

    savedGames.unshift(saveData);

    if (savedGames.length > 3) {
        savedGames = savedGames.slice(0, 3);
    }

    localStorage.setItem("savedGames", JSON.stringify(savedGames));

    renderSavedGames();
}

function renderSavedGames() {
    const savedGames = JSON.parse(localStorage.getItem("savedGames") || "[]");

    if (savedGames.length === 0) {
        loadGames.innerHTML = "<p>Nincs elmentett játékállás.</p>";
    } else {
        let saveTexts = "";
        let i = 0;
        for (const save of savedGames) {
            const difficultyText = save[1] === "easy" ? "Könnyű" : (save[1] === "medium" ? "Közepes" : "Nehéz");

            saveTexts += `
                <div class="save-card">
                    <p><b>${save[0]}: ${difficultyText}</b></p>
                    <button type="button" class="button-load-save" data-index="${i}">Betöltés</button>
                </div>`;
            i += 1;
        }
        loadGames.innerHTML = saveTexts;
    }
}


// loading game
function loadGame(e) {
    if (e.target.classList.contains("button-load-save")) {
        const index = e.target.dataset.index;
        const savedGames = JSON.parse(localStorage.getItem("savedGames") || "[]");

        if (savedGames[index]) {
            const savedData = savedGames[index];

            const savedName = savedData[0];
            const savedDifficulty = savedData[1];
            const savedBoard = savedData[2];
            const savedSeconds = savedData[3];

            name = savedName;
            difficulty = savedDifficulty;
            seconds = savedSeconds;
            n = difficulty === "easy" ? 5 : (difficulty === "medium" ? 7 : 10);

            gameScreen.classList.remove("hidden");
            loadScreen.classList.add("hidden");
            playerDisplay.innerHTML = name;
            difficultyDisplay.innerHTML = difficulty === "easy" ? "Könnyű (5x5)" : (difficulty === "medium" ? "Közepes (7x7)" : "Nehéz (10x10)");

            printSavedBoard(savedBoard);
            won = isWon();
            if (won) {
                winMessage.classList.remove("hidden");
            } else {
                winMessage.classList.add("hidden");
            }
            displayTime();
        }
    }

}

function printSavedBoard(savedBoardState) {
    let table = "";
    let i = 0;
    while (i < n) {
        table += "<tr>";
        let j = 0;
        while (j < n) {
            const tile = savedBoardState[i][j];

            if (tile.startsWith("house:")) {
                const num = tile.split(":")[1];
                table += `<td class='house-cell' data-row=${i} data-column=${j}><div class='house-icon'>🏠<span class='house-number'>${num}</span></div></td>`;
            } else if (tile === "wall") {
                table += `<td class='wall-cell' data-row=${i} data-column=${j}></td>`;
            } else if (tile === "marked") {
                table += `<td class='empty-cell marked' data-row=${i} data-column=${j}>🚩</td>`;
            } else {
                table += `<td class='empty-cell' data-row=${i} data-column=${j}></td>`;
            }
            j += 1;
        }
        i += 1;
        table += "</tr>";
    }
    map.innerHTML = table;
}
