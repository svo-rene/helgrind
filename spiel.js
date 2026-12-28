'use strict';
// Spiellogik: L = gespeicherter Lauf, R = aktueller Raum, P = Spielfigur, S = berechnete Werte
let L = null, R = null, S = null, modus = 'start', pause = false, zeit = 0, FRAGEN = { themen:[], fragen:[] };
const P = { x:0, y:0, r:16, hp:100, dx:0, dy:0, dir:1, laeuft:false, laufzeit:0, unverwundbar:0, blitz:0 };
const T = {};                                    // Zeitgeber der Skills
const zf = (a=1, b=0) => b + Math.random()*(a-b), zi = n => Math.floor(Math.random()*n), aus = a => a[zi(a.length)];
const abst = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
const mische = a => { a = [...a]; for(let i=a.length-1;i>0;i--){ const j = zi(i+1); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const ruhigeBilder = matchMedia('(prefers-reduced-motion: reduce)').matches;
const speicher = { hol(k, s){ try{ return JSON.parse(localStorage.getItem(k)) ?? s; }catch{ return s; } }, setz(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} } };

/* ---------- Ton ---------- */
let audio = null, stumm = speicher.hol('tw-stumm', false);
function ton(f, d=.1, art='sine', laut=.08, ziel=f){
  if(stumm || !audio || modus !== 'spiel') return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ziel), t+d);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0001, t+d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t+d);
}
const klang = { dash:()=>ton(260, .12, 'triangle', .08), xp:()=>ton(700+zf(200), .05, 'sine', .025), stufe:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>ton(f,.2,'triangle',.1), i*90)), gut:()=>[660,880].forEach((f,i)=>setTimeout(()=>ton(f,.16,'triangle',.12), i*90)),
  falsch:()=>ton(200,.3,'triangle',.13,120), weh:()=>ton(150,.14,'square',.05,70), schlag:()=>ton(90,.3,'sawtooth',.07,35), gold:()=>ton(1100,.12,'triangle',.06,1500), tuer:()=>ton(180,.25,'triangle',.1,260) };

/* ---------- Werte aus Talenten und Items ---------- */
const tal = id => L.talente[id] || 0;
const hat = id => Object.values(L.items).some(i => i && i.leg === id);
// Rechnet alle Werte des Helden aus, ohne etwas zu verändern. So lassen sich auch Vergleiche anstellen.
function werteJetzt(){
  berechneSkills();
  const s = { schaden:0, leben:100 + (L.level-1)*5, flaeche:0, tempo:0, takt:0, krit:.05, regen:1, panzer:0 };
  for(const a of TALENTE) for(const [id, , , , w] of a.knoten) for(const k in w) s[k] += tal(id)*w[k];
  for(const i of Object.values(L.items)) if(i) for(const [k, v] of i.werte) s[k] += v;
  let mal = 1; for(const p of L.plaetze) if(p?.an){ mal += SM[p.skill].leben; s.tempo += SM[p.skill].lauf; }
  if(hat('sturmstiefel') && aktiv('wirbel')) s.tempo += .5;
  if(hat('overclock')) s.tempo += .1*Math.min(5, L.serie);
  if(hat('schnecke')) s.tempo -= .1;
  s.leben = Math.round(s.leben*mal); s.panzer = Math.min(.7, s.panzer); s.krit = Math.min(.8, s.krit); s.tempo = Math.min(1.5, s.tempo);
  return s;
}
function berechne(){
  const vorher = S ? S.leben : 0; S = werteJetzt();
  if(vorher && S.leben > vorher) P.hp += S.leben - vorher;
  P.hp = Math.min(P.hp, S.leben);
}
// Wie ändern sich die Werte, wenn man etwas tut? tue() darf L verändern, danach wird alles zurückgesetzt.
function vorherNachher(tue){
  const a = werteJetzt(), merk = JSON.stringify({ i:L.items, t:L.talente, p:L.plaetze, w:L.wahl }); tue(); const b = werteJetzt();
  const m = JSON.parse(merk); L.items = m.i; L.talente = m.t; L.plaetze = m.p; L.wahl = m.w; berechneSkills();
  return Object.keys(EIGEN).filter(k => EIGEN[k].f(a[k]) !== EIGEN[k].f(b[k])).map(k => ({ k, a:a[k], b:b[k], gut:b[k] > a[k] })).sort((x, y) => y.gut-x.gut);
}
const plaetzeFuer = i => i.slot === 'ring' ? ['ring1','ring2'] : [i.slot];
function kraft(){                                // alles, was den Schaden gerade verändert
  let m = 1 + S.schaden;
  if(P.laufzeit > .8) m += tal('schwung')*.07;
  if(tal('wind')) m += Math.max(0, S.tempo);
  if(hat('stapel')) m += Math.min(1, R.siege*.02);
  if(hat('rechner')) m += Math.min(1, L.gold/1000);
  if(hat('perpetuum')) m += Math.min(.8, P.laufzeit*.1);
  return m;
}
const xpBedarf = l => 45 + 30*(l-1);

