# Helgrind

(früher „Tiefenwissen“) Helgrind ist in der nordischen Sage das Tor zur Unterwelt der Hel.

Dungeon-Lernspiel im Browser. Du läufst und weichst aus, die Skills kämpfen von allein. Mit der Leertaste oder dem Pfeilknopf machst du einen kurzen Dash.

- **Räume** sind immer Kämpfe: große Rudel, Elitegegner, Minibosse und am Ende der Ebene ein Boss. In manchen steht ein Schrein, ab Ebene 2 haben einige eine Besonderheit wie Dunkelheit oder Steinschlag. Geräumte Räume lassen sich wiederholen.
- **Funde** sind unbekannt und werden im Lager untersucht. Ein Knopf führt hin, ein zweiter zurück in den letzten Raum. Eine richtige Antwort zeigt, was es ist. Danach lässt sich das Item mit weiteren Fragen bis Legendär aufwerten. Jede Frage kostet dabei einen Versuch, auch bei einer falschen Antwort. Funde haben vier Versuche, Funde von Minibossen und Bossen fünf. Bleibt die Farbe gleich, steigt die nächste Chance. Auch richtige Antworten in Folge erhöhen sie, auf Orange zählt beides nur halb. Bei 75 % richtigen Antworten sind es ein bis zwei Legendäre je Ebene.
- **Einstieg**: Auf Ebene 1 sind die ersten Räume leichter (`ANFANG` in `daten.js`), und in den ersten zehn übersteht man je einen tödlichen Treffer. Ab dem siebten rettet das mit weniger Leben. Vor der ersten Frage erklärt das Spiel, wie das Aufwerten geht.
- **Schwierigkeit**: Auf Ebene 2 und 3 wird ab dem vierten Raum jeder weitere etwas schwerer (`ANSTIEG`). Bosse halten auch gegen starke Helden so lange durch, dass man ihre Angriffe sieht (`DECKEL`). Nach einer Niederlage ist derselbe Raum etwas leichter. Ab dem fünften Fluch werden alle Monster zusätzlich stärker (`FLUCHLAST`).
- **Lernstand**: Unter „Fragen“ und am Ende steht je Thema, wie viele Antworten richtig waren, das Schwächste zuerst. Falsch beantwortete Fragen kommen nach etwa zehn anderen wieder.
- **Truhe**: Im Lager steht eine Truhe für Ausrüstung, die man weder tragen noch verkaufen will. Sie hat 12 Plätze und lässt sich mit Gold ausbauen. Beim Anlegen kann das alte Item statt in den Verkauf dorthin wandern, Legendäres kommt immer hinein. Ist sie voll, liegt es wieder bei den Funden.
- **Alles auf einmal untersuchen**: Bei der Gelehrten im Lager zählt jede Antwort für alle ausgewählten Funde, höchstens sechs.
- **Lager**: Fechtmeisterin (Skills), Einsiedler (Talente), Gelehrte (gemeinsames Untersuchen), Wirtin (Team), Schmied und Hexe (Flüche) kommen nach und nach dazu. Erst wenn man sie anspricht, ist ihr Bereich frei.
- **Bosse** haben drei Gestalten. Nach jedem Drittel ihrer Lebenspunkte verwandeln sie sich und bekommen neue Angriffe, zum Beispiel Knochenkönig, Knochendrache, Totengeist. Dazu kommen Aufgaben: Wachen besiegen, Lichter einsammeln, sich hinter Eisblöcken verstecken oder in die grüne Fläche retten. Grün ist immer sicher.
- **Flüche**: höchstens einmal je Raum wählbar, immer zusammen mit einem Bonus. Flüche machen die Monster stärker, Boni bringen mehr Gold, XP oder bessere Funde. Beide stapeln sich und gelten, bis man besiegt wird.
- **Schmiede**: Items verstärken, legendäre Kräfte übertragen oder zwei Items verschmelzen. Beim Verschmelzen zerstört eine falsche Antwort beide.
- **Skills**: vier Angriffsreihen und eine Schutz-Reihe mit je sechs Skills, ohne Obergrenze steigerbar. Jeder hat zehn eigene Verbesserungen, die sein Verhalten ändern. Die letzte ist riskant: viel stärker, aber mit einem deutlichen Nachteil. Dazu kommen Werte und Kombis. Jeder Skill hat genau eine Kombi mit jeder anderen Angriffsreihe und eine mit der Schutz-Reihe. Dort gibt es sechs Schutz-Skills (ab Level 8). Jeder Skill wächst außerdem mit einem Wert des Helden, zum Beispiel Heiliges Feuer mit Leben (`WAECHST`, `SKAL`). Bei jeder Stufe stehen drei zur Wahl, immer in verschiedene Richtungen (`RICHTUNG`, `angebot`). Ab Stufe 11 lassen sich eigene Verbesserungen einmal ausbauen (`AUSBAU`).
- **Reichweite** flacht ab: Die ersten Punkte zählen fast voll, danach bringt jeder weitere weniger (`weitung` in `skills.js`). Eigene Effekte werden durchsichtiger, je mehr Bild sie bedecken, und Bodenwarnungen liegen immer darüber.
- **Karte**: In geräumten Räumen springt man mit einem Tipp in jeden Raum, in dem man schon war.
- **Talente**: ein Baum. Ebenen mit Werten wechseln sich mit Ebenen ab, in denen man nur ein oder zwei starke Talente nehmen darf. Die Wahl hängt nie von früheren Talenten ab.
- **Mithelden**: acht Helden zum Anheuern. Jeder trägt einen Support-Skill und eine Aura, die man frei vergibt und mit Gold ausbaut. Bis zu fünf Teamplätze gibt es ebenfalls für Gold.
- **Endlosmodus**: Nach der dritten Ebene geht es in sieben Welten weiter. Bosse lernen Angriffe voneinander, und jede Ebene hat feste Flüche.
- Wer besiegt wird, wacht im Lager auf und behält alles außer Flüchen und Boni.
- Gebaut für das Handy, hoch und quer. Am Rechner geht es mit den Pfeiltasten oder WASD.

