'use strict';
// Alle Spielwerte an einem Ort. Zum Balancieren reicht diese Datei.

const SKILLS = {
  wirbel: { name:'Wirbelsturm', text:'Klingen kreisen um dich und treffen alles in deiner Nähe.', farbe:'#edf0df', schaden:34, radius:98,
    extras:{ blut:{name:'Blutdurst',text:'Treffer heilen dich ein wenig',preis:140}, gross:{name:'Lange Klingen',text:'+40 % Fläche',preis:260} } },
  feuer: { name:'Heiliges Feuer', text:'Eine Feueraura verbrennt alle Gegner ringsum und langsam auch dich.', farbe:'#ff6a3d', schaden:25, radius:142,
    extras:{ innen:{name:'Innere Glut',text:'Das Feuer verletzt dich nicht mehr',preis:140}, nach:{name:'Nachbrennen',text:'Gegner brennen außerhalb 2 s weiter',preis:260} } },
  frost: { name:'Frostwirbel', text:'Alle 2,4 s entsteht unter dir ein Eiswirbel, der schadet und bremst.', farbe:'#8fdcf0', schaden:40, radius:118, takt:2.4,
    extras:{ zwei:{name:'Doppelwirbel',text:'Ein zweiter Wirbel erscheint beim nächsten Gegner',preis:180}, kalt:{name:'Tiefkühlung',text:'Wirbel bremsen fast bis zum Stillstand',preis:240} } },
  blitz: { name:'Kettenblitz', text:'Alle 1,1 s springt ein Blitz über mehrere Gegner.', farbe:'#ffe97a', schaden:32, radius:310, takt:1.1,
    extras:{ kette:{name:'Lange Kette',text:'+3 Sprünge',preis:180}, schock:{name:'Schock',text:'Getroffene erleiden 25 % mehr Schaden',preis:280} } },
  gift: { name:'Giftspur', text:'Wo du läufst, bleibt ätzendes Gift zurück.', farbe:'#a8d84a', schaden:36, radius:40,
    extras:{ lang:{name:'Zäher Schleim',text:'Die Spur hält doppelt so lange',preis:160}, breit:{name:'Breite Spur',text:'+60 % Fläche',preis:240} } }
};
const PREIS_NEU = [0, 160, 420, 900, 1600];           // Preis des 2., 3., 4., 5. Skills
const MAX_STUFE = 10;
const preisStufe = n => Math.round(50 * Math.pow(1.6, n - 1) / 5) * 5;

// Schwierigkeit: hier drehen, wenn das Spiel zu leicht oder zu schwer ist
const SCHWER = {
  leben:1.65, lebenJeTiefe:1.27,        // Gegnerleben und Wachstum je Tiefe
  schaden:1.6, schadenJeTiefe:1.11,   // Gegnerschaden und Wachstum je Tiefe
  anzahl:90, anzahlJeTiefe:15, gleichzeitig:70, gleichzeitigJeTiefe:6,
  boden:28, bodenJeTiefe:1.05,         // Schaden der Bodenzeichen
  boss:12500, xp:.62, gold:19
};

// Talente: [id, Name, Text, Ränge]. Kosten: 1 Punkt je Rang. Die vier Knoten eines Asts brauchen 0, 3, 6, 9 Punkte im Ast.
const TALENTE = [
  { name:'Zerstörung', knoten:[['wucht','Wucht','+8 % Schaden',5],['weite','Weite','+8 % Fläche',3],['praezision','Präzision','+5 % kritische Treffer',3],['kette','Kettenreaktion','Jeder vierte besiegte Gegner explodiert',1]] },
  { name:'Bewegung',   knoten:[['leicht','Leichtfuß','+4 % Tempo',5],['schwung','Schwung','+7 % Schaden, solange du läufst',3],['magnet','Magnet','+35 % Sammelradius',3],['wind','Windläufer','Dein Bonus auf Tempo zählt auch als Schaden',1]] },
  { name:'Überleben',  knoten:[['zaeh','Zähigkeit','+14 Leben',5],['quelle','Quelle','+0,8 Leben pro Sekunde',3],['panzer','Panzer','5 % weniger erlittener Schaden',3],['chance','Zweite Chance','Überlebe einmal je Raum einen tödlichen Treffer',1]] },
  { name:'Wissen',     knoten:[['nase','Goldnase','+10 % Gold aus Fragen',5],['joker','Joker','+1 Joker je Frageraum',3],['auge','Sammlerauge','Bessere Chance auf seltene Items',3],['meister','Meisterschüler','Je Frageraum ein zweiter Versuch',1]] }
];
const SCHWELLE = [0, 3, 6, 9];