/* ---------- Ebene als Karte aus Räumen ---------- */
const RI = { n:[0,-1,'s'], o:[1,0,'w'], s:[0,1,'n'], w:[-1,0,'o'] };
function baueEbene(n){
  const k = [], bei = (x, y) => k.find(r => r.x === x && r.y === y);
  const neu = (x, y, typ) => { const r = { id:k.length, x, y, typ, links:{}, tiefe:0, besucht:false, frei:false, buch:true, truhe:false }; k.push(r); return r; };
  const verbinde = (a, d, b) => { a.links[d] = b.id; b.links[RI[d][2]] = a.id; };
  const freie = r => Object.keys(RI).filter(d => !bei(r.x+RI[d][0], r.y+RI[d][1]));
  neu(0, 0, 'frage');
  while(k.length < 12){
    const r = aus(k), d = aus(freie(r)); if(!d || Object.keys(r.links).length > 2) continue;
    const x = r.x+RI[d][0], y = r.y+RI[d][1]; if(Math.abs(x) > 3 || Math.abs(y) > 2) continue;
    verbinde(r, d, neu(x, y, 'kampf'));
  }
  for(const r of k) for(const d of ['o','s']){ const b = bei(r.x+RI[d][0], r.y+RI[d][1]); if(b && r.links[d] === undefined && Math.random() < .3) verbinde(r, d, b); }
  const weit = {0:0}, reihe = [0];
  for(const i of reihe) for(const j of Object.values(k[i].links)) if(!(j in weit)){ weit[j] = weit[i]+1; reihe.push(j); }
  // Boss an den entferntesten Raum, dahinter die Schatzkammer
  for(const i of [...reihe].reverse()){
    const d = freie(k[i]).find(d => { const x = k[i].x+RI[d][0], y = k[i].y+RI[d][1]; return !bei(x+RI[d][0], y+RI[d][1]); });
    if(!d || i === 0) continue;
    const b = neu(k[i].x+RI[d][0], k[i].y+RI[d][1], 'boss'); verbinde(k[i], d, b); weit[b.id] = 6;
    const s = neu(b.x+RI[d][0], b.y+RI[d][1], 'schatz'); verbinde(b, d, s); weit[s.id] = 6; break;
  }
  const ferne = mische(k.filter(r => r.typ === 'kampf' && weit[r.id] >= 2));
  ferne.sort((a, b) => Object.keys(a.links).length - Object.keys(b.links).length);
  if(ferne[0]) ferne[0].typ = 'truhe';
  mische(ferne.slice(1)).slice(0, 2).forEach(r => r.typ = 'frage');
  for(const r of k){ r.tiefe = (n-1)*TIEFE_JE_EBENE + Math.max(0, Math.min(5, weit[r.id]-1)); if(r.typ === 'kampf') r.truhe = Math.random() < .4; }
  if(!k.some(r => r.typ === 'boss')) return baueEbene(n);
  return k;
}
function neuerLauf(themen, skill){
  L = { v:3, ebene:1, karte:baueEbene(1), ort:0, bib:0, hp:100, gold:0, xp:0, level:1, punkte:0, talente:{}, plaetze:[{ skill, stufe:1, an:true }], wahl:{}, items:{}, serie:0, best:0, themen, tode:0, siege:0, richtig:0, falsch:0, zeit:0, gewonnen:false };
  S = null; P.hp = 100; berechne(); modus = 'spiel'; betrete(0); sichere();
}
const stand = () => { L.hp = P.hp; return L; };
function sichere(){ if(modus === 'spiel' && L) speicher.setz('tw-lauf', stand()); }

