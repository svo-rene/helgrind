# Tiefenwissen

Dungeon-Lernspiel im Browser. Du läufst und weichst aus, die Skills kämpfen von allein. Mit der Leertaste oder dem Pfeilknopf machst du einen kurzen Dash.

- **Monsterräume** geben XP für Talente, manchmal auch Gold.
- **Bibliotheken** stellen Fragen und geben dafür Items und Gold.
- **Gold** steigert Skills und wechselt sie. Es gibt vier Reihen mit je fünf Skills, frei ab Level 1, 5, 11 und 18. Pro Reihe ist einer aktiv, je Stufe wählt man eine Verbesserung.
- **Ausrüstung** hat elf Plätze. Vor jeder Wahl zeigt das Spiel, welche Werte besser (▲) und welche schlechter (▼) werden.
- **Elitegegner** tragen bis zu drei zufällige Boni (`ELITEN`), ganze Rudel manchmal einen.
- Jede Ebene ist eine Karte aus verbundenen Räumen. Geräumte Monsterräume lassen sich am Gong wiederholen.
- Wer besiegt wird, wacht in der Bibliothek auf und behält alles.

## Starten

Das Spiel lädt `fragen.json` nach und braucht deshalb einen kleinen Webserver:

    python3 -m http.server

Danach `http://localhost:8000` öffnen.

## Lehrplan

Die Themen in Informatik und Physik sind den Lernbereichen der sächsischen Lehrpläne für das Gymnasium zugeordnet (Informatik 2022, Physik in der Fassung von 2026). Die Stelle steht bei jedem Thema unter `lehrplan`. Projektmanagement hat dort keinen eigenen Lernbereich und ist als Zusatz gekennzeichnet. Die Mathe-Themen sind noch nicht abgeglichen.

## Fragen ergänzen

Alles steht in `fragen.json`. Ein neues Thema kommt in die Liste `themen`, seine Fragen in `fragen`. `klassen` legt fest, bei welchen Klassen das Thema zur Auswahl steht, zum Beispiel `[9, 10]`. Neue Klassen erscheinen dadurch von selbst. `stufe` ist 1 (leicht, AFB I), 2 (mittel, AFB II) oder 3 (schwer). Mit `"vorwahl": false` steht ein Thema zur Auswahl, ist aber nicht angekreuzt. Jede `id` darf nur einmal vorkommen. Die `id` eines Themas besteht nur aus Kleinbuchstaben und Ziffern.

| typ | Felder |
|---|---|
| `auswahl` | `antworten`, `richtig` (Liste der richtigen Positionen, ab 0; mehrere möglich) |
| `luecke` | `loesungen` (alle erlaubten Schreibweisen) |
| `zahl` | `loesung`, wahlweise `einheit` und `toleranz` |
| `reihenfolge` | `teile` in richtiger Reihenfolge |

Überall möglich: `code` für einen abgesetzten Block. Pflicht: `frage` und `erklaerung`.
Mit `#klasse9-sql-ki` am Ende der Adresse sind Klasse und Themen vorausgewählt.

## Dateien

- `daten.js`: Talente, Items, Gegner und die Schwierigkeit (`SCHWER`)
- `skills.js`: die 20 Skills mit Werten, Verbesserungen und Wirkung
- `spiel.js`: Spiellogik, Karte, Bosse
- `zeichnen.js`, `skillbilder.js`, `bilder.js`: Grafik
- `tafeln.js`: Fragen, Heldentafel, Startbild
