'use strict';
// Alle Spielwerte an einem Ort. Zum Balancieren reicht diese Datei.

// Schwierigkeit: hier drehen, wenn das Spiel zu leicht oder zu schwer ist
const SCHWER = {
  leben:2, lebenJeTiefe:1.35,        // Gegnerleben und Wachstum je Tiefe
  schaden:2.4, schadenJeTiefe:1.115,   // Gegnerschaden und Wachstum je Tiefe
  anzahl:90, anzahlJeTiefe:15, gleichzeitig:70, gleichzeitigJeTiefe:6,
  boden:32, bodenJeTiefe:1.05,         // Schaden der Bodenzeichen
  boss:15000, xp:.62, gold:19
};

// Talente: [id, Name, besondere Wirkung, Ränge, Werte je Rang]. Die vier Knoten eines Asts brauchen 0, 3, 6, 9 Punkte im Ast.
// Jeder Knoten bringt mindestens einen der einfachen Werte: Schaden, Leben, Reichweite oder Tempo.
const TALENTE = [
  { name:'Zerstörung', knoten:[['wucht','Wucht','',5,{schaden:.08}],['weite','Weite','',3,{flaeche:.05}],['praezision','Präzision','',3,{krit:.05,schaden:.03}],['kette','Kettenreaktion','Jeder vierte besiegte Gegner explodiert',1,{schaden:.1}]] },
  { name:'Bewegung',   knoten:[['leicht','Leichtfuß','',5,{tempo:.04}],['schwung','Schwung','+7 % Schaden, solange du läufst',3,{tempo:.02}],['magnet','Magnet','+35 % Sammelradius',3,{tempo:.02}],['wind','Windläufer','Dein Bonus auf Tempo zählt auch als Schaden',1,{tempo:.06}]] },
  { name:'Überleben',  knoten:[['zaeh','Zähigkeit','',5,{leben:14}],['quelle','Quelle','',3,{regen:.8,leben:5}],['panzer','Panzer','',3,{panzer:.05,leben:5}],['chance','Zweite Chance','Überlebe einmal je Raum einen tödlichen Treffer',1,{leben:25}]] },
  { name:'Wissen',     knoten:[['nase','Goldnase','+10 % Gold aus Fragen',5,{schaden:.02}],['joker','Joker','+1 Joker je Bibliothek',3,{leben:8}],['auge','Sammlerauge','Bessere Chance auf seltene Items',3,{flaeche:.03}],['meister','Meisterschüler','Je Bibliothek ein zweiter Versuch',1,{schaden:.1}]] }
];
const SCHWELLE = [0, 3, 6, 9];

// Arten von Ausrüstung: Name und mögliche Bezeichnungen. Ringe trägt man zwei.
const SLOTS = {
  waffe:['Waffe',['Klinge','Stab','Axt','Sichel']], helm:['Helm',['Helm','Haube','Krone']], schultern:['Schultern',['Schulterplatten','Mantelkragen']], brust:['Brust',['Brustpanzer','Robe','Weste']], arme:['Arme',['Handschuhe','Armschienen']],
  beine:['Beine',['Beinschienen','Hose']], fuesse:['Füße',['Stiefel','Sandalen']], amulett:['Amulett',['Amulett','Halskette']], ohrring:['Ohrringe',['Ohrringe','Ohrstecker']], ring:['Ring',['Ring','Siegelring']]
};
const PLAETZE = { waffe:'waffe', helm:'helm', schultern:'schultern', brust:'brust', arme:'arme', amulett:'amulett', ohrring:'ohrring', ring1:'ring', ring2:'ring', beine:'beine', fuesse:'fuesse' };
const PLATZNAME = p => p === 'ring1' ? 'Linker Ring' : p === 'ring2' ? 'Rechter Ring' : SLOTS[p][0];
// Eigenschaften: Grundwert auf Items, Zuwachs je Tiefe, Name, Namenszusatz, Darstellung
const plus = v => (v < 0 ? '−' : '+')+Math.round(Math.abs(v)*100)+' %';
const EIGEN = {
  schaden:{ w:.075, z:.11, name:'Schaden', n:'der Wucht', f:plus },
  leben:{ w:11, z:.12, name:'Leben', n:'des Ochsen', f:v => ''+Math.round(v), g:v => '+'+Math.round(v) },
  flaeche:{ w:.035, z:.06, name:'Reichweite', n:'der Weite', f:plus },
  tempo:{ w:.045, z:.035, name:'Lauftempo', n:'des Windes', f:plus },
  takt:{ w:.045, z:.04, name:'Angriffstempo', n:'der Eile', f:plus },
  krit:{ w:.03, z:.05, name:'Krit-Chance', n:'des Falken', f:pz },
  regen:{ w:.5, z:.10, name:'Heilung pro Sekunde', n:'der Quelle', f:v => v.toFixed(1).replace('.', ',') },
  panzer:{ w:.022, z:.04, name:'Schutz', n:'des Bollwerks', f:pz }
};
const eigenText = (k, v) => `${(EIGEN[k].g || (v => { const t = EIGEN[k].f(v); return /^[+−]/.test(t) ? t : '+'+t; }))(v)} ${EIGEN[k].name}`;
// Der erste Wert ist immer dabei, damit jedes Item sofort etwas Verständliches bringt. Ringe würfeln ihren ersten Wert.
const HAUPT = ['schaden','leben','flaeche','tempo'];
const SLOTEIGEN = { waffe:['schaden','takt','krit','flaeche'], helm:['leben','flaeche','regen','takt'], schultern:['schaden','leben','panzer','krit'], brust:['leben','panzer','regen','schaden'], arme:['schaden','takt','krit','leben'], beine:['leben','tempo','panzer','regen'], fuesse:['tempo','leben','flaeche','panzer'], amulett:['flaeche','schaden','leben','regen'], ohrring:['flaeche','krit','takt','schaden'], ring:['schaden','leben','flaeche','tempo','krit','takt'] };
const RANG = [ {name:'Normal',f:'#b9c4bb',m:1,n:1}, {name:'Magisch',f:'#86b8ff',m:1.1,n:2}, {name:'Selten',f:'#f4e06a',m:1.25,n:3}, {name:'Legendär',f:'#ff8d5c',m:1.35,n:3} ];

