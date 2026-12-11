// ===========================================================================
// Bello rennt! – Spiellogik
// Verwendet das BBZ Game Framework (setPosition, moveElement, isColliding,
// isKeyPressed, getX, getY, isOnGround, setImage).
// ===========================================================================

// ---------------------------------------------------------------------------
// HTML-Elemente
// ---------------------------------------------------------------------------
let playground = document.querySelector("#playground");
let player = document.querySelector("#player");
let scoreDisplay = document.querySelector("#score");
let livesDisplay = document.querySelector("#lives");
let highscoreDisplay = document.querySelector("#highscore");
let messageBox = document.querySelector("#message");

// ---------------------------------------------------------------------------
// Einstellungen (ändern sich während dem Spiel nicht)
// ---------------------------------------------------------------------------
const PLAYGROUND_WIDTH = 1000;
const PLAYER_WIDTH = 80;
const PLAYER_SPEED = 6;
const GROUND_LEVEL = 40; // Höhe der Wiese im Hintergrundbild
const GRAVITATION = 0.8;
const JUMP_POWER = 16;

const START_LIVES = 3;
const INVINCIBLE_FRAMES = 90; // ca. 1.5 Sekunden unverwundbar nach Treffer

const BONE_SPEED_X = 9;
const BONE_START_SPEED_Y = 7;
const BONE_GRAVITATION = 0.35;
const BONE_COOLDOWN_FRAMES = 25;

const POINTS_PER_SECOND = 1;
const POINTS_PER_TREAT = 10;
const POINTS_PER_CROW = 25;

const START_GAME_SPEED = 5;
const MAX_GAME_SPEED = 12;
const SECONDS_PER_SPEED_UP = 15;

// ---------------------------------------------------------------------------
// Spielzustand (ändert sich während dem Spiel)
// ---------------------------------------------------------------------------
let gameState = "ready"; // "ready" -> "running" -> "over"
let score = 0;
let lives = START_LIVES;
let playerSpeedY = 0;
let gameSpeed = START_GAME_SPEED;
let backgroundPosition = 0;
let boneCooldown = 0;
let invincibleFrames = 0;
let secondsSurvived = 0;

// Geworfene Knochen. Jeder Knochen braucht seine eigene Geschwindigkeit,
// darum speichern wir Objekte { element, speedX, speedY, rotation } in einer Liste.
let flyingBones = [];

// Hier merken wir uns die Intervalle, damit wir sie beim Gameover stoppen können.
let timers = [];

// ---------------------------------------------------------------------------
// Sounds
// ---------------------------------------------------------------------------
let jumpSound = new Audio("../assets/sounds/jump.wav");
let throwSound = new Audio("../assets/sounds/throw.wav");
let collectSound = new Audio("../assets/sounds/collect.wav");
let enemyHitSound = new Audio("../assets/sounds/enemy-hit.wav");
let hurtSound = new Audio("../assets/sounds/hurt.wav");
let gameOverSound = new Audio("../assets/sounds/gameover.wav");

// Spielt einen Sound von Anfang an ab.
// Falls der Browser das Abspielen blockiert, ignorieren wir den Fehler,
// damit das Spiel trotzdem weiterläuft und die Konsole sauber bleibt.
function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(function () {});
}

// ---------------------------------------------------------------------------
// Anzeige (Score, Leben, Highscore)
// ---------------------------------------------------------------------------
function addPoints(points) {
    score = score + points;
    scoreDisplay.textContent = "Score: " + score;
}

function showLives() {
    livesDisplay.innerHTML = "";
    for (let i = 0; i < lives; i++) {
        let heart = document.createElement("img");
        heart.src = "../assets/images/heart.svg";
        heart.alt = "Leben";
        livesDisplay.appendChild(heart);
    }
}

function showHighscore() {
    highscoreDisplay.textContent = "Highscore: " + getBestScore();
}

// ---------------------------------------------------------------------------
// Spieler
// ---------------------------------------------------------------------------

// Links / rechts laufen, aber nicht aus dem Spielfeld hinaus.
function movePlayer() {
    if (isKeyPressed("ArrowLeft") && getX(player) > 0) {
        moveElement(player, -PLAYER_SPEED, 0);
    }
    if (isKeyPressed("ArrowRight") && getX(player) < PLAYGROUND_WIDTH - PLAYER_WIDTH) {
        moveElement(player, PLAYER_SPEED, 0);
    }
}

// Gravitation und Sprung
function applyGravity() {
    let wantsToJump = isKeyPressed(" ") || isKeyPressed("ArrowUp");

    if (wantsToJump && isOnGround(player, GROUND_LEVEL)) {
        playerSpeedY = JUMP_POWER;
        playSound(jumpSound);
    }

    // Jedes Frame zieht die Gravitation den Spieler etwas nach unten.
    playerSpeedY = playerSpeedY - GRAVITATION;
    setPosition(player, getX(player), getY(player) + playerSpeedY);

    // Spieler darf nicht unter den Boden fallen
    if (isOnGround(player, GROUND_LEVEL)) {
        setPosition(player, getX(player), GROUND_LEVEL);
        playerSpeedY = 0;
    }
}