/* ---------- Raum betreten ---------- */
const GROESSE = { kampf:[1700,1250], boss:[1380,1080], frage:[900,660], schatz:[900,660], truhe:[760,560] };
function betrete(id, her){
  const d = L.karte[id]; let [w, h] = GROESSE[d.typ];
  if(d.typ === 'kampf'){ w = 1450 + (id*137%5)*110; h = 1050 + (id*89%4)*110; }
  L.ort = id; d.besucht = true; if(d.typ === 'frage') L.bib = id;
  R = { d, w, h, her, frei:d.typ !== 'boss' && d.typ !== 'kampf' || d.frei, aktiv:false, rest:0, elite:0, siege:0, gegner:[], marken:[], schuesse:[], zonen:[], felder:[], geschosse:[], fallend:[], minen:[], woelfe:[], netze:[], sterne:[], strahlen:[], schatten:[], pfad:[], schritte:0, riss:0, kugeln:[], teilchen:[], texte:[], blitze:[], knalle:[], plan:[], pfeiler:[], dinge:[], blende:1, boss:null, dot:0, spawn:0, chance:tal('chance') > 0 };
  if(d.typ === 'kampf') for(const [x, y] of [[[.25,.3],[.75,.3],[.25,.7],[.75,.7]],[[.3,.5],[.7,.5]],[[.2,.25],[.5,.32],[.8,.25],[.35,.72],[.65,.72]],[[.5,.25],[.5,.75],[.22,.5],[.78,.5]]][id%4]) R.pfeiler.push({ x:x*w, y:y*h, r:38 });
  const start = { n:[w/2,64], s:[w/2,h-64], w:[64,h/2], o:[w-64,h/2] }[her] || [w/2, h*.78]; [P.x, P.y] = start;
  P.laufzeit = 0;
  if(d.typ === 'frage' || d.typ === 'schatz'){ R.dinge.push({ art:'pult', x:w/2, y:h*.42, r:40, nah:false }); P.hp = S.leben; }
  if(d.typ === 'schatz') R.dinge.push({ art:'treppe', x:w*.8, y:h*.45, r:44 });
  if(d.typ === 'truhe' && !d.frei) R.dinge.push({ art:'truhe', x:w/2, y:h/2, r:34, wert:3 });
  if(d.typ === 'kampf' && d.frei) R.dinge.push({ art:'gong', x:w/2, y:h/2, r:36 });
  if(d.typ === 'kampf' && !d.frei) starteKampf();
  if(d.typ === 'boss' && !d.frei) starteBoss();
  if(d.typ === 'frage' && modus === 'spiel') sag(d.buch ? 'Lauf zum Buch: Fragen bringen Items und Gold' : 'Das Buch ist leer. Gewinne einen Kampf, dann füllt es sich wieder.', 4);
  if(d.typ === 'kampf' && d.frei) sag('Raum ist geräumt. Der Gong in der Mitte ruft neue Monster.', 3.5);
  klang.tuer(); if(modus === 'spiel'){ hud(true); sichere(); }
}
function starteKampf(){
  const t = R.d.tiefe; R.aktiv = true; R.frei = R.d.frei; R.dinge = R.dinge.filter(d => d.art !== 'gong');
  R.rest = R.gesamt = Math.round(SCHWER.anzahl + Math.min(12, t)*SCHWER.anzahlJeTiefe); R.max = Math.min(130, SCHWER.gleichzeitig + t*SCHWER.gleichzeitigJeTiefe); R.elite = t < 1 ? 0 : 1 + Math.floor(t/3); R.eliteBei = R.elite;
  for(let i=0;i<3;i++) rudel();
  sag(R.elite ? `${R.gesamt} Monster, ${R.elite} Elite` : `${R.gesamt} Monster`, 2.5);
}
function punktFern(min=330, max=640){
  for(let i=0;i<30;i++){ const a = zf(6.283), r = zf(max, min), x = P.x+Math.cos(a)*r, y = P.y+Math.sin(a)*r; if(x>60&&y>60&&x<R.w-60&&y<R.h-60&&!R.pfeiler.some(p=>Math.hypot(p.x-x,p.y-y)<80)) return { x, y }; }
  return { x:P.x < R.w/2 ? R.w-100 : 100, y:P.y < R.h/2 ? R.h-100 : 100 };
}
function rudel(){
  const t = R.d.tiefe, art = ['schleim','schleim','maus', ...(t>0?['skelett','skelett']:[]), ...(t>1?['schuetze']:[]), ...(t>2?['zuender']:[]), ...(t>3?['brocken']:[]), ...(t>1?['schild']:[]), ...(t>2?['spinne']:[]), ...(t>3?['springer']:[]), ...(t>3 && !R.gegner.some(e => e.typ === 'heiler')?['heiler']:[]), ...(t>4 && !R.gegner.some(e => e.typ === 'rufer')?['rufer']:[])];
  const bonus = t > 0 && Math.random() < Math.min(.4, .12+.03*t) ? aus(RUDELBONUS) : null, typ = aus(art), m = punktFern(), n = Math.min(R.rest, { schuetze:4, brocken:3, zuender:6, schild:4, spinne:4, springer:5, heiler:1, rufer:1 }[typ] || 8+zi(7));
  for(let i=0;i<n;i++) R.marken.push({ x:klemm(m.x+zf(90,-90), 30, R.w-30), y:klemm(m.y+zf(90,-90), 30, R.h-30), typ, bonus, t:.7+i*.03 });
  R.rest -= n;
}
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const wuerfleBoni = t => mische(Object.keys(ELITEN)).slice(0, Math.min(3, 1 + Math.floor(t/3)));
const kann = (e, k) => e.bonus === k || !!e.elite && e.elite.includes(k);
function macheGegner(typ, x, y, elite, bonus){
  const g = GEGNER[typ], t = R.d.tiefe, e = { typ, x, y, r:g.r, v:g.v*zf(1.12,.9), hp:g.hp*SCHWER.leben*Math.pow(SCHWER.lebenJeTiefe, t), d:g.d*SCHWER.schaden*Math.pow(SCHWER.schadenJeTiefe, t), xp:g.xp*SCHWER.xp*(1+.16*t), cd:zf(2,.5), slow:0, brenn:0, schock:0, zahl:0, zt:0, weiss:0, ph:zf(6), dir:1, da:0, takt:{} };
  if(elite){ e.elite = elite; e.r *= 1.65; e.hp *= 11; e.d *= 1.35; e.xp *= 9+2*elite.length; e.v *= .95; }
  if(bonus){ e.bonus = bonus; e.r *= 1.12; e.xp *= 1.6; }
  if(kann(e, 'flink')) e.v *= elite ? 1.45 : 1.3; if(kann(e, 'stark')) e.d *= elite ? 1.6 : 1.4;
  if(modus === 'spiel' && GEGNERTIPP[typ] && !(L.gesehen ||= {})[typ]){ L.gesehen[typ] = 1; sag(GEGNERTIPP[typ], 5); }
  e.max = e.hp; e.blick = Math.atan2(P.y-y, P.x-x); R.gegner.push(e); return e;
}
function starteBoss(){
  const n = (L.ebene-1)%3, t = R.d.tiefe; R.aktiv = true;
  R.boss = { typ:'boss'+(n+1), bossNr:n, x:R.w/2, y:R.h*.36, r:52, v:74, d:15*SCHWER.schaden*Math.pow(SCHWER.schadenJeTiefe, t), xp:0, cd:2.4, slow:0, brenn:0, schock:0, zahl:0, zt:0, weiss:0, ph:0, dir:1, letzte:-1, steht:0 };
  R.boss.hp = R.boss.max = SCHWER.boss*Math.pow(SCHWER.lebenJeTiefe, t); R.gegner.push(R.boss); sag(EBENEN[n].boss, 2.5);
}
function raumFrei(){
  const d = R.d, erstes = !d.frei; R.frei = true; R.aktiv = false; d.frei = true;
  L.best = Math.max(L.best, d.tiefe); for(const k of L.karte) k.buch ||= k.typ === 'frage' || k.typ === 'schatz' && !k.leer;
  R.schuesse = []; R.zonen = []; for(const k of R.kugeln) k.zu = true;
  P.hp = Math.min(S.leben, P.hp + S.leben*.25);
  if(d.typ === 'kampf'){ if(erstes && d.truhe) R.dinge.push({ art:'truhe', x:R.w/2, y:R.h/2, r:34, wert:1.5 }); sag(erstes && d.truhe ? 'Geschafft! Eine Schatztruhe ist erschienen.' : 'Geschafft! Türen offen, Bücher wieder gefüllt.', 3.5); }
  klang.stufe(); hud(true); sichere();
}
function tod(){
  if(modus === 'start'){ P.hp = S.leben; return; }
  L.tode++; L.karte[L.bib].buch = true; P.hp = S.leben; betrete(L.bib); klang.falsch();
  sag('Zu stark! Du erwachst in der Bibliothek. Das Buch ist frisch gefüllt: Hol dir bessere Ausrüstung.', 6); schuettel = 0;
}
function naechsteEbene(){ L.ebene++; L.karte = baueEbene(L.ebene); betrete(0); sag(`Ebene ${L.ebene}: ${EBENEN[(L.ebene-1)%3].name}`, 4); }