## Starten

Das Spiel lädt `fragen.json` nach und braucht deshalb einen kleinen Webserver:

    python3 -m http.server

Danach `http://localhost:8000` öffnen.

## Lehrplan

Alle Themen sind den Lernbereichen der sächsischen Lehrpläne für das Gymnasium zugeordnet (Informatik 2022, Physik in der Fassung von 2026, Mathematik in der Fassung von 2021). Die Stelle steht bei jedem Thema unter `lehrplan`. Chemie und Biologie (beide in der Fassung bis 2025) und Deutsch (Fassung 2022) sind zum Ausprobieren mit den Pflichtbereichen der Klassen 9 und 10 dabei. Geographie folgt dem Lehrplan der Oberschule (Klasse 10, Fassung 2004/2009/2019) und umfasst die Lernbereiche 1 und 2 ohne Wahlbereiche. Projektmanagement hat im Lehrplan keinen eigenen Lernbereich und ist als Zusatz gekennzeichnet.

Der Leistungskurs Informatik (Klasse 11/12, Lehrplan 2022) folgt den Lernbereichen und Seiten von https://informatikinschule.de. Seine Themen beginnen mit `lk` und haben `"schulart": "Leistungskurs"` und `"klassen": [11]`. Die 11 steht dabei für beide Jahre.

## Fragen ergänzen

Die Fragen prüfen Grundlagen, die in jedem Unterricht vorkommen, und fragen sie auf verschiedene Arten ab: Begriff, Beispiel, Fehler finden, ordnen, rechnen. Deutsch kommt ohne bestimmte Werke aus.

Alles steht in `fragen.json`. Ein neues Thema kommt in die Liste `themen`, seine Fragen in `fragen`. `klassen` legt fest, bei welchen Klassen das Thema zur Auswahl steht, zum Beispiel `[9, 10]`. Neue Fächer und Klassen erscheinen dadurch von selbst. `schulart` nennt die Schulart, ohne Angabe gilt `Gymnasium`. `stufe` ist 1 (leicht, AFB I), 2 (mittel, AFB II) oder 3 (schwer). Hat eine Klasse mehr als 12 Themen, werden sie nach `lehrplan` gruppiert angezeigt. Mit `"vorwahl": false` steht ein Thema zur Auswahl, ist aber nicht angekreuzt. Jede `id` darf nur einmal vorkommen. Die `id` eines Themas besteht nur aus Kleinbuchstaben und Ziffern.

| typ | Felder |
|---|---|
| `auswahl` | `antworten`, `richtig` (Liste der richtigen Positionen, ab 0; mehrere möglich) |
| `zahl` | `loesung`, wahlweise `einheit` und `toleranz` |
| `reihenfolge` | `teile` in richtiger Reihenfolge |

Überall möglich: `code` für einen abgesetzten Block. Bei `auswahl` erklärt `irrtum` den Denkfehler hinter einer Falschantwort, zum Beispiel `{"1": "Du hast …"}`. Pflicht: `frage` und `erklaerung`.

Aufgaben mit immer neuen Zahlen stehen als Vorlagen in `aufgaben.js`.
Mit `#klasse9-sql-ki` am Ende der Adresse sind Schulart, Klasse, Fach und Lernbereiche vorausgewählt, der Link führt direkt zur Wahl des ersten Skills. Diesen Link kopiert auch der Knopf bei den Lernbereichen. In einem Lauf kommen nur Fragen aus einem Fach vor.

Name und Bestenliste liegen nur im Browser (`tw-name`, `tw-liste`), die Punkte stehen in `spiel.js` unter `PUNKTE`.

Die Hinweise im ersten Lauf stehen in `tafeln.js` unter `SCHULE`.

## Dateien

- `daten.js`: Talente, Items, Mithelden, Gegner und die Schwierigkeit (`SCHWER`)
- `skills.js`: die 30 Skills mit Werten, Verbesserungen und Wirkung
- `gegner.js`: Verhalten der Gegner
- `spiel.js`: Spiellogik, Karte, Bosse, Team
- `zeichnen.js`, `skillbilder.js`, `bilder.js`: Grafik
- `musik.js`, `musik/`: Musik. Jedes Stück hat zwei bis drei gleich lange Spuren, die das Spiel je nach Kampf zuschaltet. Noten und Klänge stehen in `tools/musik.py`, das alle MP3s neu ausrechnet (braucht numpy, scipy, numba und ffmpeg). Nichts daran ist gesampelt.
- `aufgaben.js`: Vorlagen für Rechen- und Codeaufgaben mit Zufallszahlen
- `tafeln.js`: Fragen, Funde, Schmiede, Heldentafel, Startbild
- `schrift/`: Alegreya Sans und Grenze Gotisch, beide unter der SIL Open Font License