// Lauf-Animation am Boden, Sprung-Bild in der Luft.
// Pro Durchgang nur ein setImage (if / else), damit die Animation flüssig bleibt.
function updatePlayerImage() {
    if (isOnGround(player, GROUND_LEVEL)) {
        setImage(player, "../assets/images/dog-run.svg");
    } else {
        setImage(player, "../assets/images/dog-jump.svg");
    }
}

// Nach einem Treffer blinkt der Spieler und ist kurz unverwundbar.
function updateInvincibility() {
    if (invincibleFrames > 0) {
        invincibleFrames = invincibleFrames - 1;
        // Alle 5 Frames zwischen halb durchsichtig und sichtbar wechseln
        if (Math.floor(invincibleFrames / 5) % 2 == 0) {
            player.style.opacity = 0.3;
        } else {
            player.style.opacity = 1;
        }
    } else {
        player.style.opacity = 1;
    }
}

// Spieler wurde getroffen: ein Leben weniger.
function hitPlayer() {
    // Unverwundbar oder Spiel schon vorbei: nichts passiert
    if (invincibleFrames > 0 || gameState != "running") {
        return;
    }

    lives = lives - 1;
    showLives();

    if (lives <= 0) {
        gameOver();
    } else {
        playSound(hurtSound);
        invincibleFrames = INVINCIBLE_FRAMES;
    }
}

// ---------------------------------------------------------------------------
// Hintergrund scrolling
// ---------------------------------------------------------------------------
function scrollBackground() {
    backgroundPosition = backgroundPosition - gameSpeed;
    playground.style.backgroundPosition = backgroundPosition + "px 0px";
}

// ---------------------------------------------------------------------------
// Objekte erzeugen (spawnen)
// ---------------------------------------------------------------------------

// Erstellt ein neues Bild mit einer CSS-Klasse und setzt es ins Spielfeld.
function createGameImage(imageName, cssClass, x, y) {
    let element = document.createElement("img");
    element.src = "../assets/images/" + imageName;
    element.classList.add(cssClass);
    playground.appendChild(element);
    setPosition(element, x, y);
    return element;
}

// Kiste am Boden (Hindernis). Nicht jedes Mal, damit es abwechslungsreich bleibt.
function spawnObstacle() {
    if (Math.random() < 0.75) {
        createGameImage("crate.svg", "obstacle", PLAYGROUND_WIDTH, GROUND_LEVEL);
    }
}

// Krähe auf zufälliger Höhe (autonomer Gegner)
function spawnCrow() {
    let y = 120 + Math.random() * 280;
    createGameImage("crow.svg", "crow", PLAYGROUND_WIDTH, y);
}

// Leckerli zum Einsammeln
function spawnTreat() {
    let y = 110 + Math.random() * 220;
    createGameImage("treat.svg", "treat", PLAYGROUND_WIDTH, y);
}

// Knochen werfen (Ballistik): startet beim Kopf des Hundes.
function throwBone() {
    let bone = createGameImage("bone.svg", "bone", getX(player) + 60, getY(player) + 35);

    flyingBones.push({
        element: bone,
        speedX: BONE_SPEED_X,
        speedY: BONE_START_SPEED_Y,
        rotation: 0,
    });
    playSound(throwSound);
}

// Mit Cooldown, sonst würde jedes Frame ein Knochen geworfen.
function handleThrowing() {
    if (isKeyPressed("x") && boneCooldown <= 0) {
        throwBone();
        boneCooldown = BONE_COOLDOWN_FRAMES;
    }
    boneCooldown = boneCooldown - 1;
}

// ---------------------------------------------------------------------------
// Objekte bewegen und Kollisionen prüfen
// ---------------------------------------------------------------------------

function updateObstacles() {
    document.querySelectorAll(".obstacle").forEach(function (obstacle) {
        moveElement(obstacle, -gameSpeed, 0);

        if (isColliding(player, obstacle)) {
            hitPlayer();
        }
        if (getX(obstacle) < -100) {
            obstacle.remove();
        }
    });
}

// Krähen fliegen nach links und steuern dabei selbständig auf
// die Höhe des Spielers zu (autonome Gegner).
function updateCrows() {
    let crowSpeed = Math.round(gameSpeed * 0.6) + 2;

    document.querySelectorAll(".crow").forEach(function (crow) {
        let distanceY = getY(player) - getY(crow);
        setPosition(crow, getX(crow) - crowSpeed, getY(crow) + distanceY * 0.015);

        if (isColliding(player, crow)) {
            crow.remove();
            hitPlayer();
        } else if (getX(crow) < -100) {
            crow.remove();
        }
    });
}

