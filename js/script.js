
console.log("Simple Pong");

const canvas = document.getElementById("pong");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const btnStart = document.getElementById("lancer");
const btnReset = document.getElementById("recommencer");
const instruction = document.getElementById("instructions");
const instructionTemps = document.getElementById("instructions").innerHTML;
const btnLancer = document.getElementById("lancer");
const tbody = document.querySelector('#scoreTable tbody');


const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");


const paddleWidth = 80;
const paddleHeight = 10;
const ballRadius = 10;
const maxBallSpeedY = 10;
const paddleSpeed = 4;
const storageKeyScores = "pong_scores_v1";

let paddleX = (canvas.width - paddleWidth) / 2;
let paddleY = (canvas.height - paddleHeight) - 10;

let ballX = paddleX + paddleWidth / 2;
let ballY = paddleY - ballRadius - 1;
let ballSpeedX = 2;
let ballSpeedY = -2;
let touchWall = 0;

let score = 0;
let running = false;
let animationId = null;
let scoreInterval = null;


const keys = { left: false, right: false };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function placeBallOnPaddle() {
    paddleX = clamp(paddleX, 0, canvas.width - paddleWidth);
    ballX = paddleX + paddleWidth / 2;
    ballY = paddleY - ballRadius - 1;
    ballSpeedX = 2;
    ballSpeedY = -2;
}

function draw() {
    if (!running) {
        placeBallOnPaddle();
    }
    // font
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // raquette
    ctx.fillStyle = "white";
    ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);

    // balle
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.closePath();

    // score affiche
    if (scoreDisplay) scoreDisplay.textContent = score;
}

function update() {
    // movement raquette
    if (keys.left) paddleX -= paddleSpeed;
    if (keys.right) paddleX += paddleSpeed;
    paddleX = clamp(paddleX, 0, canvas.width - paddleWidth);

    if (!running) return;

    // movement balle
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // collisions avec murs
    if (ballX - ballRadius <= 0 || ballX + ballRadius >= canvas.width) {
        ballSpeedX = -(ballSpeedX);
    }
    if (ballY - ballRadius <= 0) {
        touchWall++;
        if (touchWall <= 5) {
            ballSpeedY *= 1.25;
        }
        ballSpeedY = -(ballSpeedY);
    }

    // collision avec raquette
    if (
        ballY + ballRadius >= paddleY &&
        ballX >= paddleX &&
        ballX <= paddleX + paddleWidth &&
        ballSpeedY > 0
    ) {
        ballSpeedY = -ballSpeedY;
        ballSpeedX = Math.max(-maxBallSpeedY, Math.min(maxBallSpeedY, ballSpeedX));
    }
    // partie perdue
    if (ballY - ballRadius > canvas.height) {
        stopGame();
    }
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

function startGame() {
    if (running) return;
    btnStart.classList.add("hidden");
    placeBallOnPaddle();
    running = true;
    ballSpeedX = (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 1.5);
    ballSpeedY = -2;
    if (scoreInterval) clearInterval(scoreInterval);
    scoreInterval = setInterval(() => {
        if (running) {
            score++;
            if (scoreDisplay) scoreDisplay.textContent = score;
        }
    }, 1000);
    instruction.innerHTML = "";
}

function stopGame() {
    btnStart.classList.remove("hidden");
    running = false;
    paddleX = (canvas.width - paddleWidth) / 2;
    keys.left = false;
    keys.right = false;
    const finalScore = score;
    instruction.innerHTML = instructionTemps;
    score = 0;
    touchWall = 0;
    tablescore(finalScore);
}

function resetGame() {
    stopGame();
    placeBallOnPaddle();
    draw();
}

function tablescore(finalScore) {
    alert("Partie terminée ! Votre score : " + finalScore);
    // demander le nom et enregistrer
    let playerName = prompt('Entrez votre nom pour le tableau des scores :');
    if (!playerName) {
        playerName = "Anonyme";
    }
    const list = loadScoreList();
    list.push({ name: playerName, score: finalScore, date: new Date().toISOString() });
    // trier décroissant et garder top 50
    list.sort((a, b) => b.score - a.score || new Date(b.date) - new Date(a.date));
    saveScoreList(list.slice(0, 50));
    renderScoreTable();
}

function renderScoreTable() {
    tbody.innerHTML = "";
    const list = loadScoreList();
    list.slice(0, 50).forEach((entry, i) => {
        const tr = document.createElement("tr");
        const pos = document.createElement("td");
        pos.textContent = i + 1;
        const name = document.createElement("td");
        name.textContent = entry.name;
        const sc = document.createElement("td");
        sc.textContent = entry.score;
        const dt = document.createElement("td");
        dt.textContent = new Date(entry.date).toLocaleString();
        tr.append(pos, name, sc, dt);
        tbody.appendChild(tr);
    });
}

function loadScoreList() {
    try {
        const saved = localStorage.getItem(storageKeyScores);
        if (!saved) return [];
        return JSON.parse(saved);
    } catch (e) {
        console.error("Erreur de lecture des scores :", e);
        return [];
    }
}
function saveScoreList(list) {
    localStorage.setItem(storageKeyScores, JSON.stringify(list));
}

// events
btnStart && btnStart.addEventListener("click", startGame);
btnReset && btnReset.addEventListener("click", resetGame);

window.addEventListener("keydown", (e) => {
    // lancer avece espace
    if (e.code === "Space") {
        e.preventDefault();
        if (!running) startGame();
        return;
    }
    if (e.key === "ArrowLeft") {
        keys.left = true;
        leftBtn.classList.add("active");
    }
    if (e.key === "ArrowRight") {
        keys.right = true;
        rightBtn.classList.add("active");
    }
    if (e.key === "r") resetGame();
    if (e.key === "R") resetGame();
});
window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") {
        keys.left = false;
        leftBtn.classList.remove("active");
    }
    if (e.key === "ArrowRight") {
        keys.right = false;
        rightBtn.classList.remove("active");
    }
});





if (leftBtn) {
    leftBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); keys.left = true; });
    leftBtn.addEventListener("pointerup", (e) => { e.preventDefault(); keys.left = false; });
    leftBtn.addEventListener("pointerleave", () => { keys.left = false; });

    leftBtn.addEventListener("touchstart", (e) => { e.preventDefault(); keys.left = true; });
    leftBtn.addEventListener("touchend", (e) => { e.preventDefault(); keys.left = false; });
}
if (rightBtn) {
    rightBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); keys.right = true; });
    rightBtn.addEventListener("pointerup", (e) => { e.preventDefault(); keys.right = false; });
    rightBtn.addEventListener("pointerleave", () => { keys.right = false; });

    rightBtn.addEventListener("touchstart", (e) => { e.preventDefault(); keys.right = true; });
    rightBtn.addEventListener("touchend", (e) => { e.preventDefault(); keys.right = false; });

}

renderScoreTable();
requestAnimationFrame(loop);



