'use strict';
// Alles, was auf die Leinwand kommt
const KAM = { x:0, y:0, s:1, mx:.5 };
let DPR = 1, muster = {}, vignette = null;
function groesse(){ DPR = Math.min(2, devicePixelRatio||1); feld.width = innerWidth*DPR; feld.height = innerHeight*DPR;
  vignette = leinwand(256, 256); const g = vignette.getContext('2d'), v = g.createRadialGradient(128,128,40,128,128,180); v.addColorStop(0,'#060a0900'); v.addColorStop(1,'#060a09d8'); g.fillStyle = v; g.fillRect(0,0,256,256); }
addEventListener('resize', groesse); groesse();
const licht = leinwand(128, 128); { const g = licht.getContext('2d'), v = g.createRadialGradient(64,64,4,64,64,64); v.addColorStop(0,'#ffd9a0aa'); v.addColorStop(1,'#ffb26b00'); g.fillStyle = v; g.fillRect(0,0,128,128); }
const thema = () => R.d.typ === 'frage' || R.d.typ === 'schatz' ? BIBLIOTHEK : EBENEN[(L.ebene-1)%3];
function boden(t){
  if(muster[t.name]) return muster[t.name]; const m = leinwand(384, 384), g = m.getContext('2d'); g.fillStyle = t.fuge; g.fillRect(0,0,384,384);
  let s = 7; const z = () => (s = s*16807%2147483647)/2147483647;
  for(let j=0;j<4;j++) for(let i=-1;i<4;i++){ const holz = t === BIBLIOTHEK, x = i*96+(j%2)*48, y = j*96; g.fillStyle = t.boden[Math.floor(z()*3)];
    if(holz){ for(let k=0;k<3;k++){ g.fillStyle = t.boden[Math.floor(z()*3)]; g.fillRect(x+1, y+k*32+1, 94, 30); } }
    else { g.beginPath(); g.roundRect(x+2, y+2, 92, 92, 7); g.fill(); g.strokeStyle = '#ffffff0d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x+6,y+88); g.lineTo(x+6,y+6); g.lineTo(x+88,y+6); g.stroke();
      if(z() < .35){ g.strokeStyle = t.fuge; g.beginPath(); g.moveTo(x+20+z()*50,y+4); g.lineTo(x+30+z()*30,y+40); g.lineTo(x+20+z()*50,y+60+z()*20); g.stroke(); } } }
  return muster[t.name] = c.createPattern(m, 'repeat');
}
function ellipse(x, y, r, ry, f){ c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); }
function symbol(n, x, y, g){ if(ICON[n].complete) c.drawImage(ICON[n], x-g/2, y-g/2, g, g); }

