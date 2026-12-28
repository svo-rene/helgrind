'use strict';
// Anzeige über dem Spielfeld: Startbild, Bücher mit Fragen, Heldentafel, Karte
const $ = i => document.getElementById(i), huelle = $('huelle'), tafel = $('tafel');
const esc = s => String(s).replace(/[&<>"']/g, z => '&#' + z.charCodeAt(0) + ';');
const kn = (a, v, t, k='', mehr='') => `<button type="button" data-a="${a}" data-v="${esc(v)}" class="${k}" ${mehr}>${t}</button>`;
let art = '', reiter = 'karte', B = null, lern = speicher.hol('tw-lern', {});

function zeige(html, k){ art = k; pause = k !== 'start'; tasten.clear(); zeiger.an = false; tafel.className = k; huelle.className = k; tafel.innerHTML = html; huelle.hidden = false; huelle.scrollTop = 0; if(k !== 'start') tafel.focus({ preventScroll:true }); }
function zu(){ art = ''; huelle.hidden = true; pause = false; hud(true); sichere(); }
$('dashB').addEventListener('pointerdown', e => { e.preventDefault(); if(modus === 'spiel' && !pause) dash(); });
let sagT = 0; function sag(t, d=3){ if(modus !== 'spiel') return; $('hinweis').textContent = t; sagT = d; }

/* ---------- Leisten ---------- */
let hudT = 0;
function hud(alles){
  if(modus !== 'spiel') return; $('hud').hidden = false;
  $('hpB').style.transform = `scaleX(${klemm(P.hp/S.leben, 0, 1)})`; $('hpT').textContent = `${Math.ceil(P.hp)} / ${S.leben}`;
  $('xpB').style.transform = `scaleX(${L.xp/xpBedarf(L.level)})`; $('xpT').textContent = `Level ${L.level}`; $('gold').textContent = L.gold;
  $('boss').hidden = !R.boss; if(R.boss){ $('bossN').textContent = EBENEN[R.boss.bossNr].boss; $('bossB').style.transform = `scaleX(${Math.max(0, R.boss.hp/R.boss.max)})`; }
  const n = L.punkte + (kannKaufen() ? 1 : 0); $('punkt').hidden = !n; $('punkt').textContent = n;
  if(R.aktiv && !R.boss) $('ort').textContent = `Noch ${R.rest + R.gegner.length + R.marken.length} Monster`; else $('ort').textContent = R.boss ? '' : R.d.typ === 'kampf' ? `Ebene ${L.ebene}: ${thema().name}` : TYPNAME[R.d.typ];
  $('dashB').lastElementChild.style.transform = `scaleY(${Math.max(0, P.dashPause||0)/DASH.pause})`;
  if(alles){ kleineKarte(); $('skills').innerHTML = L.plaetze.filter(Boolean).map(p => `<div title="${SKILLS[p.skill].name}" style="opacity:${p.an?1:.35}">${zeichen(p.skill)}<b>${p.stufe}</b></div>`).join(''); }
}
function kannKaufen(){ return REIHEN.some((lv, r) => { const p = L.plaetze[r]; return L.level >= lv && (!p || offeneWahl(p) > 0 || p.stufe < MAX_STUFE && L.gold >= preisStufe(p.stufe, r)); }); }

/* ---------- Start ---------- */
let wahl = { klasse:0, themen:[], skill:'wirbel' };
const klassen = () => [...new Set(FRAGEN.themen.flatMap(t => t.klassen))].sort((a, b) => a-b);
const fuerKlasse = k => FRAGEN.themen.filter(t => t.klassen.includes(k));
// Themen mit "vorwahl": false stehen zur Auswahl, sind aber nicht von Anfang an angekreuzt
const vorwahl = k => fuerKlasse(k).filter(t => t.vorwahl !== false).map(t => t.id);
const anzahl = ids => FRAGEN.fragen.filter(f => ids.includes(f.thema)).length;
// Auswahl von Klasse und Themen, nach Fächern gruppiert. a ist der Vorsatz der Knöpfe: Startbild oder laufendes Spiel.
function themenwahl(k, ids, a){
  const t = fuerKlasse(k), alle = t.every(x => ids.includes(x.id));
  return `<h3>Klasse</h3><div class="wahl">${klassen().map(n => kn(a+'klasse', n, n, 'zahl', `aria-pressed="${n === k}" aria-label="Klasse ${n}"`)).join('')}</div>
  <h3>Themen</h3><div class="faecher">${[...new Set(t.map(x => x.fach))].map(f => `<span>${esc(f)}</span><div class="wahl">${t.filter(x => x.fach === f).map(x => kn(a+'thema', x.id, esc(x.name), '', `title="${esc(x.lehrplan ? 'Lehrplan Gymnasium Sachsen: '+x.lehrplan : '')}" aria-pressed="${ids.includes(x.id)}"`)).join('')}</div>`).join('')}</div>
  <div class="reihe" style="margin-top:8px">${kn(a+'alle', '', alle ? 'Alle abwählen' : 'Alle auswählen', 'schlicht')}<span class="klein" role="status">${ids.length ? `${anzahl(ids)} Fragen, nur diese kommen im Spiel vor` : 'Wähle mindestens ein Thema'}</span></div>`;
}
const wechsle = (ids, v) => ids.includes(v) ? ids.filter(x => x !== v) : [...ids, v];
function merkeWahl(){ speicher.setz('tw-wahl', { klasse:wahl.klasse, themen:wahl.themen }); try{ history.replaceState(null, '', '#'+['klasse'+wahl.klasse, ...wahl.themen].join('-')); }catch{} zeigeStart(); }
function zeigeStart(){
  const oben = art === 'start' ? huelle.scrollTop : 0, fokus = document.activeElement?.dataset; modus = 'start'; $('hud').hidden = true; const alt = speicher.hol('tw-lauf', null);
  zeige(`<h1>Tiefenwissen</h1><p>Du läufst, deine Skills kämpfen von allein. Monster geben XP für Talente. Bücher mit Fragen geben Items und Gold für deine Skills.</p>
  ${alt?.v ? `<div class="reihe">${kn('weiter','','Weiterspielen','haupt')}<span class="klein">Ebene ${+alt.ebene}, Level ${+alt.level}</span></div>` : ''}
  ${themenwahl(wahl.klasse, wahl.themen, '')}
  <h3>Dein erster Skill</h3><div class="skillwahl">${Object.keys(SKILLS).filter(k => !SKILLS[k].reihe).map(k => kn('skill', k, zeichen(k)+SKILLS[k].name, '', `aria-pressed="${wahl.skill === k}"`)).join('')}</div>
  <p class="klein" style="margin-top:8px">${SKILLS[wahl.skill].text}</p>
  <div class="reihe">${kn('neu','', alt ? 'Neuen Lauf beginnen' : 'In den Dungeon', alt ? '' : 'haupt', wahl.themen.length ? '' : 'disabled')}<span class="klein">Laufen: WASD, Pfeile, Maus gedrückt halten oder Finger ziehen. Dash zum Ausweichen: Leertaste oder der Pfeilknopf</span></div>`, 'start');
  huelle.scrollTop = oben; if(fokus?.a) tafel.querySelector(`[data-a="${fokus.a}"][data-v="${fokus.v}"]`)?.focus({ preventScroll:true });
}
function vorfuehrung(){ // Hintergrund des Startbilds: das Spiel spielt sich selbst
  L = { v:2, ebene:1, karte:baueEbene(1), ort:0, bib:0, gold:0, xp:0, level:20, punkte:0, talente:{}, plaetze:[{skill:'feuer',stufe:2,an:true},{skill:'sterne',stufe:2,an:true},{skill:'meteor',stufe:1,an:true},{skill:'schatten',stufe:1,an:false}], wahl:{ feuer:['tempo'], sterne:['tempo'] }, items:{ helm:{ werte:[['leben',900],['regen',40]] } }, serie:0, best:0, themen:[] };
  S = null; berechne(); P.hp = S.leben; const r = L.karte.find(r => r.typ === 'kampf'); r.tiefe = 4; r.frei = false; betrete(r.id);
}

/* ---------- Bücher und Fragen ---------- */
function waehleFragen(themen, stufe, n){
  const wert = f => { const l = lern[f.id]; return !l ? 1+Math.random() : l.offen ? Math.random() : 3 + l.z/1e13 + Math.random()*.0001; };
  const s = a => a.map(f => [wert(f), f]).sort((a, b) => a[0]-b[0]).map(a => a[1]);
  const alle = FRAGEN.fragen.filter(f => themen.includes(f.thema)); return [...s(alle.filter(f => f.stufe === stufe)), ...s(alle.filter(f => f.stufe !== stufe))].slice(0, n);
}
const tName = id => FRAGEN.themen.find(t => t.id === id)?.name || id;
function oeffneBuch(){
  const t = mische(L.themen);
  if(R.d.typ === 'schatz') return zeige(`<h2>Schatzkammer</h2><p style="margin-top:8px">Fünf schwere Fragen. Ab vier richtigen Antworten bekommst du sicher ein legendäres Item. Schaffst du es nicht, füllt sich das Buch nach dem nächsten Kampf wieder.</p><div class="reihe">${kn('lies','schatz','Buch aufschlagen','haupt')}${kn('zu','','Später')}</div>`, 'buch');
  zeige(`<h2>Welches Buch schlägst du auf?</h2><p style="margin-top:6px">Drei Fragen, ohne Zeitdruck. Schwerere Bücher geben mehr Gold und bessere Items.</p><div class="buecher">${[1,2,3].map((s, i) => kn('lies', t[i%t.length]+'|'+s, `<b>${esc(tName(t[i%t.length]))}</b><span>${STUFENNAME[s]}<br>bis ${3*goldFuer(s)} Gold<br>Legendär: ${[0,5,12,20][s]} %</span>`, '', `style="--f:${['','#2f6f4f','#2f5f86','#8a2f3a'][s]}"`)).join('')}</div><div class="reihe">${kn('zu','','Später')}</div>`, 'buch');
}
const goldFuer = s => Math.round(SCHWER.gold*[0,1,1.5,2.1][s]*(1+.2*L.best)*(1+.1*tal('nase')));
function starteBuch(v){
  const schatz = v === 'schatz', [t, s] = v.split('|'), stufe = schatz ? 3 : +s;
  B = { schatz, stufe, fragen:waehleFragen(schatz ? L.themen : [t], stufe, schatz ? 5 : 3), i:0, erg:[], gold:0, joker:tal('joker'), zweit:tal('meister') > 0 }; if(schatz) R.d.versucht = true; bereiteFrage(); maleFrage();
}
function bereiteFrage(){ const f = B.fragen[B.i]; Object.assign(B, { an:new Set(), weg:new Set(), ord:mische((f.antworten || f.teile || []).map((_, i) => i)), folge:[], text:'', fertig:null, tipp:'' }); }
function maleFrage(){
  const f = B.fragen[B.i], z = B.fertig, viele = f.richtig?.length > 1; let e = '';
  if(f.typ === 'auswahl') e = `<div class="antw">${B.ord.map((o, n) => kn('antw', o, `<b>${n+1}</b>${esc(f.antworten[o])}`, z ? f.richtig.includes(o) ? 'gut' : B.an.has(o) ? 'schlecht' : '' : B.weg.has(o) ? 'weg' : B.an.has(o) ? 'an' : '', z || B.weg.has(o) ? 'disabled' : `aria-pressed="${B.an.has(o)}"`)).join('')}</div>`;
  if(f.typ === 'reihenfolge') e = `<div class="antw">${(z ? f.teile.map((_, i) => i) : B.ord).map(o => { const p = B.folge.indexOf(o); return kn('ordne', o, `<b>${z ? o+1 : p < 0 ? '·' : p+1}</b>${esc(f.teile[o])}`, z ? p === o ? 'gut' : 'schlecht' : p < 0 ? '' : 'an', z ? 'disabled' : ''); }).join('')}</div>`;
  if(f.typ === 'luecke' || f.typ === 'zahl') e = `<label class="klein" for="eingabe">Deine Antwort${f.einheit ? ` in ${esc(f.einheit)}` : ''}</label><br><input id="eingabe" autocomplete="off" autocapitalize="off" spellcheck="false" ${f.typ === 'zahl' ? 'inputmode="decimal"' : ''} value="${esc(B.text)}" ${z ? 'disabled' : ''}>`;
  const hinweis = { auswahl:viele ? 'Mehrere Antworten sind richtig.' : '', reihenfolge:'Tippe die Teile in der richtigen Reihenfolge an.' }[f.typ] || '';
  zeige(`<div class="kopf"><h3>${esc(tName(f.thema))}, ${STUFENNAME[f.stufe]}</h3><div class="punkte" role="img" aria-label="Frage ${B.i+1} von ${B.fragen.length}">${B.fragen.map((_, i) => `<i class="${B.erg[i] === undefined ? '' : B.erg[i] ? 'r' : 'f'}"></i>`).join('')}</div></div>
  <p class="frage">${esc(f.frage)}</p>${f.code ? `<pre>${esc(f.code)}</pre>` : ''}${hinweis && !z ? `<p class="klein" style="margin-bottom:8px">${hinweis}</p>` : ''}${e}
  ${B.tipp && !z ? `<p class="klein" style="margin-top:10px">${esc(B.tipp)}</p>` : ''}
  ${z ? `<div class="urteil ${z.ok ? '' : 'nein'}" role="status"><b>${z.ok ? `Richtig, +${z.gold} Gold.` : 'Leider falsch.'}</b> ${z.ok || !z.lsg ? '' : `Richtig ist: ${esc(z.lsg)}. `}${esc(f.erklaerung)}</div>` : ''}
  <div class="reihe">${z ? kn('naechste','', B.i+1 < B.fragen.length ? 'Nächste Frage' : 'Zur Belohnung', 'haupt') : kn('pruefe','','Antworten','haupt') + (B.joker > 0 ? kn('joker','',`Joker (${B.joker})`) : '')}</div>`, 'buch');
  if(z) tafel.querySelector('.haupt').focus({ preventScroll:false }); else { const i = $('eingabe'); if(i && matchMedia('(hover:hover)').matches) i.focus(); }
}
const glatt = s => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[;.]$/, '');
function pruefe(){
  const f = B.fragen[B.i]; let ok, lsg = ''; if($('eingabe')) B.text = $('eingabe').value;
  if(f.typ === 'auswahl'){ if(!B.an.size) return; ok = B.an.size === f.richtig.length && f.richtig.every(r => B.an.has(r)); }
  if(f.typ === 'reihenfolge'){ if(B.folge.length < f.teile.length) return; ok = B.folge.every((o, i) => o === i); }
  if(f.typ === 'luecke'){ if(!B.text.trim()) return; ok = f.loesungen.some(l => glatt(l) === glatt(B.text)); lsg = f.loesungen[0]; }
  if(f.typ === 'zahl'){ let e = B.text.replace(/[^\d.,−-]/g, '').replace('−', '-'); if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(e)) e = e.replace(/\./g, ''); const n = parseFloat(e.replace(',', '.')); if(isNaN(n)) return; ok = Math.abs(n-f.loesung) <= (f.toleranz || 1e-9); lsg = `${String(f.loesung).replace('.', ',')} ${f.einheit || ''}`.trim(); }
  if(!ok && B.zweit){ B.zweit = false; B.tipp = 'Das stimmt noch nicht. Als Meisterschüler hast du einen zweiten Versuch.'; B.an.clear(); B.folge = []; klang.falsch(); return maleFrage(); }
  const l = lern[f.id] ||= { r:0, f:0, z:0 }, wieder = l.offen; ok ? l.r++ : l.f++; l.offen = !ok; l.z = Date.now(); speicher.setz('tw-lern', lern);
  const gold = ok ? Math.round(goldFuer(B.stufe)*(wieder ? 1.5 : 1)) : 0; B.gold += gold; L.gold += gold; ok ? (L.richtig++, L.serie++, klang.gut()) : (L.falsch++, L.serie = 0, klang.falsch());
  B.erg[B.i] = ok; B.fertig = { ok, gold, lsg }; berechne(); maleFrage();
}
function joker(){
  const f = B.fragen[B.i]; B.joker--; if($('eingabe')) B.text = $('eingabe').value;
  if(f.typ === 'auswahl') mische(B.ord.filter(o => !f.richtig.includes(o) && !B.weg.has(o))).slice(0, 2).forEach(o => { B.weg.add(o); B.an.delete(o); });
  if(f.typ === 'reihenfolge') B.tipp = `Es beginnt mit: ${f.teile[0]}, dann ${f.teile[1]}`;
  if(f.typ === 'luecke') B.tipp = `${f.loesungen[0].length} Buchstaben, beginnt mit ${f.loesungen[0].slice(0, 2)}`;
  if(f.typ === 'zahl') B.tipp = `Die Zahl liegt zwischen ${Math.floor(f.loesung*.75)} und ${Math.ceil(f.loesung*1.25)+1}`;
  maleFrage();
}
function belohnung(){
  const n = B.erg.filter(Boolean).length, leg = B.schatz && n >= 4; R.d.buch = false; if(leg) R.d.leer = true;
  B.items = wuerfleItems(n, B.fragen.length, B.stufe, leg); B.ersatz = Math.round(goldFuer(1)*.8);
  zeige(`<h2>${n === B.fragen.length ? 'Alles richtig!' : `${n} von ${B.fragen.length} richtig`}</h2><p style="margin:6px 0 18px">${B.gold ? `Du hast <span class="g">${B.gold}</span> Gold verdient. ` : ''}${B.items.length > 1 ? 'Wähle ein Item. Darunter steht, was sich an deinen Werten ändert.' : n ? 'Dieses Item gehört dir.' : 'Ein einfaches Item gibt es trotzdem. Die Fragen kommen wieder, und dann bringen sie mehr Gold.'}</p>
  <div class="items">${B.items.map(itemWahl).join('')}</div><div class="reihe">${kn('nimm','x',`Nichts anlegen, dafür ${B.ersatz} Gold`)}</div>`, 'held');
}
const werteListe = i => `<ul>${i.werte.map(([k, v]) => `<li>${eigenText(k, v)}</li>`).join('')}</ul>${i.leg ? `<span class="kraft">${LEGENDEN[i.leg].text}</span>${LEGENDEN[i.leg].skill && !platzVon(LEGENDEN[i.leg].skill) ? `<span class="klein">Braucht ${SKILLS[LEGENDEN[i.leg].skill].name}</span>` : ''}` : ''}`;
// Vergleichszeilen: ▲ besser, ▼ schlechter
const zeileV = (gut, name, a, b) => `<li class="${gut ? 'plus' : 'minus'}"><i>${gut ? '▲' : '▼'}</i><span>${name}</span><b>${a} → ${b}</b></li>`;
const vergleich = v => v.map(z => zeileV(z.gut, EIGEN[z.k].name, EIGEN[z.k].f(z.a), EIGEN[z.k].f(z.b))).join('');
function itemVergleich(i, platz){
  const alt = L.items[platz], v = vorherNachher(() => { L.items[platz] = i; });
  return `<div class="vgl"><span class="klein">${alt ? `Statt ${alt.name}` : `${PLATZNAME(platz)} ist noch frei`}</span><ul>${vergleich(v)}${alt?.leg && alt.leg !== i.leg ? `<li class="minus weg"><i>▼</i><span>Du verlierst: ${LEGENDEN[alt.leg].text}</span></li>` : ''}${v.length || alt?.leg ? '' : '<li>Kein Unterschied bei den Werten</li>'}</ul></div>`;
}
const itemKopf = i => `<span class="klein">${RANG[i.rang].name}, ${SLOTS[i.slot][0]}</span><b>${i.name}</b>${werteListe(i)}`;
// Karte zum Auswählen. Sind beide Ringe belegt, wird mit beiden verglichen.
function itemWahl(i, n){
  let p = plaetzeFuer(i); const leer = p.find(x => !L.items[x]); if(leer) p = [leer];
  return `<div class="item" style="--f:${RANG[i.rang].f}">${itemKopf(i)}${p.map(x => `${itemVergleich(i, x)}${kn('nimm', n+'|'+x, p.length > 1 ? `${PLATZNAME(x)} tauschen` : 'Anlegen', p.length > 1 ? '' : 'haupt')}`).join('')}</div>`;
}

