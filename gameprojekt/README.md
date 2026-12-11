# 🐕 Bello rennt! – Gameprojekt Modul 288 (JavaScript)

Ein Side-Scroller im Browser: Hund **Bello** rennt durch den Park, springt über Kisten,
weicht Krähen aus (oder trifft sie mit einem geworfenen Knochen) und sammelt Leckerli.
Ziel: so lange wie möglich überleben und den Highscore holen.

Das Spiel ist nach dem Tutorial <https://bbz-biel-informatik.github.io/288-javascript/jsgame/>
aufgebaut und verwendet das **BBZ Game Framework** (`setPosition`, `moveElement`,
`isColliding`, `isKeyPressed`, `getX`, `getY`, `isOnGround`, `setImage`).

---

## ▶️ So startest du das Spiel

Es braucht **keine Installation** – nur einen Browser (Chrome, Edge, Firefox oder Safari).

### Variante A: Doppelklick (am einfachsten)

1. Den Ordner `gameprojekt` herunterladen bzw. entpacken.
2. Die Datei **`index.html`** (im Hauptordner `gameprojekt`) doppelklicken.
3. Im Browser auf **«Spiel starten»** klicken.
4. Im Spiel **Enter** drücken – los geht's!

### Variante B: VS Code mit Live Server (wie im Unterricht)

1. Den Ordner `gameprojekt` in **VS Code** öffnen (`Datei → Ordner öffnen…`).
2. Die Extension **«Live Server»** (von Ritwick Dey) installieren, falls noch nicht vorhanden.
3. Rechtsklick auf `index.html` → **«Open with Live Server»**.
4. Der Browser öffnet sich automatisch → **«Spiel starten»** → **Enter**.

> 💡 Tipp: Mit **F12** öffnest du die Browser-Konsole. Dort erscheint
> `Initializing BBZGame Script...` und es sind keine Errors sichtbar.

---

## 🎮 Steuerung

| Taste                  | Aktion                     |
| ---------------------- | -------------------------- |
| `Enter`                | Spiel starten              |
| `←` / `→`              | nach links / rechts laufen |
| `Leertaste` oder `↑`   | springen                   |
| `X`                    | Knochen werfen             |

## ⭐ Punkte & Regeln

- **+1** Punkt pro überlebter Sekunde
- **+10** Punkte pro eingesammeltem Leckerli (gelber Stern)
- **+25** Punkte pro Krähe, die mit einem Knochen getroffen wird
- Du hast **3 Leben** ❤️. Kiste oder Krähe berührt → ein Leben weniger
  (danach kurz unverwundbar, der Hund blinkt).
- Alle 15 Sekunden wird das Spiel schneller.
- Bei 0 Leben → **Game Over**. Dort kannst du deinen Namen in die
  **Highscoreliste** (Top 5) eintragen und **nochmals spielen**.

---

## 📁 Projektstruktur

Gemäss Tutorial («Erste Schritte → Projektstruktur»):

```
gameprojekt/
|-- index.html            <-- Startbildschirm (Ziel, Steuerung, Highscores)
|-- index.css             <-- Design des Startbildschirms
|-- highscore.js          <-- Highscoreliste (localStorage), von Start- und Gameover-Seite genutzt
|-- README.md             <-- diese Anleitung
|-- game/
|   |-- game.html         <-- HTML-Elemente des Spiels (Playground, Score, Leben)
|   |-- game.css          <-- Design des Spiels
|   |-- game.js           <-- Spiellogik (Game Loop)
|-- gameover/
|   |-- index.html        <-- Gameover-Bildschirm
|   |-- style.css         <-- Design des Gameover-Bildschirms
|   |-- gameover.js       <-- Score anzeigen + Highscore speichern
|-- lib/
|   |-- bbzgame.js        <-- BBZ Game Framework (lokale Kopie, funktioniert auch offline)
|-- assets/
    |-- images/           <-- Grafiken (SVG, selbst erstellt)
    |-- sounds/           <-- Soundeffekte (WAV, selbst erzeugt)
```