/* ---------- Schaden ---------- */
let schuettel = 0;
function verletze(d, flaeche){
  if(!flaeche && P.unverwundbar > 0) return;
  P.unverwundbar = .38; d *= 1 - S.panzer; P.hp -= d; P.blitz = .2; schuettel = Math.min(9, 3+d*.15); klang.weh();
  R.texte.push({ x:P.x, y:P.y-50, s:'−'+Math.round(d), f:'#ff8d7a', t:.8, g:22 });
  if(hat('ableiter') && aktiv('blitz') && !T.rueck){ T.rueck = .4; blitzschlag(wert('blitz')); }
  pruefeTod();
}
function pruefeTod(){ if(P.hp > 0) return; if(R.chance){ R.chance = false; P.hp = S.leben*.4; P.unverwundbar = 1.5; sag('Zweite Chance!', 2); } else P.stirbt = true; }
function treffe(e, d){
  if(e.tot) return; if(kann(e, 'zaeh')) d *= .65; if(e.typ === 'schild' && winkelAb(e.blick, Math.atan2(P.y-e.y, P.x-e.x)) < 1){ d *= .25; e.block = .12; } if(Math.random() < S.krit) d *= 2; if(e.schock > 0) d *= 1.25;
  e.hp -= d; e.zahl += d; e.weiss = .07;
  if(e.hp <= 0) besiegt(e);
}
function besiegt(e){
  e.tot = true; R.siege++; if(modus === 'spiel') L.siege++;
  const f = { schleim:'#79b64a', maus:'#8c5a86', skelett:'#ecedde', schuetze:'#3f6f84', brocken:'#8d998e', zuender:'#a83b2b', schild:'#8aa0b8', spinne:'#5a4a6e', springer:'#d8a13a', heiler:'#4fae7a', rufer:'#6d3f8a' }[e.typ] || '#f4c752';
  funken(e.x, e.y-e.r*.6, f, e.elite || e.bossNr !== undefined ? 26 : 6);
  if(e === R.boss){ R.boss = null; R.plan = []; R.zonen = []; schuettel = 14; klang.schlag(); for(const g of R.gegner) g.hp = Math.min(g.hp, 1); for(let i=0;i<24;i++) R.kugeln.push({ x:e.x+zf(90,-90), y:e.y+zf(90,-90), art:'xp', w:(9+1.6*R.d.tiefe) }); return; }
  if(R.kugeln.length < 160) R.kugeln.push({ x:e.x, y:e.y, art:'xp', w:e.xp }); else aus(R.kugeln).w += e.xp;
  if(Math.random() < .022 || e.elite) R.kugeln.push({ x:e.x+14, y:e.y, art:'hp', w:.15 });
  if(e.elite) for(let i=0;i<2+e.elite.length;i++) R.kugeln.push({ x:e.x+zf(40,-40), y:e.y+zf(40,-40), art:'gold', w:Math.round(6*(1+.25*R.d.tiefe)) });
  if(kann(e, 'teiler')) for(let i=0;i<7;i++) R.marken.push({ x:klemm(e.x+zf(80,-80),30,R.w-30), y:klemm(e.y+zf(80,-80),30,R.h-30), typ:'schleim', t:.4 });
  if(tal('kette') && Math.random() < .25) R.knalle.push([e.x, e.y, 95, 45]);
  if(e.knall && Math.random() < .5) R.knalle.push([e.x, e.y, 85, e.knall]);
  if(hat('nullpunkt') && aktiv('frost') && e.kalt > 0) R.knalle.push([e.x, e.y, 90, 60]);
  if(hat('phoenix') && aktiv('feuer') && abst(e, P) < wert('feuer').r) P.hp = Math.min(S.leben, P.hp + S.leben*.02);
}
function funken(x, y, f, n){ if(ruhigeBilder) n = Math.min(n, 3); for(let i=0;i<n && R.teilchen.length<240;i++){ const a = zf(6.283), v = zf(190,40); R.teilchen.push({ x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-60, f, t:zf(.6,.3), r:zf(5,2) }); } }
function naechster(x, y, max, ohne){ let b = null, m = max; for(const e of R.gegner){ if(e.tot || ohne?.has(e)) continue; const d = Math.hypot(e.x-x, e.y-y)-e.r; if(d < m){ m = d; b = e; } } return b; }

/* ---------- Bodenzeichen: warnen erst, treffen dann ---------- */
function zone(z){ z.t = 0; z.warn ??= 1; z.nach ??= 0; z.d ??= 1; R.zonen.push(z); return z; }
const winkelAb = (a, b) => Math.abs(Math.atan2(Math.sin(a-b), Math.cos(a-b)));
function inZone(z, x, y){
  const dx = x-z.x, dy = y-z.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  switch(z.art){
    case 'kreis': return d < z.r;
    case 'ring': return d > z.r;                                                     // sicher ist nur die Mitte
    case 'kegel': return d < z.l && winkelAb(a, z.a) < z.o/2;
    case 'strahl': { const u = dx*Math.cos(z.a)+dy*Math.sin(z.a), v = Math.abs(-dx*Math.sin(z.a)+dy*Math.cos(z.a)); return u > 0 && u < z.l && v < z.b/2; }
    case 'feld': return x > z.x && x < z.x+z.w && y > z.y && y < z.y+z.h;
    case 'sicher': return !z.inseln.some(i => Math.hypot(x-i.x, y-i.y) < i.r);         // sicher sind nur die Inseln
    case 'welle': return Math.abs(d-z.r) < 20 && winkelAb(a, z.a) > z.o/2;
  }
}
function zonenSchritt(dt){
  const grund = (R.boss ? 1 : .65)*SCHWER.boden*Math.pow(SCHWER.bodenJeTiefe, R.d.tiefe);
  for(const z of R.zonen){
    z.t += dt; if(z.t < z.warn) continue;
    if(z.art === 'welle') z.r += z.v*dt; if(z.dreh) z.a += z.dreh*dt;
    if(!z.traf){ z.traf = true; z.tick = 0; if(!z.leise) klang.schlag(); if(!z.dreh && z.art !== 'welle') schuettel = Math.max(schuettel, 4); }
    z.tick -= dt; const aktiv = z.t < z.warn + Math.max(z.nach, .05);
    if(aktiv && z.tick <= 0 && inZone(z, P.x, P.y)){ verletze(grund*z.d*(z.nach && z.t > z.warn+.1 && z.art !== 'welle' ? .5 : 1), true); z.tick = z.art === 'welle' ? 9 : .5; }
  }
  R.zonen = R.zonen.filter(z => z.t < z.warn + z.nach + .22);
}
const spaeter = (t, f) => R.plan.push({ t, f });