/* ---------- Heldentafel ---------- */
function malePuppe(){ const c = $('puppe'); if(!c) return; const g = c.getContext('2d'); g.drawImage(licht, -20, 10, 400, 400); g.scale(3.6, 3.6); maleHeld(g, 52, 92, 1.1, false, 1); }
function zeigeHeld(r){
  reiter = r || (L.punkte ? 'talente' : kannKaufen() ? 'skills' : 'karte'); const T4 = { karte:'Karte', skills:'Skills', talente:`Talente${L.punkte ? ` (${L.punkte})` : ''}`, items:'Ausrüstung', fragen:'Fragen', pause:'Pause' };
  const oben = huelle.scrollTop, gleich = art === 'held';
  zeige(`<div class="kopf"><div class="reiter" role="tablist">${Object.entries(T4).map(([k, t]) => kn('reiter', k, t, '', `role="tab" aria-selected="${k === reiter}"`)).join('')}</div><b class="g" style="color:var(--gold);font-size:20px">${L.gold}</b>${kn('zu','','Weiter','haupt')}</div>${SEITE[reiter]()}`, 'held'); if(gleich) huelle.scrollTop = oben; malePuppe();
}
let schau = '';                                   // Skill, dessen Einzelheiten gerade offen sind
const komma = v => v.toFixed(1).replace('.', ',');
const einheit = k => SKILLS[k].takt ? 'je Treffer' : ['sterne','strahl','wolf'].includes(k) ? 'je Treffer' : 'je Sekunde';
function skillVergleich(k, tue){
  const a = wert(k); let b; const held = vorherNachher(() => { tue(); berechneSkills(); b = wert(k); }), z = [];
  const dazu = (n, x, y, f, kleiner) => { if(f(x) !== f(y)) z.push(zeileV(kleiner ? y < x : y > x, n, f(x), f(y))); }, ganz = v => ''+Math.round(v);
  dazu('Schaden', a.d, b.d, ganz); dazu('Reichweite', a.r, b.r, ganz); dazu('Abstand in s', a.takt, b.takt, v => v.toFixed(2).replace('.', ','), true); dazu(SKILLS[k].was || 'Anzahl', a.n, b.n, ganz); dazu('Dauer in s', a.dauer, b.dauer, komma);
  return z.join('')+vergleich(held);
}
// Wechsel innerhalb einer Reihe: beide Skills nebeneinander, dazu die Änderungen am Helden
function skillTausch(neu, r){
  const alt = L.plaetze[r].skill, a = wert(alt); let b; const held = vorherNachher(() => { L.plaetze[r].skill = neu; berechneSkills(); b = wert(neu); });
  const t = (k, w) => [`${Math.round(w.d)} ${einheit(k)}`, w.takt ? `alle ${komma(w.takt)} s` : 'ununterbrochen', Math.round(w.r), SKILLS[k].was ? `${w.n} ${SKILLS[k].was}` : '–'], x = t(alt, a), y = t(neu, b);
  return `<table class="tausch"><tr><th></th><th>${SKILLS[alt].name}</th><th>${SKILLS[neu].name}</th></tr>${['Schaden','Takt','Reichweite','Anzahl'].map((n, i) => `<tr><td>${n}</td><td>${x[i]}</td><td>${y[i]}</td></tr>`).join('')}</table>${held.length ? `<ul class="v">${vergleich(held)}</ul>` : ''}`;
}
function skillDetail(k, p, offen, r){
  const d = SKILLS[k], hier = p?.skill === k, w = L.wahl[k] || []; let e = '';
  if(!offen) e = `<p class="klein">Diese Reihe öffnet sich mit Level ${REIHEN[r]}.</p>`;
  else if(!hier){ const g = p ? preisWechsel(r) : 0; e = `${p ? skillTausch(k, r) : ''}<div class="reihe">${kn('nimmSkill', k, p ? `Wechseln <span class="g">${g}</span>` : 'Kostenlos wählen', L.gold >= g ? 'haupt' : '', L.gold >= g ? '' : 'disabled')}${p ? `<span class="klein">${SKILLS[k].name} übernimmt Stufe ${p.stufe}. Die Verbesserungen wählst du ${w.length ? 'dort weiter, wo du warst' : 'neu'}.</span>` : ''}</div>`; }
  else {
    const x = wert(k), offenW = offeneWahl(p), g = preisStufe(p.stufe, r);
    if(offenW > 0) e += `<p><b>Wähle eine Verbesserung für Stufe ${w.length+2}${offenW > 1 ? ` (noch ${offenW} offen)` : ''}</b></p><div class="wahl3">${angebot(k).map(o => { const [n, m] = verbesserung(k, o); return kn('verbessere', o, `<b>${n}</b><small>${modText(k, m)}</small><ul class="v">${skillVergleich(k, () => { (L.wahl[k] ||= []).push(o); })}</ul>`, 'kann'); }).join('')}</div>`;
    else if(p.stufe < MAX_STUFE) e += `<div class="reihe">${kn('steigere', r, `Auf Stufe ${p.stufe+1} <span class="g">${g}</span>`, L.gold >= g ? 'haupt' : '', L.gold >= g ? '' : 'disabled')}<span class="klein">+17 % Schaden und eine Verbesserung deiner Wahl${[3,6].includes(p.stufe) ? ', diesmal eine besondere' : ''}</span></div><ul class="v">${skillVergleich(k, () => { L.plaetze[r].stufe++; })}</ul>`;
    else e += '<p class="klein">Höchste Stufe erreicht.</p>';
    e += `<p class="klein" style="margin-top:12px">Schaden ${Math.round(x.d)} ${einheit(k)}${d.takt ? `, alle ${komma(x.takt)} s` : ''}, Reichweite ${Math.round(x.r)}${d.was ? `, ${d.was}: ${x.n}` : ''}</p>`;
    if(w.length) e += `<ul class="gewaehlt">${w.map((o, i) => { const [n, m] = verbesserung(k, o); return `<li><b>${i+2}</b> ${n}: ${modText(k, m)}</li>`; }).join('')}</ul>`;
    e += `<div class="reihe">${kn('schalte', r, p.an ? 'Ausschalten' : 'Einschalten')}${w.length ? kn('neuwahl', k, `Verbesserungen neu wählen <span class="g">${preisWechsel(r)}</span>`, '', L.gold >= preisWechsel(r) ? '' : 'disabled') : ''}</div>`;
  }
  return `<div class="detail"><h3>${d.name}</h3><p>${d.text}</p>${hier ? '' : `<p class="klein">Besondere Verbesserungen: ${d.spezial.map(([n, m]) => `${n} (${modText(k, m)})`).join('; ')}</p>`}${e}</div>`;
}
const SEITE = {
  karte(){
    const xs = L.karte.map(r => r.x), ys = L.karte.map(r => r.y), x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.max(...xs)-x0+1, frei = !R.aktiv && !R.gegner.length;
    return `<p style="margin-bottom:16px">Ebene ${L.ebene}: ${EBENEN[(L.ebene-1)%3].name}. ${frei ? 'Tippe auf einen besuchten Raum, um dorthin zu reisen.' : 'Reisen geht erst, wenn der Raum geräumt ist.'} In geräumten Räumen ruft der Gong neue Monster.</p><div class="karte" style="grid-template-columns:repeat(${nx},minmax(0,1fr))">${L.karte.filter(bekannt).map(r => {
      const g = d => r.links[d] !== undefined && (r.besucht || L.karte[r.links[d]].besucht) ? `<u class="${d}"></u>` : '';
      return kn('reise', r.id, `${zeichen(r.typ)}${TYPNAME[r.typ]}${r.typ === 'frage' && r.besucht && !r.buch ? ' (leer)' : ''}${g('o')}${g('s')}`, r.id === L.ort ? 'hier' : '', `style="grid-area:${r.y-y0+1}/${r.x-x0+1}" aria-label="${TYPNAME[r.typ]}${r.id === L.ort ? ', du bist hier' : ''}" ${r.besucht && frei && r.id !== L.ort ? '' : 'disabled'}`); }).join('')}</div>`;
  },
  skills(){
    if(!SKILLS[schau]) schau = (L.plaetze.find(p => offeneWahl(p) > 0) || L.plaetze[0]).skill; const auf = SKILLS[schau].reihe;
    return REIHEN.map((lv, r) => { const p = L.plaetze[r], offen = L.level >= lv; return `<section class="reihe5"><h3>Reihe ${r+1}<small>${offen ? p ? `${SKILLS[p.skill].name}, Stufe ${p.stufe}` : 'Wähle einen Skill, der erste ist kostenlos' : `ab Level ${lv}`}</small></h3>
      <div class="fuenf">${Object.keys(SKILLS).filter(k => SKILLS[k].reihe === r).map(k => kn('schau', k, `${zeichen(k)}<span>${SKILLS[k].name}</span>`, (p?.skill === k ? 'aktiv ' : '')+(offen ? '' : 'zu'), `aria-pressed="${k === schau}"`)).join('')}</div>${r === auf ? skillDetail(schau, p, offen, r) : ''}</section>`; }).join('');
  },
  talente(){
    return `<div class="baum">${TALENTE.map(a => { const im = a.knoten.reduce((s, k) => s+tal(k[0]), 0); return `<section><h3>${a.name}</h3>${a.knoten.map(([id, n, t, m, w], i) => { const r = tal(id), auf = im >= SCHWELLE[i], geht = auf && r < m && L.punkte > 0; return kn('talent', id, `<b>${n}</b> ${r}/${m}<small>${[...Object.entries(w).map(([k, v]) => eigenText(k, v)), t].filter(Boolean).join(', ')}${auf ? '' : `. Ab ${SCHWELLE[i]} Punkten in ${a.name}`}</small>${geht ? `<ul class="v">${vergleich(vorherNachher(() => { L.talente[id] = r+1; }))}</ul>` : ''}`, 'knoten '+(r === m ? 'hab' : geht ? 'kann' : auf ? 'offen' : ''), geht ? '' : 'disabled'); }).join('')}</section>`; }).join('')}</div><div class="reihe">${kn('vergiss','','Alle Talente zurücksetzen (50 Gold)','',L.gold < 50 || !Object.keys(L.talente).length ? 'disabled' : '')}<span class="klein">${L.punkte ? `${L.punkte} Punkte frei` : 'Jedes Level bringt einen Punkt.'}</span></div>`;
  },
  items(){
    const p = x => { const i = L.items[x]; return `<div class="item platz${i ? '' : ' leer'}" style="grid-area:${x};${i ? `--f:${RANG[i.rang].f}` : ''}">${slotBild(PLAETZE[x])}<div>${i ? `<span class="klein">${PLATZNAME(x)}</span><b>${i.name}</b>${werteListe(i)}` : `<span>${PLATZNAME(x)}</span><span class="klein">noch leer</span>`}</div></div>`; };
    return `<div class="puppe">${Object.keys(PLAETZE).map(p).join('')}<div class="mitte"><canvas id="puppe" width="360" height="400" aria-hidden="true"></canvas><ul class="summe">${Object.keys(EIGEN).map(k => `<li><span>${EIGEN[k].name}</span><b>${EIGEN[k].f(S[k])}</b></li>`).join('')}</ul></div></div><p class="klein" style="margin-top:12px">Neue Ausrüstung bekommst du in Bibliotheken.</p>`;
  },
  fragen(){ return `<p>Hier kannst du Klasse und Themen auch mitten im Lauf ändern. Dein Fortschritt bleibt.</p>${themenwahl(L.klasse, L.themen, 'l')}`; },
  pause(){ return `${bilanz()}<div class="reihe">${kn('ton','', stumm ? 'Ton einschalten' : 'Ton ausschalten')}${kn('ende','','Zum Startbild')}</div><p class="klein" style="margin-top:14px">Tasten: WASD oder Pfeile laufen, E öffnet diese Tafel, M die Karte, Esc schließt. Der Lauf wird in diesem Browser gespeichert.</p>`; }
};
function bilanz(){ const m = Math.floor(L.zeit/60); return `<div class="zahlen">${[[L.siege,'Monster besiegt'],[L.richtig,'Fragen richtig'],[L.falsch,'Fragen falsch'],[L.tode,'Mal aufgewacht'],[m,'Minuten im Kampf']].map(([z, t]) => `<div><b>${z}</b>${t}</div>`).join('')}</div>`; }
function zeigeSieg(){ zeige(`<h1>Bezwungen!</h1><p>Der Aschefürst ist gefallen. Du hast alle drei Ebenen geschafft.</p>${bilanz()}<div class="reihe">${kn('tiefer','','Noch tiefer hinab','haupt')}${kn('ende','','Zum Startbild')}</div>`, 'held'); }