---

## ✅ Erfüllte Anforderungen

### Komponenten (mind. 3 bei Einzelarbeit / 5 bei Gruppenarbeit) – **8 von 9 umgesetzt**

| Komponente             | Umsetzung im Spiel                                                       | Code (`game/game.js`)                   |
| ---------------------- | ------------------------------------------------------------------------ | --------------------------------------- |
| Gravitation            | Hund springt und fällt mit `playerSpeedY` / `GRAVITATION` zurück          | `applyGravity()`                        |
| Gegner / Hindernisse   | Kisten am Boden spawnen und kommen von rechts                            | `spawnObstacle()`, `updateObstacles()`  |
| Sound                  | Sprung, Wurf, Leckerli, Treffer, Verletzung, Game Over                   | `playSound()`                           |
| Score                  | Punkte für Zeit, Leckerli und Krähen, Anzeige oben links                 | `addPoints()`, `everySecond()`          |
| Highscoreliste         | Top 5 mit Namen im `localStorage`, auf Start- und Gameover-Seite         | `highscore.js`                          |
| Autonome Gegner        | Krähen steuern selbständig auf die Höhe des Hundes zu                    | `updateCrows()`                         |
| Hintergrund Scrolling  | `backgroundPosition` des Playgrounds wird jedes Frame verschoben         | `scrollBackground()`                    |
| Ballistik (Schiessen)  | Knochen fliegen in einer Wurfparabel (eigene Gravitation, mit Cooldown)  | `throwBone()`, `updateBones()`          |

### Grundanforderungen

| Anforderung                                        | Umsetzung                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| Klares Ziel, zu Beginn kurz erklärt                | Startbildschirm + Info-Box im Spiel vor dem Start                        |
| Start und Ende (Gameover), Neustart möglich        | Enter startet, 0 Leben → Gameover-Seite mit «Nochmals spielen»           |
| Steuerung mit Tastatur                             | Pfeiltasten, Leertaste, X                                                |
| Keine Errors auf der Console                       | Getestet; Sound-Fehler (z. B. Autoplay-Sperre) werden abgefangen         |

### Programmieranforderungen

- **Formatierung:** einheitlich mit dem VS-Code-Autoformatter (Prettier, 4 Leerzeichen).
- **Sinnvolle Namen:** z. B. `applyGravity()`, `spawnCrow()`, `playerSpeedY`, `invincibleFrames`.
  Konstanten (Einstellungen) in `GROSSBUCHSTABEN` oben im Code.
- **Kommentare:** nur bei komplexeren Stellen (Ballistik, autonome Gegner, Unverwundbarkeit, localStorage).
- **Blöcke & Funktionen:** `game.js` ist in Abschnitte gegliedert (Elemente, Einstellungen,
  Spielzustand, Sounds, Anzeige, Spieler, Hintergrund, Spawnen, Bewegen, Spielablauf);
  der Game Loop ruft nur kurze, klar benannte Funktionen auf.
- **Techniken aus dem Unterricht/Tutorial:** `requestAnimationFrame`-Game-Loop,
  `querySelector`/`querySelectorAll` + `forEach`, `createElement`/`appendChild`/`remove`,
  `setInterval`/`clearInterval`, `if`/`else`, Listen & Schleifen, Events (`keydown`, `submit`),
  `localStorage`, `new Audio()` mit `onended`, `setImage` für Animationen,
  Seitenwechsel mit `window.location.href`.

---

## 🛠️ Anpassen

Alle wichtigen Werte stehen oben in `game/game.js` als Konstanten, z. B.:

```js
const GRAVITATION = 0.8; // stärkere/schwächere Schwerkraft
const JUMP_POWER = 16; // Sprunghöhe
const START_LIVES = 3; // Anzahl Leben
```

Highscores zurücksetzen: Browser-Konsole (F12) öffnen und
`localStorage.removeItem("bello-highscores")` eingeben.
