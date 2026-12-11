// ---------------------------------------------------------------------------
// Gameover-Bildschirm: Score anzeigen und in die Highscoreliste eintragen
// ---------------------------------------------------------------------------

let finalScoreDisplay = document.querySelector("#finalScore");
let highscoreForm = document.querySelector("#highscoreForm");
let playerNameInput = document.querySelector("#playerName");
let savedMessage = document.querySelector("#savedMessage");
let highscoreList = document.querySelector("#highscoreList");

// Der Score der letzten Runde wurde von game.js im localStorage abgelegt.
let lastScore = Number(localStorage.getItem("bello-lastScore")) || 0;
finalScoreDisplay.textContent = lastScore;

// Ohne Punkte (oder wenn schon gespeichert wurde) gibt es nichts zu speichern.
if (lastScore == 0) {
    highscoreForm.classList.add("hidden");
}

highscoreForm.addEventListener("submit", function (event) {
    // Verhindert, dass das Formular die Seite neu lädt
    event.preventDefault();

    let playerName = playerNameInput.value.trim();
    if (playerName == "") {
        return;
    }

    saveHighscore(playerName, lastScore);

    // Score entfernen, damit er nicht ein zweites Mal gespeichert werden kann
    localStorage.removeItem("bello-lastScore");
    highscoreForm.classList.add("hidden");
    savedMessage.classList.remove("hidden");
    showHighscoreList(highscoreList);
});

showHighscoreList(highscoreList);