/* ---------- Knöpfe ---------- */
const tu = {
  klasse(v){ wahl.klasse = +v; wahl.themen = vorwahl(+v); merkeWahl(); },
  thema(v){ wahl.themen = wechsle(wahl.themen, v); merkeWahl(); },
  alle(){ const t = fuerKlasse(wahl.klasse).map(t => t.id); wahl.themen = wahl.themen.length === t.length ? [] : t; merkeWahl(); },
  // dieselbe Auswahl im laufenden Spiel; ganz leer darf sie dort nicht werden
  lklasse(v){ L.klasse = +v; L.themen = vorwahl(+v); zeigeHeld('fragen'); },
  lthema(v){ const t = wechsle(L.themen, v); if(t.length) L.themen = t; zeigeHeld('fragen'); },
  lalle(){ const t = fuerKlasse(L.klasse).map(t => t.id); L.themen = L.themen.length === t.length ? t.slice(0, 1) : t; zeigeHeld('fragen'); },
  skill(v){ wahl.skill = v; zeigeStart(); },
  neu(){ tonAn(); neuerLauf([...wahl.themen], wahl.skill); L.klasse = wahl.klasse;  zu(); sag('Lauf zum Buch und hol dir dein erstes Item', 5); },
  weiter(){ tonAn(); setzeFort(speicher.hol('tw-lauf', null)); },
  lies:starteBuch, pruefe, joker, zu,
  antw(v){ v = +v; const viele = B.fragen[B.i].richtig.length > 1; if(!viele) B.an.clear(); B.an.has(v) ? B.an.delete(v) : B.an.add(v); maleFrage(); },
  ordne(v){ v = +v; const p = B.folge.indexOf(v); p < 0 ? B.folge.push(v) : B.folge.splice(p); maleFrage(); },
  naechste(){ B.i++; if(B.i < B.fragen.length){ bereiteFrage(); maleFrage(); } else belohnung(); },
  nimm(v){ if(v === 'x') L.gold += B.ersatz; else { const [n, p] = v.split('|'), i = B.items[+n]; if(!plaetzeFuer(i).includes(p)) return; L.items[p] = i; berechne(); sag(`${i.name} angelegt`, 2.5); klang.stufe(); } B = null; zu(); },
  reiter:zeigeHeld,
  reise(v){ betrete(+v); zu(); },
  schau(v){ schau = v; zeigeHeld('skills'); },
  nimmSkill(k){ const r = SKILLS[k].reihe, p = L.plaetze[r], g = p ? preisWechsel(r) : 0; if(L.gold < g || L.level < REIHEN[r]) return; L.gold -= g; L.plaetze[r] = { skill:k, stufe:p ? p.stufe : 1, an:true }; for(let i=0;i<r;i++) L.plaetze[i] ??= null; for(const x of ['felder','geschosse','fallend','minen','woelfe']) R[x] = []; kauf(); },
  steigere(r){ const p = L.plaetze[+r], g = preisStufe(p.stufe, +r); if(L.gold < g || p.stufe >= MAX_STUFE || offeneWahl(p) > 0) return; L.gold -= g; p.stufe++; kauf(); },
  verbessere(o){ if(!angebot(schau)?.includes(o) || !(offeneWahl(platzVon(schau)) > 0)) return; (L.wahl[schau] ||= []).push(o); kauf(); },
  neuwahl(k){ const g = preisWechsel(SKILLS[k].reihe); if(L.gold < g) return; L.gold -= g; L.wahl[k] = []; kauf(); },
  schalte(r){ const p = L.plaetze[+r]; p.an = !p.an; berechne(); zeigeHeld('skills'); },
  talent(v){ if(!L.punkte) return; L.punkte--; L.talente[v] = tal(v)+1; berechne(); klang.gold(); zeigeHeld('talente'); },
  vergiss(){ if(L.gold < 50) return; L.gold -= 50; for(const k in L.talente) L.punkte += L.talente[k]; L.talente = {}; berechne(); zeigeHeld('talente'); },
  ton(){ stumm = !stumm; speicher.setz('tw-stumm', stumm); zeigeHeld('pause'); },
  ende(){ sichere(); vorfuehrung(); modus = 'start'; vorfuehrung(); zeigeStart(); },
  tiefer(){ zu(); naechsteEbene(); }
};
function kauf(){ berechne(); klang.gold(); zeigeHeld('skills'); }
function setzeFort(l){ if(!l?.v) return; L = hebeAn(l); pruefeThemen(); S = null; P.hp = l.hp; berechne(); modus = 'spiel'; betrete(L.ort); zu(); }
// Spielstände der ersten Fassung: der beste alte Skill bleibt, für die anderen gibt es Gold zurück
function hebeAn(l){
  if(l.v === 1){ const a = Object.entries(l.skills).filter(([k]) => SKILLS[k]).sort((x, y) => y[1].stufe-x[1].stufe); l.plaetze = [{ skill:a[0]?.[0] || 'wirbel', stufe:a[0]?.[1].stufe || 1, an:true }]; l.wahl = {}; for(const [, s] of a.slice(1)){ l.gold += 150; for(let i=1;i<s.stufe;i++) l.gold += preisStufe(i, 0); } delete l.skills; l.v = 2; }
  // Fassung 2 kannte nur sechs Plätze
  if(l.v === 2){ const n = { ruestung:'brust', stiefel:'fuesse', ring:'ring1' }, neu = {}; for(const [k, i] of Object.entries(l.items)) if(i){ if(i.slot !== 'ring') i.slot = n[i.slot] || i.slot; neu[n[k] || k] = i; } l.items = neu; l.v = 3; }
  return l;
}
// ältere Spielstände kennen noch keine Klasse, und Themen können aus der Fragendatei verschwinden
function pruefeThemen(){ const da = id => FRAGEN.themen.some(t => t.id === id); L.themen = L.themen.filter(da); if(!klassen().includes(L.klasse)) L.klasse = passendeKlasse(L.themen); L.themen = L.themen.filter(id => fuerKlasse(L.klasse).some(t => t.id === id)); L.themen = L.themen.filter(id => fuerKlasse(L.klasse).some(t => t.id === id)); if(!L.themen.length) L.themen = vorwahl(L.klasse); }
const passendeKlasse = ids => klassen().find(k => ids.length && ids.every(id => fuerKlasse(k).some(t => t.id === id))) ?? klassen()[0];
function tonAn(){ try{ audio ||= new AudioContext(); audio.resume(); }catch{} }
huelle.addEventListener('click', e => { const k = e.target.closest('[data-a]'); if(k && !k.disabled) tu[k.dataset.a](k.dataset.v); });
$('heldB').onclick = () => { tonAn(); zeigeHeld(); }; $('mini').style.pointerEvents = 'auto'; $('mini').onclick = () => zeigeHeld('karte');
function taste(e){
  if(e.repeat || modus !== 'spiel' || e.ctrlKey || e.metaKey) return;
  if(art === 'buch'){ if(/^[1-9]$/.test(e.key) && B && !B.fertig){ const k = tafel.querySelectorAll('.antw button')[e.key-1]; k && !k.disabled && k.click(); } if(e.key === 'Escape' && !B) zu(); return; }
  if(art === 'held'){ if((e.code === 'KeyE' || e.code === 'KeyM' || e.key === 'Escape') && !B && tafel.querySelector('[data-a=zu]')) zu(); return; }
  if(e.code === 'KeyE' || e.key === 'Escape') zeigeHeld(e.key === 'Escape' ? 'pause' : undefined); if(e.code === 'KeyM') zeigeHeld('karte');
}
addEventListener('keydown', e => { if(e.key === 'Enter' && art === 'buch' && e.target.tagName !== 'BUTTON'){ e.preventDefault(); tafel.querySelector('.haupt')?.click(); } });
document.addEventListener('visibilitychange', () => { if(document.hidden && modus === 'spiel'){ sichere(); if(!pause && R.aktiv) zeigeHeld('pause'); } });