// m wirkt wie eine Skillverbesserung (siehe skills.js) auf den genannten Skill
const LEGENDEN = {
  sturmstiefel:{ slot:'fuesse', skill:'wirbel', name:'Sturmstiefel', text:'+50 % Tempo mit Wirbelsturm. Stehenbleiben kostet Leben.' },
  sonne:{ slot:'amulett', skill:'feuer', name:'Herz der Sonne', text:'Heiliges Feuer reicht doppelt so weit, verbrennt dich aber doppelt so schnell.', m:{ f:1 } },
  nullpunkt:{ slot:'ring', skill:'frost', name:'Nullpunkt', text:'Frostwirbel saugen Gegner ein. Gebremste Gegner explodieren beim Tod.' },
  rekursion:{ slot:'waffe', skill:'frost', name:'Rekursion', text:'Jeder Frostwirbel hinterlässt einen kleineren, der wieder einen kleineren hinterlässt.' },
  ableiter:{ slot:'arme', skill:'blitz', name:'Blitzableiter', text:'Kettenblitz springt doppelt so oft. Wirst du getroffen, schlägt sofort ein Blitz zurück.', m:{ nx:2 } },
  schnecke:{ slot:'fuesse', skill:'gift', name:'Schneckenkönig', text:'Giftspur hat +60 % Reichweite und hält dreimal so lange. 10 % weniger Tempo.', m:{ f:.6, l:2 } },
  phoenix:{ slot:'brust', skill:'feuer', name:'Phönixmantel', text:'Stirbt ein Gegner im Heiligen Feuer, heilt dich das um 2 % deines Lebens.' },
  krone:{ slot:'helm', skill:'sterne', name:'Sternenkrone', text:'Doppelt so viele Sterne im Sternenkreis.', m:{ nx:2 } },
  koecher:{ slot:'schultern', skill:'pfeile', name:'Endloser Köcher', text:'Zauberpfeile fliegen doppelt so oft.', m:{ t:1 } },
  beben:{ slot:'fuesse', skill:'donner', name:'Bebenstiefel', text:'Donnerschritt bebt doppelt so oft und hat +25 % Reichweite.', m:{ t:1, f:.25 } },
  meteorkern:{ slot:'amulett', skill:'meteor', name:'Meteorkern', text:'Zwei zusätzliche Meteore bei jedem Einschlag.', m:{ n:2 } },
  prisma:{ slot:'waffe', skill:'strahl', name:'Prisma', text:'Drei zusätzliche Lichtstrahlen.', m:{ n:3 } },
  leitwolf:{ slot:'ring', skill:'wolf', name:'Ring des Leitwolfs', text:'Zwei zusätzliche Geisterwölfe.', m:{ n:2 } },
  drache:{ slot:'brust', skill:'atem', name:'Drachenschuppe', text:'Drachenatem trifft ringsum statt nur nach vorn, dort mit 60 % Schaden.', m:{ rund:1 } },
  overclock:{ slot:'helm', name:'Overclock', text:'Jede richtige Antwort in Folge gibt +10 % Tempo, höchstens 50 %. Ein Fehler setzt den Bonus zurück.' },
  stapel:{ slot:'waffe', name:'Stapelüberlauf', text:'Jeder besiegte Gegner gibt +2 % Schaden bis zum Ende des Raums, höchstens 100 %.' },
  rechner:{ slot:'amulett', name:'Goldener Taschenrechner', text:'+1 % Schaden je 10 Gold, die du besitzt, höchstens 100 %.' },
  echo:{ slot:'ohrring', name:'Echo-Ohrringe', text:'Skills, die in festem Takt auslösen, lösen jedes Mal doppelt aus.' },
  perpetuum:{ slot:'beine', name:'Perpetuum mobile', text:'Solange du läufst, wächst dein Schaden um bis zu 80 %. Stehenbleiben setzt ihn zurück.' }
};