function male(){
  if(!R) return; const b = innerWidth, h = innerHeight;
  let s = Math.sqrt(b*h/(1180*760)); if(R.boss) s *= .82; s = klemm(s, .5, 2); KAM.s += (s-KAM.s)*(KAM.neu ? .08 : 1); KAM.neu = 1; s = KAM.s;
  KAM.mx = modus === 'start' && b > 900 ? .72 : .5;
  const hb = b/s/2, hh = h/s/2, rand = 130, kx = R.w+2*rand < b/s && modus !== 'start' ? R.w/2 : modus === 'start' ? P.x : klemm(P.x, hb-rand, R.w-hb+rand), ky = R.h+2*rand+60 < h/s ? R.h/2-30 : klemm(P.y, hh-rand-60, R.h-hh+rand);
  KAM.x = kx; KAM.y = ky; const w = ruhigeBilder ? 0 : schuettel;
  c.setTransform(DPR,0,0,DPR,0,0); c.fillStyle = '#0a0f0e'; c.fillRect(0,0,b,h);
  c.translate(b*KAM.mx+zf(w,-w), h/2+zf(w,-w)); c.scale(s, s); c.translate(-kx, -ky);
  raum(); 
  for(const p of R.spur){ c.globalAlpha = Math.min(1, p.t)*.5; ellipse(p.x, p.y, p.r, p.r*.82, '#6f9a2c'); c.globalAlpha = Math.min(1, p.t)*.75; ellipse(p.x+Math.cos(p.s)*p.r*.4, p.y+Math.sin(p.s)*p.r*.3, p.r*.3, p.r*.24, '#b4dc58'); } c.globalAlpha = 1;
  for(const v of R.wirbel) wirbelBild(v);
  if(L.skills.feuer?.an) aura();
  for(const z of R.zonen) zoneBild(z);
  for(const m of R.marken){ c.strokeStyle = m.elite ? ELITEN[m.elite].f : '#ff6a3d'; c.lineWidth = 3; const r = (m.elite ? 40 : 18)*Math.max(.1, 1-m.t); c.globalAlpha = .8; c.beginPath(); c.ellipse(m.x, m.y, r, r*.6, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  for(const d of R.dinge) ding(d);
  for(const k of R.kugeln){ const y = k.y-8+Math.sin(zeit*5+k.x)*2; if(k.art === 'xp'){ c.fillStyle = '#7fe0c8'; c.beginPath(); c.moveTo(k.x,y-8); c.lineTo(k.x+6,y); c.lineTo(k.x,y+8); c.lineTo(k.x-6,y); c.fill(); c.fillStyle = '#e4fff6'; c.fillRect(k.x-3,y-3,3,3); } else if(k.art === 'gold'){ ellipse(k.x,y,8,8,'#b9812a'); ellipse(k.x-1,y-1,6,6,'#f4c752'); } else { ellipse(k.x,y,10,10,'#2a0d0a'); ellipse(k.x,y,8,8,'#d8402f'); ellipse(k.x-3,y-3,2.5,2.5,'#ffd6cc'); } }
  const alle = [...R.gegner, P, ...R.pfeiler.map(p => (p.saeule = true, p))].sort((a, b) => a.y-b.y);
  for(const e of alle) e === P ? held() : e.saeule ? saeule(e) : gegnerBild(e);
  for(const q of R.schuesse){ ellipse(q.x, q.y+14, 7, 4, '#0006'); ellipse(q.x, q.y, 10, 10, '#9af0ff66'); ellipse(q.x, q.y, 6, 6, '#e8fdff'); }
  for(const z of R.blitze){ for(const [f, l] of [['#ffe97a88',9],['#fffbe0',3]]){ c.strokeStyle = f; c.lineWidth = l; c.lineJoin = 'round'; c.beginPath(); z.pf.forEach(([x, y], i) => { if(i){ const [a, d] = z.pf[i-1]; c.lineTo((a*2+x)/3+zf(14,-14), (d*2+y)/3+zf(14,-14)); c.lineTo((a+x*2)/3+zf(14,-14), (d+y*2)/3+zf(14,-14)); c.lineTo(x, y); } else c.moveTo(x, y); }); c.stroke(); } }
  for(const p of R.teilchen){ if(p.ring){ c.strokeStyle = p.f; c.globalAlpha = Math.min(1, p.t*3); c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y, p.ring*(1-p.t*1.6), 0, 7); c.stroke(); c.globalAlpha = 1; } else { c.fillStyle = p.f; c.fillRect(p.x-p.r/2, p.y-p.r/2, p.r, p.r); } }
  c.textAlign = 'center'; for(const t of R.texte){ c.globalAlpha = Math.min(1, t.t*3); c.font = `800 ${t.g}px "Alegreya Sans",sans-serif`; c.lineWidth = 4; c.strokeStyle = '#0a0f0e'; c.strokeText(t.s, t.x, t.y); c.fillStyle = t.f; c.fillText(t.s, t.x, t.y); } c.globalAlpha = 1;
  c.setTransform(DPR,0,0,DPR,0,0); const px = b*KAM.mx+(P.x-kx)*s, py = h/2+(P.y-ky)*s, g = Math.max(b, h)*2; c.drawImage(vignette, px-g/2, py-g/2, g, g);
  if(modus === 'spiel' && R.aktiv && R.gegner.length < 7 && !R.rest) for(const e of R.gegner){ const x = b/2+(e.x-kx)*s, y = h/2+(e.y-ky)*s; if(x<0||y<0||x>b||y>h){ const a = Math.atan2(y-py, x-px); c.save(); c.translate(klemm(x,26,b-26), klemm(y,26,h-26)); c.rotate(a); c.fillStyle = '#ff6a3d'; c.beginPath(); c.moveTo(14,0); c.lineTo(-8,-11); c.lineTo(-8,11); c.fill(); c.restore(); } }
  if(zeiger.an && !zeiger.maus && modus === 'spiel' && !pause){ c.strokeStyle = '#edf0df88'; c.lineWidth = 3; c.beginPath(); c.arc(zeiger.x0, zeiger.y0, 56, 0, 7); c.stroke(); ellipse(zeiger.x, zeiger.y, 22, 22, '#edf0df99'); }
  if(R.blende > 0){ c.fillStyle = `rgba(6,10,9,${R.blende})`; c.fillRect(0,0,b,h); }
}
function raum(){
  const t = thema(), { w, h } = R; c.fillStyle = t.wandS; c.fillRect(-44, -128, w+88, h+172); c.fillStyle = t.wandO; c.fillRect(-44, -128, w+88, 26); c.fillRect(-44, -128, 14, h+172); 
  c.fillStyle = t.wand; c.fillRect(0, -102, w, 102); c.fillStyle = t.wandS; for(let j=0;j<4;j++){ c.fillRect(0, -102+j*26, w, 3); for(let x=(j%2)*36; x<w; x+=72) c.fillRect(x, -102+j*26, 3, 26); }
  c.fillStyle = boden(t); c.fillRect(0, 0, w, h); c.fillStyle = '#0005'; c.fillRect(0, 0, w, 16); c.fillRect(0, 0, 10, h);
  if(R.d.typ === 'boss'){ c.strokeStyle = t.wandO+'55'; c.lineWidth = 8; for(const r of [180, 380]){ c.beginPath(); c.arc(w/2, h/2, r, 0, 7); c.stroke(); } }
  if(t === BIBLIOTHEK){
    c.fillStyle = '#7c2f2a'; c.beginPath(); c.roundRect(w*.22, h*.24, w*.56, h*.56, 10); c.fill(); c.strokeStyle = '#d6a85a'; c.lineWidth = 5; c.beginPath(); c.roundRect(w*.22+14, h*.24+14, w*.56-28, h*.56-28, 6); c.stroke();
    const f = ['#a83b2b','#2f7f74','#d6a85a','#5b6fa8','#8c5a86','#e6e8d6']; for(const x0 of [30, w/2+80]){ const b = w/2-150; if(b < 80) continue; c.fillStyle = '#2b1a10'; c.fillRect(x0, -112, b, 124); for(let j=0;j<3;j++){ let x = x0+7, i = j*3; while(x < x0+b-16){ const d = 9+(i*7%5)*2, e = 24+(i*5%4)*2; c.fillStyle = f[i*5%6]; c.fillRect(x, -106+j*39+(31-e), d, e); x += d+2; i++; } c.fillStyle = '#6b4a33'; c.fillRect(x0, -75+j*39, b, 6); } }
  } else for(let x=150; x<w-60; x+=260) if(Math.abs(x-w/2) > 90){ const y = -52, fl = Math.sin(zeit*13+x)*3; c.drawImage(licht, x-130, y-120, 260, 260); c.fillStyle = '#2a1c14'; c.fillRect(x-4, y, 8, 26); ellipse(x, y-6, 8, 13+fl, t.licht); ellipse(x, y-3, 4, 7+fl, '#fff3c4'); }
  for(const d in R.d.links){
    const o = tuerOffen(d) || modus === 'start', z = L.karte[R.d.links[d]], [gx, gy] = RI[d]; const x = w/2+gx*w/2, y = h/2+gy*h/2; c.fillStyle = o ? '#0a0f0e' : '#3b2a1d';
    if(d === 'n'){ c.beginPath(); c.moveTo(x-46,2); c.lineTo(x-46,-62); c.quadraticCurveTo(x,-112,x+46,-62); c.lineTo(x+46,2); c.fill(); c.strokeStyle = t.wandO; c.lineWidth = 8; c.stroke(); }
    else if(d === 's'){ c.fillRect(x-46, h-2, 92, 46); c.fillStyle = t.wandO; c.fillRect(x-56, h, 10, 44); c.fillRect(x+46, h, 10, 44); }
    else { const l = d === 'w' ? -44 : w-2; c.fillRect(l, y-46, 46, 92); c.fillStyle = t.wandO; c.fillRect(l, y-56, 46, 10); c.fillRect(l, y+46, 46, 10); }
    if(!o){ c.strokeStyle = '#8b8f86'; c.lineWidth = 5; c.beginPath(); for(let i=-1;i<2;i++) if(gy){ const y0 = d==='n'?-72:h, y1 = d==='n'?2:h+40; c.moveTo(x+i*24,y0); c.lineTo(x+i*24,y1); } else { const x0 = d==='w'?-40:w, x1 = x0+40; c.moveTo(x0,y+i*24); c.lineTo(x1,y+i*24); } c.stroke(); }
    if(modus === 'spiel'){ const sx = x-gx*2+(gx?gx*22-gx*0:0), sy = d==='n' ? -40 : d==='s' ? h+20 : y; if(o){ c.fillStyle = '#0a0f0eaa'; c.beginPath(); c.arc(sx, sy, 24, 0, 7); c.fill(); } symbol(z.typ, sx, sy, z.besucht && z.frei ? 26 : 34); }
  }
}
function saeule(p){ const t = thema(); ellipse(p.x+10, p.y+10, p.r*1.15, p.r*.75, '#0006'); c.fillStyle = t.wandS; c.fillRect(p.x-p.r*.8, p.y-88, p.r*1.6, 92); ellipse(p.x, p.y+4, p.r*.8, p.r*.45, t.wandS); c.fillStyle = t.wand; c.fillRect(p.x-p.r*.8, p.y-88, p.r*.95, 92); ellipse(p.x-p.r*.32, p.y+4, p.r*.47, p.r*.36, t.wand); c.fillStyle = t.wandO; c.fillRect(p.x-p.r*.8, p.y-88, 7, 90); ellipse(p.x, p.y-88, p.r, p.r*.55, t.wandS); ellipse(p.x, p.y-94, p.r, p.r*.55, t.wandO); }
function held(){
  if(L.skills.wirbel?.an){ const r = skRadius('wirbel'), a = zeit*9; c.lineCap = 'round'; for(let i=0;i<3;i++){ const w = a+i*2.094; c.strokeStyle = '#edf0df30'; c.lineWidth = 20; c.beginPath(); c.ellipse(P.x, P.y-12, r*.88, r*.78, 0, w-1.1, w); c.stroke(); c.strokeStyle = '#edf0df'; c.lineWidth = 5; c.beginPath(); c.ellipse(P.x, P.y-12, r*.95, r*.84, 0, w-.55, w); c.stroke(); } }
  if(P.unverwundbar > 0 && Math.sin(zeit*50) > .4) c.globalAlpha = .55; maleHeld(c, P.x, P.y+12, zeit, P.laeuft, P.dir); c.globalAlpha = 1;
}
function aura(){
  const r = skRadius('feuer'), g = c.createRadialGradient(P.x, P.y, r*.15, P.x, P.y, r); g.addColorStop(0,'#ff7a3500'); g.addColorStop(.7,'#ff6a3d44'); g.addColorStop(1,'#ff4a1f88'); c.fillStyle = g; c.beginPath(); c.arc(P.x, P.y, r, 0, 7); c.fill();
  const n = Math.min(44, Math.round(r/6)); for(let i=0;i<n;i++){ const a = i/n*6.283+zeit*.7, k = (Math.sin(i*7.3+zeit*8)+1)/2, x = P.x+Math.cos(a)*r*(.95-.06*k), y = P.y+Math.sin(a)*r*(.95-.06*k), l = 14+k*20; c.fillStyle = i%3 ? '#ff6a3d' : '#ffc24a'; c.beginPath(); c.moveTo(x-7, y); c.quadraticCurveTo(x-5, y-l*.5, x+2, y-l); c.quadraticCurveTo(x+8, y-l*.4, x+7, y); c.quadraticCurveTo(x, y+7, x-7, y); c.fill(); }
}
function wirbelBild(v){ const k = Math.min(1, v.t*2, (3-v.t)*5+.2), r = v.r*k; c.globalAlpha = .34; ellipse(v.x, v.y, r, r, '#4fb4cf'); c.globalAlpha = .9; c.lineCap = 'round'; for(let i=0;i<4;i++){ c.strokeStyle = i%2 ? '#e4fbff' : '#8fdcf0'; c.lineWidth = 4; c.beginPath(); for(let j=0;j<=10;j++){ const a = zeit*-5+i*1.571+j*.22, q = r*(.12+j*.085); c.lineTo(v.x+Math.cos(a)*q, v.y+Math.sin(a)*q); } c.stroke(); } c.globalAlpha = 1; }
function zonePfad(z, k=1){
  c.beginPath(); switch(z.art){
    case 'kreis': c.arc(z.x, z.y, z.r*k, 0, 7); break;
    case 'ring': c.rect(0,0,R.w,R.h); c.moveTo(z.x+z.r, z.y); c.arc(z.x, z.y, z.r, 0, 6.2832, true); break;
    case 'kegel': c.moveTo(z.x, z.y); c.arc(z.x, z.y, z.l*k, z.a-z.o/2, z.a+z.o/2); c.closePath(); break;
    case 'strahl': { const u = Math.cos(z.a), v = Math.sin(z.a), b = z.b/2, l = z.l*k; c.moveTo(z.x-v*b, z.y+u*b); c.lineTo(z.x+u*l-v*b, z.y+v*l+u*b); c.lineTo(z.x+u*l+v*b, z.y+v*l-u*b); c.lineTo(z.x+v*b, z.y-u*b); c.closePath(); break; }
    case 'feld': c.rect(z.x+4+(z.w-8)*(1-k)/2, z.y+4+(z.h-8)*(1-k)/2, (z.w-8)*k, (z.h-8)*k); break;
    case 'sicher': c.rect(0,0,R.w,R.h); for(const i of z.inseln){ c.moveTo(i.x+i.r, i.y); c.arc(i.x, i.y, i.r, 0, 6.2832, true); } break;
  }
}
function zoneBild(z){
  const eis = R.boss?.bossNr === 1, f = eis ? '143,220,240' : '255,84,40', k = Math.min(1, z.t/z.warn), jetzt = z.t >= z.warn;
  c.save(); c.beginPath(); c.rect(0,0,R.w,R.h); c.clip();
  if(z.art === 'welle'){ if(!jetzt){ c.strokeStyle = `rgba(${f},.8)`; c.lineWidth = 5; c.setLineDash([14,10]); c.beginPath(); c.arc(z.x, z.y, 70, z.a+z.o/2, z.a-z.o/2+6.283); c.stroke(); } else for(const [l, a] of [[40,.3],[18,.95]]){ c.strokeStyle = `rgba(${f},${a})`; c.lineWidth = l; c.beginPath(); c.arc(z.x, z.y, z.r, z.a+z.o/2, z.a-z.o/2+6.283); c.stroke(); } }
  else if(!jetzt){ zonePfad(z); c.fillStyle = `rgba(${f},.17)`; c.fill('evenodd'); c.strokeStyle = `rgba(${f},.95)`; c.lineWidth = 4; c.stroke(); const ganz = z.art === 'ring' || z.art === 'sicher'; if(!ganz) zonePfad(z, k); c.fillStyle = `rgba(${f},${ganz ? k*.4 : .3})`; c.fill('evenodd'); if(z.art === 'sicher') for(const i of z.inseln){ c.strokeStyle = '#c9f7d8'; c.lineWidth = 7; c.beginPath(); c.arc(i.x, i.y, i.r, 0, 7); c.stroke(); } }
  else { zonePfad(z); const an = z.t < z.warn+z.nach; c.fillStyle = `rgba(${f},${an ? .55+.12*Math.sin(zeit*20) : .85*Math.max(0, 1-(z.t-z.warn-z.nach)/.22)})`; c.fill('evenodd'); if(an){ c.strokeStyle = eis ? '#f2fdff' : '#ffd07a'; c.lineWidth = 5; c.stroke(); } }
  c.restore();
}
function gegnerBild(e){
  const flug = e.typ === 'maus' ? 16 : 0, h = Math.abs(Math.sin(e.ph*(e.typ === 'schleim' ? 5 : 8)))*(e.typ === 'schleim' ? 5 : 3), g = e.r*(e === R.boss ? 3.1 : 2.75), f = Math.sin(e.ph*(e.typ === 'maus' ? 16 : 8)) > 0 ? 1 : 0;
  ellipse(e.x+e.r*.2, e.y+e.r*.55, e.r*1.05, e.r*.5, '#0007');
  if(e.elite){ c.strokeStyle = ELITEN[e.elite].f; c.lineWidth = 4; c.globalAlpha = .7+.3*Math.sin(zeit*6); c.beginPath(); c.ellipse(e.x, e.y+e.r*.5, e.r*1.35, e.r*.75, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  c.save(); c.translate(e.x, e.y+e.r*.6-h-flug); if(e.dir < 0) c.scale(-1, 1); const b = BILD[e.typ][f]; c.drawImage(b.n, -g/2*1.1, -g*1.02, g*1.1, g*1.1); if(e.weiss > 0){ c.globalAlpha = .38; c.drawImage(b.w, -g/2*1.1, -g*1.02, g*1.1, g*1.1); c.globalAlpha = 1; } if(e.kalt > 0){ c.globalAlpha = .22; ellipse(0, -g*.42, g*.38, g*.42, '#8fdcf0'); c.globalAlpha = 1; } c.restore();
  if(e.elite){ const b = e.r*2.2, y = e.y-g*.95; c.fillStyle = '#0a0f0e'; c.fillRect(e.x-b/2-2, y-2, b+4, 9); c.fillStyle = ELITEN[e.elite].f; c.fillRect(e.x-b/2, y, b*Math.max(0, e.hp/e.max), 5); c.font = '700 15px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#0a0f0e'; c.strokeText(ELITEN[e.elite].name, e.x, y-6); c.fillText(ELITEN[e.elite].name, e.x, y-6); }
}
function ding(d){
  const s = Math.sin(zeit*2.5)*4;
  if(d.art === 'pult'){ ellipse(d.x+6, d.y+14, 46, 20, '#0006'); c.fillStyle = '#3b2414'; c.fillRect(d.x-14, d.y-34, 28, 46); c.fillStyle = '#6b4327'; c.fillRect(d.x-14, d.y-34, 16, 46); ellipse(d.x, d.y+12, 30, 11, '#6b4327'); if(R.d.buch){ c.drawImage(licht, d.x-120, d.y-190+s, 240, 240); symbol('frage', d.x, d.y-68+s, 78); } else { c.globalAlpha = .45; symbol('frage', d.x, d.y-46, 66); c.globalAlpha = 1; } }
  if(d.art === 'truhe'){ c.drawImage(licht, d.x-110, d.y-110, 220, 220); ellipse(d.x+5, d.y+24, 38, 12, '#0007'); symbol('truhe', d.x, d.y, 74); }
  if(d.art === 'gong'){ ellipse(d.x+6, d.y+30, 46, 13, '#0007'); c.strokeStyle = '#6b4327'; c.lineWidth = 9; c.beginPath(); c.moveTo(d.x-42,d.y+28); c.lineTo(d.x-42,d.y-46); c.lineTo(d.x+42,d.y-46); c.lineTo(d.x+42,d.y+28); c.stroke(); ellipse(d.x+3, d.y-6, 31, 32, '#8d5f1d'); ellipse(d.x, d.y-8, 31, 32, '#d9a441'); ellipse(d.x-2, d.y-10, 14, 14, '#f4c752'); }
  if(d.art === 'treppe'){ const o = R.d.versucht; c.fillStyle = '#0a0705'; c.fillRect(d.x-52, d.y-44, 104, 92); for(let i=0;i<5;i++){ c.fillStyle = ['#8d6546','#74523a','#5a3f2c','#40291b','#2b1c13'][i]; c.fillRect(d.x-46+i*5, d.y-40+i*17, 92-i*10, 14); } if(!o){ c.strokeStyle = '#8b8f86'; c.lineWidth = 6; for(let i=-2;i<3;i++){ c.beginPath(); c.moveTo(d.x+i*22,d.y-46); c.lineTo(d.x+i*22,d.y+50); c.stroke(); } } }
}
/* ---------- Karte klein ---------- */
const TYPNAME = { kampf:'Monsterraum', frage:'Bibliothek', boss:'Boss', schatz:'Schatzkammer', truhe:'Schatz' };
const bekannt = r => r.besucht || Object.values(r.links).some(i => L.karte[i].besucht);
function kleineKarte(){
  const m = document.getElementById('mini'), g = m.getContext('2d'), k = L.karte.filter(bekannt), xs = k.map(r => r.x), ys = k.map(r => r.y), x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.max(...xs)-x0+1, ny = Math.max(...ys)-y0+1, z = Math.min(290/nx, 210/ny*1.3, 64), zh = z*.76, ox = (300-nx*z)/2, oy = (220-ny*zh)/2;
  g.clearRect(0,0,300,220);
  for(const r of k){ const x = ox+(r.x-x0)*z, y = oy+(r.y-y0)*zh; g.fillStyle = '#a9b8ad'; for(const d in r.links) if(r.besucht || L.karte[r.links[d]].besucht){ const [a, b] = RI[d]; g.fillRect(x+z/2-3+(a>0?0:a*z/2), y+zh/2-3+(b>0?0:b*zh/2), a?z/2+3:6, b?zh/2+3:6); } }
  for(const r of k){ const x = ox+(r.x-x0)*z, y = oy+(r.y-y0)*zh, hier = r.id === L.ort; g.fillStyle = hier ? '#2f7f74' : r.besucht ? '#4d5f56' : '#1d2825'; g.fillRect(x+4, y+4, z-8, zh-8); if(!hier){ g.strokeStyle = '#6d8276'; g.lineWidth = 2; g.strokeRect(x+4, y+4, z-8, zh-8); } if(ICON[r.typ].complete && (hier || !(r.frei && r.typ === 'kampf'))) g.drawImage(ICON[r.typ], x+z/2-zh*.33, y+zh*.17, zh*.66, zh*.66); }
}