const SLOTS = { waffe:['Klinge','Stab','Axt','Sichel'], helm:['Haube','Krone','Maske'], ruestung:['Robe','Weste','Kutte'], stiefel:['Stiefel','Sandalen'], ring:['Ring','Siegel'], amulett:['Amulett','Kette'] };
const SLOTNAME = { waffe:'Waffe', helm:'Helm', ruestung:'Rüstung', stiefel:'Stiefel', ring:'Ring', amulett:'Amulett' };
// Eigenschaften: Grundwert, Text, Namenszusatz, Zuwachs je Tiefe
const EIGEN = {
  schaden:{ w:.10, t:v=>`+${pz(v)} Schaden`, n:'der Wucht', z:.11 },
  flaeche:{ w:.08, t:v=>`+${pz(v)} Fläche`, n:'der Weite', z:.06 },
  tempo:{ w:.05, t:v=>`+${pz(v)} Tempo`, n:'des Windes', z:.03 },
  leben:{ w:15, t:v=>`+${Math.round(v)} Leben`, n:'des Ochsen', z:.12 },
  regen:{ w:.7, t:v=>`+${v.toFixed(1).replace('.',',')} Leben pro Sekunde`, n:'der Quelle', z:.10 },
  panzer:{ w:.035, t:v=>`${pz(v)} weniger erlittener Schaden`, n:'des Bollwerks', z:.04 },
  krit:{ w:.04, t:v=>`+${pz(v)} kritische Treffer`, n:'des Falken', z:.05 },
  takt:{ w:.06, t:v=>`+${pz(v)} Skilltakt`, n:'der Eile', z:.04 }
};
const SLOTEIGEN = { waffe:['schaden','krit','flaeche','takt'], helm:['leben','flaeche','takt','regen'], ruestung:['leben','panzer','regen','schaden'], stiefel:['tempo','leben','panzer','schaden'], ring:['schaden','krit','takt','leben'], amulett:['flaeche','schaden','regen','takt'] };
const RANG = [ {name:'Normal',f:'#b9c4bb',m:1,n:1}, {name:'Magisch',f:'#86b8ff',m:1.1,n:2}, {name:'Selten',f:'#f4e06a',m:1.25,n:3}, {name:'Legendär',f:'#ff8d5c',m:1.35,n:2} ];