/* ---------- Bosse ---------- */
const zuP = b => Math.atan2(P.y-b.y, P.x-b.x);
const ANGRIFFE = [
  [ // Knochenkönig
    { n:'Grabfelder', dauer:3, f(b, w){ for(let i=0;i<(w?8:5);i++) spaeter(i*(w?.32:.45), () => zone({ art:'kreis', x:P.x, y:P.y, r:92, warn:.95 })); } },
    { n:'Königshieb', dauer:2.4, f(b, w){ const a = zuP(b); b.steht = w ? 2.4 : 1.4; zone({ art:'kegel', x:b.x, y:b.y, a, o:2.5, l:470, warn:1.15, d:1.3 }); if(w) spaeter(1, () => zone({ art:'kegel', x:b.x, y:b.y, a:a+Math.PI, o:3.7, l:470, warn:1, d:1.3 })); } },
    { n:'Knochenkreuz', dauer:3.2, f(b, w){ const a = zuP(b); b.steht = 2.6; for(let k=0;k<(w?3:2);k++) spaeter(k*.95, () => { for(let i=0;i<4;i++) zone({ art:'strahl', x:b.x, y:b.y, a:a+k*.785+i*1.571, l:900, b:84, warn:1.1, leise:i }); }); } },
    { n:'Erhebt euch!', dauer:3, f(b, w){ for(let i=0;i<(w?16:10);i++){ const a = i/(w?16:10)*6.283; R.marken.push({ x:klemm(P.x+Math.cos(a)*300,40,R.w-40), y:klemm(P.y+Math.sin(a)*300,40,R.h-40), typ:'skelett', t:1 }); } } }
  ],
  [ // Gletscherherz
    { n:'Schachbrett', dauer:4, f(b, w){ const fw = R.w/4, fh = R.h/3; for(let k=0;k<(w?3:2);k++) spaeter(k*1.45, () => { for(let i=0;i<4;i++) for(let j=0;j<3;j++) if((i+j+k)%2) zone({ art:'feld', x:i*fw, y:j*fh, w:fw, h:fh, warn:1.45, leise:i+j>1 }); }); } },
    { n:'Außen, dann innen', dauer:4.2, f(b, w){ b.steht = 3.6; zone({ art:'ring', x:b.x, y:b.y, r:215, warn:2, d:1.2 }); spaeter(1.7, () => zone({ art:'kreis', x:b.x, y:b.y, r:250, warn:1.35, d:1.2 })); } },
    { n:'Eisräder', dauer:6, f(b, w){ b.steht = 6; const a = zuP(b)+.6, n = w?4:3, s = Math.random()<.5?-1:1; for(let i=0;i<n;i++) zone({ art:'strahl', x:b.x, y:b.y, a:a+i/n*6.283, l:900, b:58, warn:1.2, nach:4.6, dreh:s*(w?.55:.45), leise:i }); } },
    { n:'Eiswand', dauer:3.6, f(b, w){ const s = Math.random()<.5, n = 6, fw = R.w/n; for(let i=0;i<n;i++) spaeter(i*(w?.3:.4), () => zone({ art:'feld', x:(s?i:n-1-i)*fw, y:0, w:fw, h:R.h, warn:1.2, leise:i%2 })); } }
  ],
  [ // Aschefürst
    { n:'Feuersturm: Rette dich in die Kreise!', dauer:3.6, f(b, w){ const p = []; const a = zf(6.283); p.push({ x:klemm(P.x+Math.cos(a)*280,130,R.w-130), y:klemm(P.y+Math.sin(a)*280,130,R.h-130), r:w?95:120 }); for(let i=0, v=0;i<2 && v<60;v++){ const q = { x:zf(R.w-130,130), y:zf(R.h-130,130), r:w?95:120 }; if(p.every(o => abst(o, q) > 330)){ p.push(q); i++; } } zone({ art:'sicher', x:0, y:0, inseln:p, warn:2.4, d:1.7 }); } },
    { n:'Druckwellen: Lauf durch die Lücke!', dauer:5, f(b, w){ b.steht = 3; let a = zuP(b); for(let i=0;i<(w?4:3);i++) spaeter(i*1.05, () => { a += zf(1.1,-1.1); zone({ art:'welle', x:b.x, y:b.y, a, o:1.15, r:50, v:285, warn:.8, nach:3.6, d:1.1 }); }); } },
    { n:'Meteore', dauer:3.6, f(b, w){ for(let i=0;i<(w?16:11);i++) spaeter(i*.16, () => { const nah = i%3 === 0; zone({ art:'kreis', x:nah?P.x:zf(R.w-60,60), y:nah?P.y:zf(R.h-60,60), r:82, warn:1.15, nach:2.6, leise:i%3 }); }); } },
    { n:'Flammenfächer', dauer:3.4, f(b, w){ b.steht = 3; const a = zuP(b); for(let k=0;k<(w?4:2);k++) spaeter(k*.8, () => { for(let i=0;i<3;i++) zone({ art:'kegel', x:b.x, y:b.y, a:a+i*2.094+k*1.047, o:1.047, l:620, warn:1.05, leise:i }); }); } }
  ]
];
function bossSchritt(b, dt){
  const wut = b.hp < b.max/2; if(wut && !b.wut){ b.wut = true; sag('Zweite Phase!', 2); schuettel = 10; }
  b.cd -= dt; b.steht -= dt;
  if(b.cd <= 0){ let i; do i = zi(4); while(i === b.letzte); b.letzte = i; const g = ANGRIFFE[b.bossNr][i]; sag(g.n, 1.8); g.f(b, wut); b.cd = g.dauer + (wut ? .3 : 1.1); }
}

/* ---------- Eingabe ---------- */
const tasten = new Set(), zeiger = { an:false, x:0, y:0, x0:0, y0:0, maus:false };
const TASTE = { KeyW:'n', ArrowUp:'n', KeyS:'s', ArrowDown:'s', KeyA:'w', ArrowLeft:'w', KeyD:'o', ArrowRight:'o' };
addEventListener('keydown', e => {
  if(e.target.matches?.('input')) return;
  if(TASTE[e.code] && modus === 'spiel' && !pause){ tasten.add(TASTE[e.code]); e.preventDefault(); }
  if((e.code === 'Space' || e.code.startsWith('Shift')) && modus === 'spiel' && !pause){ e.preventDefault(); if(!e.repeat) dash(); return; }
  taste(e);
});
addEventListener('keyup', e => tasten.delete(TASTE[e.code]));
addEventListener('blur', () => { tasten.clear(); zeiger.an = false; });
const feld = document.getElementById('feld'), c = feld.getContext('2d');
feld.addEventListener('pointerdown', e => { Object.assign(zeiger, { an:true, maus:e.pointerType === 'mouse', x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY }); try{ feld.setPointerCapture(e.pointerId); }catch{} });
feld.addEventListener('pointermove', e => { zeiger.x = e.clientX; zeiger.y = e.clientY; });
for(const n of ['pointerup','pointercancel']) feld.addEventListener(n, () => zeiger.an = false);
function richtung(){
  if(modus === 'start' || window.BOT) return bot();
  let x = tasten.has('o') - tasten.has('w'), y = tasten.has('s') - tasten.has('n');
  if(!x && !y && zeiger.an){
    if(zeiger.maus){ x = (zeiger.x-innerWidth*KAM.mx)/KAM.s + KAM.x - P.x; y = (zeiger.y-innerHeight/2)/KAM.s + KAM.y - P.y; if(Math.hypot(x, y) < 14) x = y = 0; }
    else { x = zeiger.x-zeiger.x0; y = zeiger.y-zeiger.y0; const d = Math.hypot(x, y); if(d > 60){ zeiger.x0 += x*(1-60/d); zeiger.y0 += y*(1-60/d); } if(d < 9) x = y = 0; }
  }
  const d = Math.hypot(x, y); return d ? [x/d, y/d] : [0, 0];
}
// Selbstläufer für den Startbildschirm: hält Abstand, umkreist die Horde, weicht Bodenzeichen aus
function bot(){
  if(modus === 'spiel' && R.zonen.some(z => z.t > z.warn-.25 && z.t < z.warn && inZone(z, P.x, P.y))) dash();
  let b = [0,0], best = -1e9;
  for(let i=0;i<16;i++){
    const a = i/16*6.283, vx = Math.cos(a), vy = Math.sin(a), x = P.x+vx*75, y = P.y+vy*75; let w = (vx*P.dx+vy*P.dy)*14;
    if(x<50||y<50||x>R.w-50||y>R.h-50) w -= 260;
    w -= Math.hypot(x-R.w/2, y-R.h/2)*.09;
    for(const e of R.gegner){ const d = Math.hypot(e.x-x, e.y-y)-e.r; if(d < 62) w -= (62-d)*1.5; else if(d < 260) w += .5; }
    for(const s of R.schuesse){ const d = Math.hypot(s.x+s.vx*.3-x, s.y+s.vy*.3-y); if(d < 55) w -= 50; }
    for(const z of R.zonen) if(inZone(z, x, y)) w -= z.t > z.warn-.9 ? 320 : 90;
    for(const k of R.kugeln){ const d = Math.hypot(k.x-x, k.y-y); if(d < 260) w += (k.art === 'xp' ? 4 : 14)*(1-d/260); }
    if(R.boss){ const d = Math.hypot(R.boss.x-x, R.boss.y-y); w -= Math.abs(d-120)*.25; }
    for(const p of R.pfeiler) if(Math.hypot(p.x-x, p.y-y) < p.r+20) w -= 200;
    if(w > best){ best = w; b = [vx, vy]; }
  }
  return b;
}