function updateTreats() {
    document.querySelectorAll(".treat").forEach(function (treat) {
        moveElement(treat, -gameSpeed, 0);

        if (isColliding(player, treat)) {
            treat.remove();
            addPoints(POINTS_PER_TREAT);
            playSound(collectSound);
        } else if (getX(treat) < -100) {
            treat.remove();
        }
    });
}

// Knochen fliegen in einer Wurfparabel: speedY wird durch die Gravitation
// jedes Frame kleiner, dadurch fliegt der Knochen zuerst hoch und dann runter.
function updateBones() {
    // Rückwärts durch die Liste, damit wir beim Entfernen (splice)
    // keine Elemente überspringen.
    for (let i = flyingBones.length - 1; i >= 0; i--) {
        let bone = flyingBones[i];

        bone.speedY = bone.speedY - BONE_GRAVITATION;
        bone.rotation = bone.rotation + 15;
        setPosition(bone.element, getX(bone.element) + bone.speedX, getY(bone.element) + bone.speedY);
        bone.element.style.transform = "rotate(" + bone.rotation + "deg)";

        let hasHit = checkBoneHitsCrow(bone.element);
        let isOutside = getY(bone.element) < GROUND_LEVEL || getX(bone.element) > PLAYGROUND_WIDTH;

        if (hasHit || isOutside) {
            bone.element.remove();
            flyingBones.splice(i, 1);
        }
    }
}

// Prüft, ob ein Knochen eine Krähe trifft. Gibt true zurück, wenn ja.
function checkBoneHitsCrow(boneElement) {
    let hasHit = false;

    document.querySelectorAll(".crow").forEach(function (crow) {
        if (!hasHit && isColliding(boneElement, crow)) {
            crow.remove();
            addPoints(POINTS_PER_CROW);
            playSound(enemyHitSound);
            hasHit = true;
        }
    });
    return hasHit;
}

// ---------------------------------------------------------------------------
// Spielablauf
// ---------------------------------------------------------------------------

// Läuft jede Sekunde: Punkte fürs Überleben und Spiel langsam schneller machen.
function everySecond() {
    secondsSurvived = secondsSurvived + 1;
    addPoints(POINTS_PER_SECOND);

    if (secondsSurvived % SECONDS_PER_SPEED_UP == 0 && gameSpeed < MAX_GAME_SPEED) {
        gameSpeed = gameSpeed + 1;
    }
}

function startGame() {
    gameState = "running";
    messageBox.classList.add("hidden");

    // Intervalle nur einmal starten (nicht im gameLoop!)
    timers.push(setInterval(everySecond, 1000));
    timers.push(setInterval(spawnObstacle, 1700));
    timers.push(setInterval(spawnCrow, 3200));
    timers.push(setInterval(spawnTreat, 2300));
}

function gameOver() {
    gameState = "over";

    timers.forEach(function (timer) {
        clearInterval(timer);
    });

    // Score für den Gameover-Bildschirm merken
    localStorage.setItem("bello-lastScore", score);

    player.style.opacity = 0.3;
    messageBox.innerHTML = "<h2>Game Over!</h2><p>Score: " + score + "</p>";
    messageBox.classList.remove("hidden");

    // Erst wenn der Sound fertig ist, zum Gameover-Bildschirm wechseln.
    // Falls der Sound nicht abgespielt werden kann, wechseln wir sofort.
    gameOverSound.onended = goToGameOverScreen;
    gameOverSound.play().catch(goToGameOverScreen);
}

function goToGameOverScreen() {
    window.location.href = "../gameover/index.html";
}

// Ein Durchgang des Spiels: alles bewegen und prüfen
function updateGame() {
    movePlayer();
    applyGravity();
    updatePlayerImage();
    handleThrowing();
    scrollBackground();
    updateObstacles();
    updateCrows();
    updateTreats();
    updateBones();
    updateInvincibility();
}

function gameLoop() {
    if (gameState == "running") {
        updateGame();
    }

    // Nach dem Gameover braucht es keinen weiteren Durchgang mehr.
    if (gameState != "over") {
        window.requestAnimationFrame(gameLoop);
    }
}

// ---------------------------------------------------------------------------
// Spiel vorbereiten und Game Loop starten
// ---------------------------------------------------------------------------
// Start mit Enter: Wir verwenden hier ein keydown-Event statt isKeyPressed,
// damit auch ein ganz kurzer Tastendruck sicher erkannt wird.
document.addEventListener("keydown", function (event) {
    if (event.key == "Enter" && gameState == "ready") {
        startGame();
    }
});

setPosition(player, 120, GROUND_LEVEL);
showLives();
showHighscore();
gameLoop();
