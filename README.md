# Tiefenwissen

Dungeon-Lernspiel im Browser. Du läufst und weichst aus, die Skills kämpfen von allein. Mit der Leertaste oder dem Pfeilknopf machst du einen kurzen Dash.

- **Räume** sind immer Kämpfe: große Rudel, Elitegegner, Minibosse und am Ende der Ebene ein Boss. Manche Räume bieten einen Fluch mit Belohnung oder einen Schrein. Geräumte Räume lassen sich wiederholen.
- **Funde** sind unbekannt. Eine richtige Antwort zeigt, was es ist. Danach lässt sich das Item mit weiteren Fragen bis Legendär aufwerten, normale Funde dreimal, Funde von Minibossen und Bossen öfter. Nach einer falschen Antwort ist mit dem Aufwerten Schluss.
- **Schmiede**: Items verstärken, legendäre Kräfte übertragen oder zwei Items verschmelzen. Beim Verschmelzen zerstört eine falsche Antwort beide.
- **Skills**: vier Reihen mit je fünf Skills, ohne Obergrenze steigerbar, mit Verbesserungen zur Wahl und Kombinationen.
- **Talente**: ein Baum. Ebenen mit Werten wechseln sich mit Ebenen ab, in denen man nur ein oder zwei starke Talente nehmen darf. Die Wahl hängt nie von früheren Talenten ab.
- **Mithelden**: acht Helden zum Anheuern. Jeder trägt einen Support-Skill und eine Aura, die man frei vergibt und mit Gold ausbaut. Bis zu fünf Teamplätze gibt es ebenfalls für Gold.
- **Endlosmodus**: Nach der dritten Ebene geht es mit stärkeren Gegnern und immer neuen Bossen weiter.
- Wer besiegt wird, wacht im Lager auf und behält alles.
- Gebaut für das Handy, hoch und quer. Am Rechner geht es mit den Pfeiltasten oder WASD.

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

- `daten.js`: Talente, Items, Mithelden, Gegner und die Schwierigkeit (`SCHWER`)
- `skills.js`: die 20 Skills mit Werten, Verbesserungen und Wirkung
- `gegner.js`: Verhalten der Gegner
- `spiel.js`: Spiellogik, Karte, Bosse, Team
- `zeichnen.js`, `skillbilder.js`, `bilder.js`: Grafik
- `tafeln.js`: Fragen, Funde, Schmiede, Heldentafel, Startbild
- `schrift/`: Alegreya Sans und Grenze Gotisch, beide unter der SIL Open Font License