/* ---------- Ein Zeitschritt ---------- */
function schritt(dt){
  zeit += dt; if(modus === 'spiel') L.zeit += dt; R.blende = Math.max(0, R.blende-dt*3.2);
  const [mx, my] = richtung(), v = 215*(1+S.tempo)*(P.lahm > 0 ? .65 : 1);
  P.laeuft = !!(mx || my); P.laufzeit = P.laeuft ? P.laufzeit+dt : 0; P.dx = mx; P.dy = my; if(Math.abs(mx) > .2) P.dir = mx;
  if(P.dash > 0){ P.dash -= dt; P.x += P.dashX*DASH.tempo*dt; P.y += P.dashY*DASH.tempo*dt; (P.spur ||= []).push([P.x, P.y, .25, P.dir]); }
  else { P.x += mx*v*dt; P.y += my*v*dt; }
  if(P.dashPause > 0) P.dashPause -= dt; if(P.spur) P.spur = P.spur.filter(s => (s[2] -= dt) > 0); P.unverwundbar -= dt; P.blitz -= dt; P.lahm = (P.lahm||0)-dt; schuettel = Math.max(0, schuettel-dt*22);
  for(const p of R.pfeiler) schiebe(P, p, P.r);
  const wechsel = tuer(mx, my); if(wechsel) return betrete(...wechsel);
  P.x = klemm(P.x, P.r, R.w-P.r); P.y = klemm(P.y, P.r+6, R.h-P.r);
  // Leben
  P.hp = Math.min(S.leben, P.hp + S.regen*dt);
  const kampf = R.gegner.length > 0;
  if(aktiv('feuer') && !SM.feuer.innen && kampf){ P.hp = Math.max(1, P.hp - S.leben*.014*(hat('sonne') ? 2 : 1)*dt); }
  if(hat('sturmstiefel') && !P.laeuft && kampf) P.hp = Math.max(1, P.hp - S.leben*.04*dt);
  // Nachschub
  if(R.aktiv && !R.boss){
    R.spawn -= dt; const lebend = R.gegner.length + R.marken.length;
    if(R.rest > 0 && lebend < R.max && R.spawn <= 0){ rudel(); R.spawn = lebend < 30 ? .2 : .6; }
    const fort = 1 - R.rest/R.gesamt; if(R.elite > 0 && fort > 1 - R.elite/(R.eliteBei+1)+ -.0001){ R.elite--; const p = punktFern(); R.marken.push({ ...p, typ:aus(R.d.tiefe > 3 ? ['skelett','brocken','schuetze'] : ['schleim','skelett']), elite:wuerfleBoni(R.d.tiefe), t:1.2 }); }
  }
  for(const m of R.marken){ m.t -= dt; if(m.t <= 0) macheGegner(m.typ, m.x, m.y, m.elite, m.bonus); } R.marken = R.marken.filter(m => m.t > 0);
  for(const p of R.plan){ p.t -= dt; if(p.t <= 0 && (R.boss || p.immer)) p.f(); } R.plan = R.plan.filter(p => p.t > 0);
  skillSchritt(dt); gegnerSchritt(dt); zonenSchritt(dt); kleinkram(dt);
  if(P.stirbt){ P.stirbt = false; return tod(); }
  if(R.aktiv && !R.boss && !R.rest && !R.elite && !R.gegner.length && !R.marken.length){ if(modus === 'start') starteKampf(); else raumFrei(); }
}
// Kurzer Satz in Laufrichtung. Solange er dauert, trifft dich nichts.
function dash(){
  if(P.dashPause > 0 || P.dash > 0) return; let x = P.dx, y = P.dy; if(!x && !y){ x = P.dir < 0 ? -1 : 1; y = 0; }
  P.dashX = x; P.dashY = y; P.dash = DASH.weg; P.dashPause = DASH.pause; P.unverwundbar = Math.max(P.unverwundbar, DASH.weg+.12); P.lahm = 0; klang.dash?.();
}
function schiebe(a, p, r){ const d = Math.hypot(a.x-p.x, a.y-p.y), m = p.r+r; if(d < m && d > 0){ a.x = p.x+(a.x-p.x)/d*m; a.y = p.y+(a.y-p.y)/d*m; } }
const tuerOffen = d => R.frei || d === R.her;
function tuer(mx, my){
  if(modus !== 'spiel') return;
  for(const d in R.d.links){ if(!tuerOffen(d)) continue; const g = RI[d], quer = g[0] ? Math.abs(P.y-R.h/2) : Math.abs(P.x-R.w/2), rand = { n:P.y, s:R.h-P.y, w:P.x, o:R.w-P.x }[d];
    if(quer < 52 && rand < P.r+8 && mx*g[0]+my*g[1] > .4) return [R.d.links[d], g[2]]; }
}
function gegnerSchritt(dt){
  const G = R.gegner = R.gegner.filter(e => !e.tot);
  for(let i=0;i<G.length;i++){
    const e = G[i], dx = P.x-e.x, dy = P.y-e.y, d = Math.hypot(dx, dy)||1; let v = e.v, a = Math.atan2(dy, dx); e.ph += dt; e.da += dt; e.weiss -= dt; e.dir = dx < 0 ? -1 : 1;
    if(e.kalt > 0) v *= e === R.boss ? .8 : e.starr > 0 ? .1 : .5;
    if(e === R.boss){ bossSchritt(e, dt); if(R.boss !== e) continue; if(e.steht > 0 || d < 85) v = 0; }
    else if(e.typ === 'schuetze' && !e.elite){ if(d < 230) a += Math.PI; else if(d < 330) v = 0; e.cd -= dt; if(e.cd <= 0 && d < 520){ e.cd = zf(3.4,2.4); R.schuesse.push({ x:e.x, y:e.y-14, vx:dx/d*200, vy:dy/d*200, d:e.d, t:4 }); } }
    else if(e.typ === 'schild'){ const w = Math.atan2(Math.sin(a-e.blick), Math.cos(a-e.blick)); e.blick += klemm(w, -1.15*dt, 1.15*dt); e.block -= dt; }
    else if(e.typ === 'spinne'){ if((e.cd -= dt) <= 0 && d < 430){ e.cd = zf(5,3.5); R.netze.push({ x:P.x+P.dx*70, y:P.y+P.dy*70, x0:e.x, y0:e.y, r:66, t:-.5 }); } }
    else if(e.typ === 'springer'){ if(e.satz){ e.satz.t += dt/.85; const k = Math.min(1, e.satz.t); e.x = e.satz.x+(e.satz.zx-e.satz.x)*k; e.y = e.satz.y+(e.satz.zy-e.satz.y)*k; e.hoch = Math.sin(k*Math.PI)*90; if(k >= 1){ e.satz = null; e.hoch = 0; e.cd = zf(2.2,1.1); } }
      else if((e.cd -= dt) <= 0 && d < 620){ const l = Math.min(1, 330/d), zx = klemm(e.x+dx*l+zf(40,-40), 30, R.w-30), zy = klemm(e.y+dy*l+zf(40,-40), 30, R.h-30); e.satz = { t:0, x:e.x, y:e.y, zx, zy }; zone({ art:'kreis', x:zx, y:zy, r:e.elite ? 90 : 58, warn:.85, d:.8, leise:true }); } }
    else if(e.typ === 'heiler' || e.typ === 'rufer'){ if(d < 300) a += Math.PI; else if(d < 420) v = 0; e.cd -= dt;
      if(e.cd <= 0 && e.typ === 'heiler'){ e.cd = 2.6; e.puls = .7; for(const o of G) if(o !== e && o !== R.boss && abst(o, e) < 230) o.hp = Math.min(o.max, o.hp+o.max*(o.elite ? .05 : .3)); }
      if(e.cd <= 0 && e.typ === 'rufer'){ e.cd = 4.5; e.puls = .7; if(G.length < 130) for(let k=0;k<4;k++){ const w = k*1.571+zf(.6); R.marken.push({ x:klemm(e.x+Math.cos(w)*85, 30, R.w-30), y:klemm(e.y+Math.sin(w)*85, 30, R.h-30), typ:'skelett', t:.8 }); } } e.puls -= dt; }
    else if(e.typ === 'maus') a += Math.sin(e.ph*4)*.7;
    else if(e.typ === 'zuender' && !e.elite){ if(e.zuend === undefined && d < 85){ e.zuend = .75; zone({ art:'kreis', x:e.x, y:e.y, r:88, warn:.75, d:1.2 }); } if(e.zuend !== undefined){ v = 0; if((e.zuend -= dt) <= 0){ e.tot = true; R.siege++; funken(e.x, e.y, '#ffb640', 12); R.kugeln.push({ x:e.x, y:e.y, art:'xp', w:e.xp }); continue; } } }
    if(kann(e, 'wut') && e.hp < e.max/2) v *= 1.6;
    if(kann(e, 'eis') && d < EISRADIUS) P.lahm = .15;
    const reif = (k, s) => { e.takt[k] = (e.takt[k] ?? s*.6)-dt; if(e.takt[k] > 0) return false; e.takt[k] = s; return true; };
    if(kann(e, 'diener') && G.length < 130 && reif('diener', 5.5)) for(let k=0;k<5;k++) R.marken.push({ x:klemm(e.x+zf(90,-90), 30, R.w-30), y:klemm(e.y+zf(90,-90), 30, R.h-30), typ:e.typ === 'schleim' ? 'schleim' : 'skelett', t:.7 });
    if(kann(e, 'glut') && reif('glut', 2.5)){ zone({ art:'kreis', x:P.x, y:P.y, r:84, warn:1.05, nach:1.5 }); }
    if(kann(e, 'strahl') && reif('strahl', 3.6)){ const w = zf(1.5); for(let k=0;k<4;k++) zone({ art:'strahl', x:e.x, y:e.y, a:w+k*1.571, l:400, b:48, warn:1.1, leise:k }); }
    e.x += Math.cos(a)*v*dt; e.y += Math.sin(a)*v*dt;
    for(let j=i+1;j<G.length;j++){ const o = G[j], x = o.x-e.x, y = o.y-e.y, m = (e.r+o.r)*.86; if(Math.abs(x) < m && Math.abs(y) < m){ const q = Math.hypot(x, y)||.1; if(q < m){ const s = (m-q)/q*.25, ge = e === R.boss || e.elite ? .1 : 1, go = o === R.boss || o.elite ? .1 : 1; e.x -= x*s*ge; e.y -= y*s*ge; o.x += x*s*go; o.y += y*s*go; } } }
    for(const p of R.pfeiler) schiebe(e, p, e.r*.7);
    e.x = klemm(e.x, e.r*.6, R.w-e.r*.6); e.y = klemm(e.y, e.r*.6, R.h-e.r*.6);
    if(d < e.r+P.r-3 && !(e.hoch > 25)){ if(kann(e, 'vampir') && P.unverwundbar <= 0) { e.hp = Math.min(e.max, e.hp + e.max*.06); R.texte.push({ x:e.x, y:e.y-e.r*2, s:'saugt Leben', f:'#ff8da6', t:.8, g:17 }); } verletze(e.d); }
    if(e.zahl > 0 && (e.zt -= dt) <= 0){ if(R.texte.length < 50) R.texte.push({ x:e.x+zf(10,-10), y:e.y-e.r*1.9, s:Math.max(1, Math.round(e.zahl)), f:'#fbf7dc', t:.55, g:15+Math.min(9, e.zahl/60) }); e.zahl = 0; e.zt = .45; }
  }
  for(const s of R.schuesse){ s.x += s.vx*dt; s.y += s.vy*dt; s.t -= dt; if(Math.hypot(s.x-P.x, s.y-P.y+14) < 19){ s.t = 0; verletze(s.d); } if(s.x<0||s.y<0||s.x>R.w||s.y>R.h) s.t = 0; } R.schuesse = R.schuesse.filter(s => s.t > 0);
  for(const n of R.netze){ n.t += dt; if(n.t > 0 && n.t < 5 && !(P.dash > 0) && Math.hypot(n.x-P.x, n.y-P.y) < n.r) P.lahm = .12; } R.netze = R.netze.filter(n => n.t < 5);
}
function kleinkram(dt){
  const m = 95*(1+tal('magnet')*.35);
  for(const k of R.kugeln){
    const d = abst(k, P); if(d < m) k.zu = true;
    if(k.zu){ k.v = (k.v||160)+900*dt; k.x += (P.x-k.x)/(d||1)*k.v*dt; k.y += (P.y-k.y)/(d||1)*k.v*dt; if(d < 24+k.v*dt){ k.weg = true; if(k.art === 'xp') gibXp(k.w); else if(k.art === 'gold') gibGold(k.w); else P.hp = Math.min(S.leben, P.hp+S.leben*k.w); } }
  }
  R.kugeln = R.kugeln.filter(k => !k.weg);
  for(const p of R.teilchen){ p.t -= dt; if(!p.ring){ p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 420*dt; } } R.teilchen = R.teilchen.filter(p => p.t > 0);
  for(const t of R.texte){ t.t -= dt; t.y -= 34*dt; } R.texte = R.texte.filter(t => t.t > 0);
  for(const b of R.blitze) b.t -= dt; R.blitze = R.blitze.filter(b => b.t > 0);
  for(const d of R.dinge){
    const nah = abst(d, P) < d.r+P.r+14; if(!nah){ d.nah = false; continue; } if(d.nah) continue; d.nah = true;
    if(d.art === 'truhe'){ d.weg = true; R.d.frei = true; const g = Math.round(45*d.wert*(1+.25*R.d.tiefe)*zf(1.2,.85)); gibGold(g); funken(d.x, d.y, '#f4c752', 24); sag(`${g} Gold gefunden`, 2.5); sichere(); }
    if(d.art === 'gong'){ d.weg = true; klang.schlag(); starteKampf(); }
    if(d.art === 'pult'){ if(R.d.buch) oeffneBuch(); else sag(R.d.leer ? 'Dieses Buch hast du gemeistert.' : 'Das Buch ist leer. Gewinne einen Kampf, dann füllt es sich wieder.', 3); }
    if(d.art === 'treppe'){ if(R.d.versucht){ if(L.ebene === 3 && !L.gewonnen){ L.gewonnen = true; zeigeSieg(); } else naechsteEbene(); return; } sag('Die Treppe öffnet sich, sobald du das Buch gelesen hast.', 3); }
  }
  R.dinge = R.dinge.filter(d => !d.weg);
}
function gibXp(n){ if(modus !== 'spiel') return; klang.xp(); L.xp += n; while(L.xp >= xpBedarf(L.level)){ L.xp -= xpBedarf(L.level); L.level++; L.punkte++; berechne(); P.hp = Math.min(S.leben, P.hp+S.leben*.3); klang.stufe(); sag(REIHEN.includes(L.level) ? `Level ${L.level}: neue Skill-Reihe frei! Öffne „Held“.` : `Level ${L.level}: +5 Leben und ein Talentpunkt`, REIHEN.includes(L.level) ? 6 : 2.5); R.teilchen.push({ x:P.x, y:P.y, ring:130, t:.5, f:'#fff3c4' }); } }
function gibGold(n){ if(modus === 'spiel'){ L.gold += n; klang.gold(); } }