/* ---------- Los ---------- */
let alt = 0;
function lauf(t){ requestAnimationFrame(lauf); const dt = Math.min(.045, (t-alt)/1000||0); alt = t;
  if(!pause && !(modus === 'start' && ruhigeBilder && zeit > 4)){ schritt(dt); if((sagT -= dt) < 0) $('hinweis').textContent = ''; }
  if((hudT -= dt) < 0){ hudT = .1; hud(); } male(); }
async function start(d){
  FRAGEN = await (await fetch('fragen.json')).json(); // Vorauswahl aus der Adresse (#klasse9-sql-ki), sonst die letzte Auswahl, sonst die erste Klasse
  const teile = location.hash.slice(1).split('-'), hk = +(teile[0].match(/^klasse(\d+)$/)?.[1] || 0), ht = teile.filter(id => FRAGEN.themen.some(t => t.id === id)), alt = speicher.hol('tw-wahl', null);
  const w = hk || ht.length ? { klasse:hk || passendeKlasse(ht), themen:ht } : alt || { klasse:0, themen:[] };
  wahl.klasse = klassen().includes(w.klasse) ? w.klasse : 7; wahl.themen = fuerKlasse(wahl.klasse).map(t => t.id).filter(id => w.themen.includes(id)); if(!wahl.themen.length) wahl.themen = vorwahl(wahl.klasse);
  modus = 'start'; vorfuehrung(); if(!window.TEST) for(let i=0;i<150;i++) schritt(.033); zeigeStart(); if(d?.L) setzeFort(d.L); requestAnimationFrame(lauf);
}
{ const hot = window.claude?.hot; hot?.snapshot?.(() => modus === 'spiel' ? { L:JSON.parse(JSON.stringify(stand())) } : {});
  const los = d => start(d).catch(() => { tafel.innerHTML = '<h2>Die Fragen konnten nicht geladen werden</h2><p>Bitte lade die Seite neu.</p>'; });
  hot?.ready ? hot.ready(los) : los(hot?.data ?? {}); }