const EBENEN = [
  { name:'Katakomben', boss:'Der Knochenkönig', boden:['#2b3833','#25312d','#303e38'], fuge:'#19221f', wand:'#4d5f56', wandO:'#6d8276', wandS:'#2f3d37', licht:'#ffb26b' },
  { name:'Gletschergruft', boss:'Das Gletscherherz', boden:['#2c4048','#263940','#334a52'], fuge:'#18262b', wand:'#5b7f8a', wandO:'#8cb4bd', wandS:'#365059', licht:'#a9ecff' },
  { name:'Glutkern', boss:'Der Aschefürst', boden:['#3c2925','#34231f','#46302a'], fuge:'#1f1210', wand:'#74483a', wandO:'#a0654e', wandS:'#472a22', licht:'#ff8a4a' }
];
const BIBLIOTHEK = { name:'Bibliothek', boden:['#4a3426','#432e21','#52392a'], fuge:'#2b1c13', wand:'#6b4a33', wandO:'#8d6546', wandS:'#40291b', licht:'#ffd48a' };
const TIEFE_JE_EBENE = 6;                              // so viel stärker werden Gegner von Ebene zu Ebene
// Boni der Elitegegner. Je tiefer der Raum, desto mehr davon trägt einer gleichzeitig (1 bis 3).
const ELITEN = {
  flink:{ name:'flink', f:'#ffe97a' },                 // 45 % schneller
  stark:{ name:'stark', f:'#ff5a4a' },                 // 60 % mehr Schaden
  zaeh:{ name:'gepanzert', f:'#c9d2cc' },              // nimmt 35 % weniger Schaden
  diener:{ name:'ruft Diener', f:'#c79bff' },          // beschwört regelmäßig ein kleines Rudel
  eis:{ name:'eisig', f:'#7fd8ff' },                   // bremst dich in seiner Nähe
  vampir:{ name:'Blutsauger', f:'#e0385e' },           // heilt sich, wenn er dich trifft
  wut:{ name:'rasend', f:'#ff9a3d' },                  // unter halbem Leben viel schneller
  glut:{ name:'glühend', f:'#ff6a3d' },                // lässt Feuerkreise unter dir entstehen
  teiler:{ name:'berstend', f:'#a8d84a' },             // zerfällt beim Tod in Schleime
  strahl:{ name:'strahlend', f:'#8fdcf0' }             // schießt ein Kreuz aus Strahlen
};
const EISRADIUS = 200, RUDELBONUS = ['flink','stark','zaeh']; // diese Boni kann auch ein ganzes normales Rudel haben

// Gegner: Leben, Tempo, Schaden, Radius, XP
const GEGNER = {
  schleim:{ hp:34, v:78, d:8, r:19, xp:1 },
  maus:{ hp:15, v:158, d:5, r:14, xp:1 },
  skelett:{ hp:46, v:104, d:9, r:18, xp:1.5 },
  schuetze:{ hp:32, v:88, d:9, r:17, xp:2 },
  brocken:{ hp:150, v:58, d:17, r:30, xp:4 },
  zuender:{ hp:26, v:132, d:20, r:16, xp:1.5 },
  schild:{ hp:62, v:84, d:11, r:20, xp:2.5 },
  spinne:{ hp:40, v:100, d:8, r:18, xp:2 },
  springer:{ hp:44, v:0, d:12, r:18, xp:2 },
  heiler:{ hp:52, v:82, d:7, r:18, xp:5 },
  rufer:{ hp:80, v:70, d:8, r:20, xp:6 }
};
// Beim ersten Treffen erklärt ein Hinweis, was der Gegner kann
const GEGNERTIPP = {
  schuetze:'Kultisten schießen aus der Ferne.', zuender:'Zünder explodieren neben dir. Lauf oder dashe weg!', brocken:'Golems sind langsam, halten aber viel aus.',
  schild:'Schildwächter blocken von vorn fast alles. Lauf um sie herum!', spinne:'Netzspinnen werfen Netze, die dich bremsen.', springer:'Springer landen im roten Kreis. Weich aus!',
  heiler:'Schamanen heilen alle Monster in ihrem grünen Kreis. Erledige sie zuerst!', rufer:'Totenrufer holen immer neue Skelette. Erledige sie zuerst!'
};
const DASH = { weg:.17, tempo:950, pause:2.2 };          // Dauer in s, Tempo, Abklingzeit in s
const STUFENNAME = ['', 'leicht (AFB I)', 'mittel (AFB II)', 'schwer'];

function pz(v){ return Math.round(v*100) + ' %'; }
