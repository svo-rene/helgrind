'use strict';
// So sehen die Skills auf dem Spielfeld aus
function skillsUnten(){
  for(const f of R.felder){
    if(f.id !== 'gift') glanz(f.x, f.y, f.r*1.35, f.id === 'loch' ? '#7a3fe0' : '#2f8fb8', .7); else glanz(f.x, f.y, f.r*1.2, '#5a8a10', Math.min(1, f.t)*.45);
    if(f.id === 'gift'){ c.globalAlpha = Math.min(1, f.t)*.5; ellipse(f.x, f.y, f.r, f.r*.82, '#6f9a2c'); c.globalAlpha = Math.min(1, f.t)*.75; ellipse(f.x+Math.cos(f.s)*f.r*.4, f.y+Math.sin(f.s)*f.r*.3, f.r*.3, f.r*.24, '#b4dc58'); c.globalAlpha = 1; continue; }
    const loch = f.id === 'loch', k = Math.min(1, f.t*2.5, (f.t0-f.t)*5+.2), r = f.r*k; c.globalAlpha = loch ? .55 : .34; ellipse(f.x, f.y, r, r, loch ? '#24123c' : '#4fb4cf'); c.globalAlpha = .9; c.lineCap = 'round';
    for(let i=0;i<(loch?6:4);i++){ c.strokeStyle = loch ? (i%2 ? '#c79bff' : '#7a4bd0') : i%2 ? '#e4fbff' : '#8fdcf0'; c.lineWidth = 4; c.beginPath(); for(let j=0;j<=10;j++){ const a = zeit*(loch?-9:-5)+i*(loch?1.047:1.571)+j*.24, q = r*(.12+j*.085); c.lineTo(f.x+Math.cos(a)*q, f.y+Math.sin(a)*q); } c.stroke(); }
    if(loch){ c.globalAlpha = 1; ellipse(f.x, f.y, r*.2, r*.2, '#08040f'); } c.globalAlpha = 1;
  }
  for(const m of R.minen){ ellipse(m.x+3, m.y+5, 14, 7, '#0007'); ellipse(m.x, m.y, 12, 10, '#4a4a48'); ellipse(m.x-2, m.y-3, 9, 6, '#77766f'); ellipse(m.x, m.y-3, 3.5, 3.5, Math.sin(zeit*9+m.x) > 0 ? '#ff6a3d' : '#7d2c12'); }
  for(const f of R.fallend){ const k = 1-f.t/f.t0; glanz(f.x, f.y, f.r*1.3, '#ff5a1f', k*.7); c.strokeStyle = '#ffb27a'; c.lineWidth = 3; c.globalAlpha = .7; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.stroke(); c.globalAlpha = .35; ellipse(f.x, f.y, f.r*k, f.r*k, '#2a0d0a'); c.globalAlpha = 1; }
  if(aktiv('feuer')){ glanz(P.x, P.y, wert('feuer').r*1.25, '#d8400f', .5+.08*Math.sin(zeit*7)); aura(wert('feuer').r); }
  if(aktiv('atem')){ c.globalCompositeOperation = 'lighter'; const w = wert('atem'), rund = w.m.rund, a = blick(), o = rund ? 3.1416 : .6; for(let i=0;i<(rund?64:34);i++){ const k = (zeit*1.9+i*.137)%1, b = a+Math.sin(i*12.9)*o, l = 20+k*(w.r-20), g = 7+k*20; c.globalAlpha = (1-k)*.55; ellipse(P.x+Math.cos(b)*l, P.y-10+Math.sin(b)*l, g, g, ['#ffe08a','#ff8a2d','#d83a10'][Math.min(2, Math.floor(k*3.2))]); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  if(R.schatten.length){ const r = wert('schatten').r; for(const [i, s] of R.schatten.entries()){ const z = zeit-.8*(i+1), p = R.pfad.find(p => p[2] >= z) || s; c.globalAlpha = .3; ellipse(p[0], p[1], r, r*.9, '#5b2f86'); c.globalAlpha = .9; klingen(p[0], p[1], r, '#c79bff', -7); c.globalAlpha = .6; ellipse(p[0], p[1]-14, 13, 24, '#1b0f2b'); auge(c, p[0]-4, p[1]-24, 2.5, '#e6c8ff'); auge(c, p[0]+4, p[1]-24, 2.5, '#e6c8ff'); c.globalAlpha = 1; } }
  if(R.riss > 0){ c.globalAlpha = R.riss*.5; ellipse(P.x, P.y, 560, 560, '#b98be8'); c.globalAlpha = 1; }
}
function klingen(x, y, r, f, v){ const a = zeit*v; c.lineCap = 'round'; for(let i=0;i<3;i++){ const w = a+i*2.094, s = Math.sign(v); glanz(x+Math.cos(w)*r*.95, y-12+Math.sin(w)*r*.84, r*.42, f, .55); c.strokeStyle = f; c.save(); c.globalAlpha *= .22; c.lineWidth = 20; c.beginPath(); c.ellipse(x, y-12, r*.88, r*.78, 0, w-1.1*s, w, s < 0); c.stroke(); c.restore(); c.lineWidth = 5; c.beginPath(); c.ellipse(x, y-12, r*.95, r*.84, 0, w-.55*s, w, s < 0); c.stroke(); } }
function stern(x, y, r, f){ c.fillStyle = f; c.beginPath(); for(let i=0;i<10;i++){ const a = zeit*4+i*.628, q = i%2 ? r*.48 : r; c.lineTo(x+Math.cos(a)*q, y+Math.sin(a)*q); } c.closePath(); c.fill(); }
function skillsOben(){
  if(aktiv('wirbel')) klingen(P.x, P.y, wert('wirbel').r, '#edf0df', 9);
  if(R.strahlen.length){ glanz(P.x, P.y-14, 80, '#ffe97a', .9); for(const [a, l] of R.strahlen) glanz(P.x+Math.cos(a)*l, P.y-14+Math.sin(a)*l, 90, '#ffd84a', .9); }
  if(R.strahlen.length) for(const [a, l] of R.strahlen) for(const [f, b] of [['#fff3a033',34],['#ffe97a99',16],['#fffdf0',6]]){ c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(P.x+Math.cos(a)*22, P.y-14+Math.sin(a)*22); c.lineTo(P.x+Math.cos(a)*l, P.y-14+Math.sin(a)*l); c.stroke(); }
  if(R.sterne.length){ const g = 22*wert('sterne').r/155; for(const [x, y] of R.sterne){ glanz(x, y-6, g*3, '#ffb52a', .75); ellipse(x+3, y+16, g*.8, g*.35, '#0006'); stern(x, y-6, g*1.25, '#f4c752'); stern(x, y-6, g*.7, '#fff6d0'); } }
  for(const o of R.woelfe){ glanz(o.x, o.y-18, 64, '#3fd0b0', .6); wolfBild(o); }
  for(const g of R.geschosse){ glanz(g.x, g.y, g.art === 'welle' ? g.r*1.1 : g.art === 'pfeil' ? 34 : g.r*1.5, { pfeil:'#8a4fff', bumerang:'#d8862a', welle:'#2f9fd0' }[g.art] || '#ffffff', .6); c.save(); c.translate(g.x, g.y);
    if(g.art === 'pfeil'){ c.rotate(g.a); c.fillStyle = '#c9a6ff66'; c.beginPath(); c.moveTo(-34,0); c.lineTo(0,-8); c.lineTo(0,8); c.fill(); c.fillStyle = '#f0e4ff'; c.beginPath(); c.moveTo(14,0); c.lineTo(-6,-7); c.lineTo(-2,0); c.lineTo(-6,7); c.fill(); }
    if(g.art === 'bumerang'){ c.rotate(zeit*18); const r = g.r; c.lineCap = c.lineJoin = 'round'; for(const [f, b] of [['#0c1210',r*.62],['#c98a4b',r*.44],['#f0c890',r*.13]]){ c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(-r*.7,r*.5); c.lineTo(0,-r*.5); c.lineTo(r*.7,r*.5); c.stroke(); } }
    if(g.art === 'welle'){ c.rotate(g.a); c.globalAlpha = Math.min(1, g.t*2.5); for(const [x, f, b] of [[-26,'#2b7f9d88',34],[-6,'#4fb4cf',22],[8,'#e4fbff',8]]){ c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(x-46, -g.r); c.quadraticCurveTo(x+30, 0, x-46, g.r); c.stroke(); } }
    c.restore(); }
  for(const f of R.fallend){ const k = f.t/f.t0, x = f.x+k*180, y = f.y-k*520, r = f.r*.3; glanz(x, y, r*4, '#ff6a1f', .9); c.strokeStyle = '#ff8a4a88'; c.lineWidth = r*1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x+50, y-140); c.stroke(); ellipse(x, y, r, r, '#4a2a22'); ellipse(x-r*.25, y+r*.2, r*.7, r*.65, '#ff7a35'); ellipse(x-r*.3, y+r*.3, r*.35, r*.3, '#ffe08a'); }
}
function wolfBild(o){
  const h = o.rennt ? Math.abs(Math.sin(o.ph*14))*7 : 0; ellipse(o.x+4, o.y+4, 24, 8, '#0006'); c.save(); c.translate(o.x, o.y-h); c.scale(o.dir*.56, .56);
  form(c, 'M-34 -34 Q-60 -52 -68 -34 Q-52 -30 -36 -20Z', '#8fe0cc', '#4a9a8a', null, 3, 3);
  form(c, 'M-26 -12 L-30 4 L-20 4 L-14 -12Z M12 -12 L14 4 L24 4 L24 -14Z', '#5fb0a0', '#3b7d72', null, 3, 3);
  form(c, 'M-38 -34 Q-14 -48 20 -40 L30 -64 L38 -50 L48 -58 L48 -44 L66 -34 L62 -26 L44 -24 Q34 -8 14 -8 L-24 -8 Q-42 -14 -38 -34Z', '#9fecd8', '#559f90', '#e4fff6', 5, 5);
  auge(c, 46, -40, 3.4, '#12302a'); c.restore();
}
function aura(r){
  const g = c.createRadialGradient(P.x, P.y, r*.15, P.x, P.y, r); g.addColorStop(0,'#ff7a3500'); g.addColorStop(.7,'#ff6a3d44'); g.addColorStop(1,'#ff4a1f88'); c.fillStyle = g; c.beginPath(); c.arc(P.x, P.y, r, 0, 7); c.fill();
  const n = Math.min(44, Math.round(r/6)); for(let i=0;i<n;i++){ const a = i/n*6.283+zeit*.7, k = (Math.sin(i*7.3+zeit*8)+1)/2, x = P.x+Math.cos(a)*r*(.95-.06*k), y = P.y+Math.sin(a)*r*(.95-.06*k), l = 14+k*20; c.fillStyle = i%3 ? '#ff6a3d' : '#ffc24a'; c.beginPath(); c.moveTo(x-7, y); c.quadraticCurveTo(x-5, y-l*.5, x+2, y-l); c.quadraticCurveTo(x+8, y-l*.4, x+7, y); c.quadraticCurveTo(x, y+7, x-7, y); c.fill(); }
}