/* ---------- Items ---------- */
function baueItem(rang, tiefe){
  const r = RANG[rang], fertig = (slot, w, mehr) => ({ slot, rang, werte:w, tiefe, name:`${aus(SLOTS[slot][1])} ${EIGEN[w[0][0]].n}`, ...mehr });
  if(rang === 3){
    const passt = Object.keys(LEGENDEN).filter(k => !hat(k)), pool = passt.flatMap(k => Array(!LEGENDEN[k].skill ? 3 : platzVon(LEGENDEN[k].skill) ? 6 : 1).fill(k)), k = aus(pool.length ? pool : Object.keys(LEGENDEN)), l = LEGENDEN[k];
    return fertig(l.slot, werteFuer(l.slot, r, tiefe), { name:l.name, leg:k });
  }
  // leere Plätze kommen dreimal so oft dran
  const slot = PLAETZE[aus(Object.keys(PLAETZE).flatMap(p => Array(L.items[p] ? 1 : 3).fill(p)))]; return fertig(slot, werteFuer(slot, r, tiefe));
}
function werteFuer(slot, r, tiefe){
  const alle = SLOTEIGEN[slot], erst = slot === 'ring' ? aus(HAUPT) : alle[0];
  return [erst, ...mische(alle.filter(k => k !== erst)).slice(0, r.n-1)].map((k, i) => { const e = EIGEN[k], v = e.w*(1+e.z*tiefe)*r.m*(i ? .85 : 1.15)*zf(1.12, .9); return [k, k === 'leben' ? Math.round(v) : k === 'regen' ? Math.round(v*10)/10 : Math.max(.01, Math.round(v*100)/100)]; });
}
function wuerfleItems(richtig, gesamt, stufe, sicherLeg){
  const q = richtig/gesamt, n = Math.max(1, Math.round(q*3)), l = .05*tal('auge'), tiefe = L.best, a = [];
  while(a.length < n){
    const z = Math.random(); let rang = 0;
    if(sicherLeg && !a.length) rang = 3;
    else if(q === 1) rang = z < [0,.05,.12,.2][stufe]+l*.5 ? 3 : z < .4+.13*stufe+l ? 2 : 1;
    else if(q > .5) rang = z < .12+.08*stufe+l ? 2 : z < .85 ? 1 : 0;
    else if(q > 0) rang = z < .05+l ? 2 : z < .45 ? 1 : 0;
    const i = baueItem(rang, tiefe); if(!a.some(b => b.slot === i.slot)) a.push(i); else if(Math.random() < .3) a.push(i);
  }
  return a;
}