const LEGENDEN = {
  sturmstiefel:{ slot:'stiefel', skill:'wirbel', name:'Sturmstiefel', text:'+50 % Tempo mit Wirbelsturm. Stehenbleiben kostet Leben.' },
  sonne:{ slot:'amulett', skill:'feuer', name:'Herz der Sonne', text:'Heiliges Feuer hat +200 % Fläche, verbrennt dich aber doppelt so schnell.' },
  nullpunkt:{ slot:'ring', skill:'frost', name:'Nullpunkt', text:'Frostwirbel saugen Gegner ein. Gebremste Gegner explodieren beim Tod.' },
  rekursion:{ slot:'waffe', skill:'frost', name:'Rekursion', text:'Jeder Frostwirbel hinterlässt einen kleineren, der wieder einen kleineren hinterlässt.' },
  overclock:{ slot:'helm', name:'Overclock', text:'Jede richtige Antwort in Folge gibt +10 % Tempo, höchstens 50 %. Ein Fehler setzt den Bonus zurück.' },
  ableiter:{ slot:'ruestung', skill:'blitz', name:'Blitzableiter', text:'Kettenblitz springt doppelt so oft. Wirst du getroffen, schlägt sofort ein Blitz zurück.' },
  schnecke:{ slot:'stiefel', skill:'gift', name:'Schneckenkönig', text:'Giftspur hat +150 % Fläche und hält dreimal so lange. 10 % weniger Tempo.' },
  stapel:{ slot:'waffe', name:'Stapelüberlauf', text:'Jeder besiegte Gegner gibt +2 % Schaden bis zum Ende des Raums, höchstens 100 %.' },
  phoenix:{ slot:'ruestung', skill:'feuer', name:'Phönixmantel', text:'Stirbt ein Gegner im Heiligen Feuer, heilt dich das um 2 % deines Lebens.' },
  rechner:{ slot:'amulett', name:'Goldener Taschenrechner', text:'+1 % Schaden je 10 Gold, die du besitzt, höchstens 100 %.' },
  echo:{ slot:'ring', name:'Echoring', text:'Frostwirbel und Kettenblitz lösen jedes Mal doppelt aus.' },
  perpetuum:{ slot:'stiefel', name:'Perpetuum mobile', text:'Solange du läufst, wächst dein Schaden um bis zu 80 %. Stehenbleiben setzt ihn zurück.' }
};

const EBENEN = [
  { name:'Katakomben', boss:'Der Knochenkönig', boden:['#2b3833','#25312d','#303e38'], fuge:'#19221f', wand:'#4d5f56', wandO:'#6d8276', wandS:'#2f3d37', licht:'#ffb26b' },
  { name:'Gletschergruft', boss:'Das Gletscherherz', boden:['#2c4048','#263940','#334a52'], fuge:'#18262b', wand:'#5b7f8a', wandO:'#8cb4bd', wandS:'#365059', licht:'#a9ecff' },
  { name:'Glutkern', boss:'Der Aschefürst', boden:['#3c2925','#34231f','#46302a'], fuge:'#1f1210', wand:'#74483a', wandO:'#a0654e', wandS:'#472a22', licht:'#ff8a4a' }
];
const BIBLIOTHEK = { name:'Bibliothek', boden:['#4a3426','#432e21','#52392a'], fuge:'#2b1c13', wand:'#6b4a33', wandO:'#8d6546', wandS:'#40291b', licht:'#ffd48a' };
const TIEFE_JE_EBENE = 6;                              // so viel stärker werden Gegner von Ebene zu Ebene
const ELITEN = {                                       // Eigenschaften der Elitegegner
  flink:{ name:'Flinker', f:'#ffe97a' },               // deutlich schneller
  glut:{ name:'Glühender', f:'#ff6a3d' },              // lässt Feuerkreise unter dir entstehen
  teiler:{ name:'Berstender', f:'#a8d84a' },           // zerfällt beim Tod in Schleime
  strahl:{ name:'Strahlender', f:'#8fdcf0' }           // schießt ein Kreuz aus Strahlen
};

// Gegner: Leben, Tempo, Schaden, Radius, XP
const GEGNER = {
  schleim:{ hp:34, v:78, d:8, r:19, xp:1 },
  maus:{ hp:15, v:158, d:5, r:14, xp:1 },
  skelett:{ hp:46, v:104, d:9, r:18, xp:1.5 },
  schuetze:{ hp:32, v:88, d:9, r:17, xp:2 },
  brocken:{ hp:150, v:58, d:17, r:30, xp:4 },
  zuender:{ hp:26, v:132, d:20, r:16, xp:1.5 }
};
const STUFENNAME = ['', 'leicht', 'mittel', 'schwer'];

function pz(v){ return Math.round(v*100) + ' %'; }
