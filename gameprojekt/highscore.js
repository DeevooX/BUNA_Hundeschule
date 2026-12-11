// ---------------------------------------------------------------------------
// Highscoreliste
// Wird vom Startbildschirm und vom Gameover-Bildschirm verwendet.
// Die Liste wird im localStorage des Browsers gespeichert, damit sie auch
// nach dem Neuladen der Seite erhalten bleibt.
// ---------------------------------------------------------------------------

const HIGHSCORE_KEY = "bello-highscores";
const MAX_HIGHSCORE_ENTRIES = 5;

// Liest die Highscoreliste aus dem localStorage.
// localStorage kann nur Text speichern, darum wandeln wir den Text mit
// JSON.parse wieder in eine Liste (Array) um.
function loadHighscores() {
    let savedText = localStorage.getItem(HIGHSCORE_KEY);
    if (savedText == null) {
        return [];
    }
    return JSON.parse(savedText);
}

// Fügt einen neuen Eintrag hinzu, sortiert die Liste absteigend
// und behält nur die besten Einträge.
function saveHighscore(name, score) {
    let highscores = loadHighscores();
    highscores.push({ name: name, score: score });

    highscores.sort(function (a, b) {
        return b.score - a.score;
    });
    highscores = highscores.slice(0, MAX_HIGHSCORE_ENTRIES);

    localStorage.setItem(HIGHSCORE_KEY, JSON.stringify(highscores));
}

// Gibt den besten Score zurück (oder 0, wenn es noch keinen gibt).
function getBestScore() {
    let highscores = loadHighscores();
    if (highscores.length == 0) {
        return 0;
    }
    return highscores[0].score;
}

// Schreibt die Highscoreliste als <li>-Elemente in eine <ol>.
function showHighscoreList(listElement) {
    let highscores = loadHighscores();
    listElement.innerHTML = "";

    if (highscores.length == 0) {
        listElement.innerHTML = "<li>Noch keine Einträge</li>";
        return;
    }

    highscores.forEach(function (entry) {
        let listItem = document.createElement("li");
        listItem.textContent = entry.name + " – " + entry.score + " Punkte";
        listElement.appendChild(listItem);
    });
}
