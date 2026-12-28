'use strict';
// Zeichnet alle Figuren einmal vor und legt sie als kleine Leinwände ab. Licht kommt von links oben.

const BILD = {};
function leinwand(b, h){ const c = document.createElement('canvas'); c.width = b; c.height = h; return c; }

// Form mit Grundfarbe, Schattenseite und heller Kante
function form(c, pfad, grund, schatten, licht, vx = 7, vy = 6){
  const p = typeof pfad === 'string' ? new Path2D(pfad) : pfad;
  c.save(); c.fillStyle = schatten; c.fill(p); c.clip(p);
  c.translate(-vx, -vy); c.fillStyle = grund; c.fill(p); c.translate(vx, vy);
  if(licht){ c.translate(2.5, 2.5); c.strokeStyle = licht; c.lineWidth = 3; c.stroke(p); }
  c.restore();
  c.strokeStyle = '#0c1210'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(p);
}
function kreisPfad(x, y, r, ry = r){ const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, 7); return p; }
function auge(c, x, y, r, f){ c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

// Alle Figuren passen in ein Feld von 100 x 100, Füße bei y = 92
const MALER = {
  schleim(c, f){
    const h = f ? 6 : 0;
    form(c, `M8 ${88} Q6 ${44+h} 34 ${36+h} Q52 ${22+h} 70 ${38+h} Q96 ${48+h} 92 88 Q50 100 8 88Z`, '#79b64a', '#4a8238', '#b7e07a');
    auge(c, 38, 62+h, 8, '#f4f7e2'); auge(c, 63, 62+h, 8, '#f4f7e2'); auge(c, 40, 64+h, 4, '#142016'); auge(c, 61, 64+h, 4, '#142016');
    c.fillStyle = '#e2f7b8'; c.beginPath(); c.ellipse(32, 47+h, 9, 5, -.5, 0, 7); c.fill();
  },
  maus(c, f){
    const y = f ? 22 : 66;
    form(c, `M50 50 Q26 ${y-14} 4 ${y} Q16 ${y+4} 17 ${y+14} Q29 ${y+6} 48 66Z`, '#7a4d74', '#52304f', '#a7739f');
    form(c, `M50 50 Q74 ${y-14} 96 ${y} Q84 ${y+4} 83 ${y+14} Q71 ${y+6} 52 66Z`, '#6a4166', '#472946', null);
    form(c, 'M34 38 L37 24 L46 34 L54 34 L63 24 L66 38 Q72 66 50 74 Q28 66 34 38Z', '#8c5a86', '#5d3959', '#bb86b3');
    auge(c, 43, 47, 5, '#ffd84f'); auge(c, 58, 47, 5, '#ffd84f');
    c.fillStyle = '#fff'; c.fillRect(45, 58, 3, 7); c.fillRect(53, 58, 3, 7);
  },
  skelett(c, f){
    const s = f ? 5 : -5;
    c.strokeStyle = '#0c1210'; c.lineCap = 'round';
    for(const [w, k] of [[12,'#0c1210'],[7,'#cfd2bd']]){ c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(42,74); c.lineTo(38+s,90); c.moveTo(58,74); c.lineTo(62-s,90); c.moveTo(34,56); c.lineTo(20,66+s); c.moveTo(66,56); c.lineTo(80,60-s); c.stroke(); }
    form(c, 'M33 50 L67 50 L62 78 L38 78Z', '#77433a', '#4c2a26', '#a5665a');
    c.strokeStyle = '#e6e8d6'; c.lineWidth = 3; for(const y of [57,64,71]){ c.beginPath(); c.moveTo(39,y); c.lineTo(61,y); c.stroke(); }
    form(c, `M78 ${64-s} L74 ${60-s} L92 ${22-s} L98 ${18-s} L97 ${27-s}Z`, '#c9d6d4', '#7f9694', '#fff');
    form(c, 'M27 28 Q28 6 50 6 Q72 6 73 28 Q73 40 64 43 L63 51 L37 51 L36 43 Q27 40 27 28Z', '#ecedde', '#b3b7a2', '#fff');
    auge(c, 41, 30, 7, '#1a1512'); auge(c, 60, 30, 7, '#1a1512'); auge(c, 42, 30, 2.6, '#ff6a3d'); auge(c, 59, 30, 2.6, '#ff6a3d');
    c.fillStyle = '#1a1512'; for(const x of [43,49,55]) c.fillRect(x, 43, 2.5, 7);
  },
  schuetze(c, f){
    form(c, 'M50 8 Q74 18 72 46 Q86 72 82 92 L18 92 Q14 72 28 46 Q26 18 50 8Z', '#3f6f84', '#274856', '#76acc0');
    form(c, 'M50 18 Q66 24 64 44 Q50 54 36 44 Q34 24 50 18Z', '#0d1518', '#0d1518', null);
    auge(c, 44, 36, 4, '#9af0ff'); auge(c, 57, 36, 4, '#9af0ff');
    const r = f ? 11 : 9; auge(c, 78, 58, r+5, '#9af0ff55'); auge(c, 78, 58, r, '#9af0ff'); auge(c, 75, 55, r/2.4, '#fff');
  },
  brocken(c, f){
    const s = f ? 3 : 0;
    form(c, `M4 ${50+s} L20 ${40+s} L28 ${64+s} L18 ${84-s} L4 ${76+s}Z`, '#7f8a80', '#566057', '#b1bbb0');
    form(c, `M96 ${50-s} L80 ${40-s} L72 ${64-s} L82 ${84-s} L96 ${76-s}Z`, '#717c73', '#4b554d', null);
    form(c, 'M24 30 L40 12 L64 14 L80 32 L82 66 L70 92 L30 92 L18 66Z', '#8d998e', '#5e6960', '#c0cabf');
    c.strokeStyle = '#414b43'; c.lineWidth = 3; c.beginPath(); c.moveTo(60,58); c.lineTo(68,68); c.lineTo(62,78); c.moveTo(34,70); c.lineTo(42,78); c.stroke();
    c.fillStyle = '#ffb640'; c.fillRect(33, 38, 12, 7); c.fillRect(55, 38, 12, 7); c.fillStyle = '#6fa04e'; c.beginPath(); c.ellipse(44, 15, 14, 6, .1, 0, 7); c.fill();
  },
  zuender(c, f){
    form(c, kreisPfad(50, 60, 31), '#a83b2b', '#6b2019', '#ec7a5c');
    form(c, 'M42 34 L44 22 L56 22 L58 34Z', '#4a4a48', '#2c2c2b', '#888');
    c.strokeStyle = '#d9c79b'; c.lineWidth = 4; c.beginPath(); c.moveTo(50,22); c.quadraticCurveTo(54,8,68,10); c.stroke();
    auge(c, 70, 10, f ? 9 : 6, '#ffb640'); auge(c, 70, 10, 3, '#fff6d0');
    auge(c, 39, 56, 7, '#fff1c9'); auge(c, 61, 56, 7, '#fff1c9'); auge(c, 41, 58, 3.4, '#1a0b08'); auge(c, 59, 58, 3.4, '#1a0b08');
    c.strokeStyle = '#1a0b08'; c.lineWidth = 4; c.beginPath(); c.moveTo(38,75); c.lineTo(45,70); c.lineTo(52,76); c.lineTo(61,70); c.stroke();
  },
  schild(c, f){
    const s = f ? 4 : -4; c.lineCap = 'round'; for(const [w, k] of [[14,'#0c1210'],[8,'#5c6b7e']]){ c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(40,74); c.lineTo(36+s,90); c.moveTo(60,74); c.lineTo(64-s,90); c.stroke(); }
    form(c, 'M26 46 Q50 36 74 46 L70 82 L30 82Z', '#6f84a0', '#43536a', '#b4c8e0');
    form(c, 'M30 34 Q30 8 50 8 Q70 8 70 34 L66 46 L34 46Z', '#8aa0b8', '#526478', '#d8e6f5'); form(c, 'M46 10 Q50 -8 66 -2 Q58 4 54 12Z', '#c8402f', '#7f2219', null, 3, 3);
    c.fillStyle = '#10161c'; c.fillRect(35, 26, 30, 7); c.fillRect(47, 26, 6, 18); auge(c, 42, 29.5, 2.6, '#ffb640'); auge(c, 58, 29.5, 2.6, '#ffb640');
  },
  spinne(c, f){
    const s = f ? 5 : -5; c.lineCap = c.lineJoin = 'round'; for(const [w, k] of [[9,'#0c1210'],[4.5,'#7a6593']]){ c.lineWidth = w; c.strokeStyle = k; c.beginPath(); for(let i=0;i<4;i++) for(const d of [-1,1]){ const z = i%2 ? s : -s; c.moveTo(50+d*16, 60+i*3); c.lineTo(50+d*(34+i*2), 38+i*13+z); c.lineTo(50+d*(42+i*2), 64+i*9+z); } c.stroke(); }
    form(c, kreisPfad(50, 50, 24, 22), '#5a4a6e', '#382c47', '#9a86b5'); form(c, 'M50 34 L57 46 L50 58 L43 46Z', '#e2503c', '#8d2a1e', null, 3, 3); form(c, kreisPfad(50, 74, 16, 13), '#6b5982', '#43354f', '#a896c0');
    for(const [x, y, r] of [[43,73,4],[57,73,4],[47,67,2.4],[53,67,2.4]]) auge(c, x, y, r, '#ff7a6a'); c.fillStyle = '#f0ead8'; c.fillRect(45,83,3,6); c.fillRect(52,83,3,6);
  },
  springer(c, f){
    const h = f ? 5 : 0; form(c, `M8 90 Q2 62 22 ${58+h} L34 90Z`, '#b07c22', '#6e4a10', null); form(c, `M92 90 Q98 62 78 ${58+h} L66 90Z`, '#9c6c1c', '#5f400c', null);
    form(c, `M18 ${70+h} Q18 ${38+h} 50 ${36+h} Q82 ${38+h} 82 ${70+h} Q74 92 50 92 Q26 92 18 ${70+h}Z`, '#d8a13a', '#94661a', '#f7d98a');
    form(c, kreisPfad(33, 38+h, 11), '#d8a13a', '#94661a', '#f7d98a', 3, 3); form(c, kreisPfad(67, 38+h, 11), '#d8a13a', '#94661a', '#f7d98a', 3, 3);
    auge(c, 33, 38+h, 6.5, '#fff6d8'); auge(c, 67, 38+h, 6.5, '#fff6d8'); c.fillStyle = '#1a1208'; c.fillRect(28, 36+h, 10, 4); c.fillRect(62, 36+h, 10, 4);
    c.strokeStyle = '#3c2808'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(32,68+h); c.quadraticCurveTo(50,80+h,68,68+h); c.stroke();
  },
  heiler(c, f){
    form(c, 'M50 12 Q74 22 72 50 Q86 74 80 92 L20 92 Q14 74 28 50 Q26 22 50 12Z', '#3c8a5c', '#235338', '#86d8a4'); form(c, 'M36 26 Q50 16 64 26 L60 50 L50 60 L40 50Z', '#e8dcb8', '#b09c6c', '#fff');
    auge(c, 44, 36, 4, '#1a2a1e'); auge(c, 56, 36, 4, '#1a2a1e'); auge(c, 44, 36, 1.8, '#6affa0'); auge(c, 56, 36, 1.8, '#6affa0'); c.strokeStyle = '#c8402f'; c.lineWidth = 3; c.beginPath(); c.moveTo(38,44); c.lineTo(46,47); c.moveTo(62,44); c.lineTo(54,47); c.stroke();
    form(c, 'M30 24 L18 4 L34 12Z M70 24 L82 4 L66 12Z', '#c9b98a', '#8a7a4c', null, 3, 3); form(c, 'M83 92 L80 92 L82 28 L87 28Z', '#7a5230', '#4a3018', null, 2, 2); auge(c, 85, 22, f ? 12 : 10, '#4fe08a88'); auge(c, 85, 22, 7, '#c8ffdc');
  },
  rufer(c, f){
    form(c, 'M50 4 Q78 16 74 48 Q90 74 86 94 L70 86 L60 94 L50 86 L40 94 L30 86 L14 94 Q10 74 26 48 Q22 16 50 4Z', '#4f2f66', '#2c1839', '#9a6cc0');
    form(c, 'M34 32 Q34 16 50 16 Q66 16 66 32 Q66 42 60 44 L58 50 L42 50 L40 44 Q34 42 34 32Z', '#e4dfcc', '#a8a18a', '#fff', 4, 4); auge(c, 43, 32, 5, '#1a1020'); auge(c, 57, 32, 5, '#1a1020'); auge(c, 43, 32, 2.4, '#c78bff'); auge(c, 57, 32, 2.4, '#c78bff');
    c.fillStyle = '#1a1020'; for(const x of [45,50,55]) c.fillRect(x, 43, 2, 6); const r = f ? 8 : 6; for(const x of [14,86]){ auge(c, x, 60, r+5, '#b46cff66'); auge(c, x, 60, r, '#dcb8ff'); }
  },
  boss1(c, f){ // Knochenkönig
    form(c, 'M22 44 L78 44 Q94 70 90 94 L10 94 Q6 70 22 44Z', '#6d2f4a', '#431a2e', '#a35d7c');
    form(c, 'M36 46 L64 46 L60 94 L40 94Z', '#d9dcc8', '#a5a992', null);
    c.strokeStyle = '#5a5d4c'; c.lineWidth = 3; for(const y of [56,65,74,83]){ c.beginPath(); c.moveTo(41,y); c.lineTo(59,y); c.stroke(); }
    form(c, 'M27 30 Q27 13 50 13 Q73 13 73 30 Q73 42 64 45 L62 54 L38 54 L36 45 Q27 42 27 30Z', '#f0f1e2', '#b8bca6', '#fff');
    form(c, 'M26 17 L24 -1 L36 8 L50 -5 L64 8 L76 -1 L74 17Z', '#f4c752', '#b9812a', '#ffeaa0');
    auge(c, 40, 32, 7.5, '#1a1512'); auge(c, 61, 32, 7.5, '#1a1512'); auge(c, 41, 32, 3.4, f?'#ff6a3d':'#ffb640'); auge(c, 60, 32, 3.4, f?'#ff6a3d':'#ffb640');
    c.fillStyle = '#1a1512'; for(const x of [42,48,54]) c.fillRect(x, 46, 2.5, 7);
    form(c, 'M84 92 L80 90 L86 30 L92 18 L96 31Z', '#c9d6d4', '#7f9694', '#fff'); form(c, 'M76 72 L98 74 L97 80 L75 78Z', '#f4c752', '#b9812a', null);
  },
  boss2(c, f){ // Gletscherherz
    form(c, 'M50 -2 L66 24 L60 44 L40 44 L34 24Z', '#c8f3fb', '#6fb9cc', '#fff');
    form(c, 'M6 30 L26 34 L36 60 L18 72Z', '#9fdcea', '#4f98ad', '#e9fdff'); form(c, 'M94 30 L74 34 L64 60 L82 72Z', '#82c8d9', '#3f8398', null);
    form(c, 'M24 40 L50 26 L76 40 L82 70 L64 94 L36 94 L18 70Z', '#8ed2e2', '#468ea3', '#e3fbff');
    form(c, 'M50 46 L64 60 L50 82 L36 60Z', f?'#ff5d7c':'#e0385e', '#8d1c3b', '#ffc0cd');
    c.fillStyle = '#0d2a33'; c.beginPath(); c.moveTo(34,36); c.lineTo(46,42); c.lineTo(36,45); c.moveTo(66,36); c.lineTo(54,42); c.lineTo(64,45); c.fill();
  },
  boss3(c, f){ // Aschefürst
    form(c, 'M18 40 Q8 20 16 2 Q24 18 38 20 L62 20 Q76 18 84 2 Q92 20 82 40Z', '#4a3a36', '#2a201e', '#8a716a');
    form(c, 'M22 36 Q50 22 78 36 L90 94 L10 94Z', '#3a2b29', '#211716', '#77564f');
    form(c, 'M34 50 L50 42 L66 50 L70 94 L30 94Z', '#ff7a35', '#c23a16', '#ffd07a');
    c.strokeStyle = '#3a1510'; c.lineWidth = 4; c.beginPath(); c.moveTo(50,46); c.lineTo(46,62); c.lineTo(55,74); c.lineTo(48,92); c.stroke();
    form(c, 'M32 20 Q50 8 68 20 L66 42 L50 50 L34 42Z', '#524039', '#2f2421', '#94776d');
    c.fillStyle = f?'#fff0a0':'#ffc24a'; c.beginPath(); c.moveTo(36,28); c.lineTo(48,34); c.lineTo(38,37); c.moveTo(64,28); c.lineTo(52,34); c.lineTo(62,37); c.fill();
  }
};
for(const n in MALER) BILD[n] = [0,1].map(f => {
  const c = leinwand(220, 220), g = c.getContext('2d'); g.scale(2, 2); g.translate(5, 9); MALER[n](g, f);
  const w = leinwand(220, 220), h = w.getContext('2d'); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-atop'; h.fillStyle = '#fff'; h.fillRect(0, 0, 220, 220);
  return { n:c, w };
});

// Held: wird live gezeichnet, damit Schal und Umhang mitschwingen
function maleHeld(c, x, y, zeit, laeuft, dir, schal){
  const h = laeuft ? Math.abs(Math.sin(zeit*11))*4 : Math.sin(zeit*2.5)*1.2, s = laeuft ? Math.sin(zeit*11)*5 : 0;
  c.fillStyle = '#0007'; c.beginPath(); c.ellipse(x+5, y+3, 21, 9, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y-h); c.scale(dir < 0 ? -.62 : .62, .62);
  c.fillStyle = '#1c1512'; c.beginPath(); c.ellipse(-10+s, h*1.6, 9, 6, 0, 0, 7); c.ellipse(11-s, h*1.6, 9, 6, 0, 0, 7); c.fill();
  form(c, `M0 -78 Q26 -66 24 -40 Q38 -14 ${30-s} 0 Q0 8 ${-32-s} 0 Q-36 -18 -24 -40 Q-26 -66 0 -78Z`, '#2f7f74', '#1a4f4a', '#7fd0c0');
  form(c, 'M3 -68 Q20 -62 19 -46 Q4 -36 -9 -46 Q-10 -62 3 -68Z', '#0e1716', '#0e1716', null);
  auge(c, 1, -53, 3.6, '#fff3c4'); auge(c, 12, -53, 3.6, '#fff3c4');
  form(c, `M-20 -40 Q2 -28 22 -39 L20 -29 Q0 -20 -21 -31Z`, '#ff6a3d', '#b8401c', '#ffb394', 3, 4);
  const w = Math.sin(zeit*9)*6; form(c, `M-18 -38 Q-38 ${-42+w} ${-50-(laeuft?12:0)} ${-30+w} L${-44-(laeuft?12:0)} ${-21+w} Q-32 ${-30+w} -18 -29Z`, '#ff6a3d', '#b8401c', null, 3, 4);
  c.restore();
}

// Kleine Zeichen für Karte und Leisten
const ZEICHEN = {
  wirbel:'<path d="M24 6a18 18 0 0 1 17 13l-9-2A12 12 0 0 0 20 12zM42 27a18 18 0 0 1-20 15l6-7a12 12 0 0 0 9-10zM9 36A18 18 0 0 1 11 11l3 9a12 12 0 0 0 3 13z" fill="#edf0df"/><circle cx="24" cy="24" r="4" fill="#7fd0c0"/>',
  feuer:'<path d="M25 3c3 9 14 13 14 26a15 15 0 0 1-30 0c0-7 4-10 6-16 3 2 4 5 4 8 4-4 7-10 6-18z" fill="#ff6a3d"/><path d="M24 23c2 5 7 7 7 13a7 7 0 0 1-14 0c0-5 5-7 7-13z" fill="#ffd97a"/>',
  frost:'<g stroke="#8fdcf0" stroke-width="4" stroke-linecap="round" fill="none"><path d="M24 5v38M7.500 14.500l33 19M40.500 14.500l-33 19"/><path d="M18 8l6 6 6-6M18 40l6-6 6 6"/></g>',
  blitz:'<path d="M29 2L9 27h12l-4 19 22-27H26z" fill="#ffe97a"/>',
  gift:'<path d="M6 32c0-9 9-7 12-13s5-13 11-9 0 10 6 13 9 5 7 12-10 8-19 8S6 41 6 32z" fill="#a8d84a"/><circle cx="19" cy="31" r="4" fill="#4d6b1c"/><circle cx="31" cy="34" r="3" fill="#4d6b1c"/><circle cx="28" cy="20" r="2.500" fill="#4d6b1c"/>',
  sterne:'<circle cx="24" cy="24" r="17" stroke="#8a7440" stroke-width="2.500" fill="none"/><path d="M24 1l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1zM10 26l3 5 5 1-4 4 1 6-5-3-5 3 1-6-4-4 5-1zM38 26l3 5 5 1-4 4 1 6-5-3-5 3 1-6-4-4 5-1z" fill="#f4c752"/>',
  pfeile:'<path d="M5 11l24 1-5-8 20 13-20 12 5-8-24-2zM3 31l16 1-4-6 15 9-15 9 4-6-16-1z" fill="#c9a6ff"/>',
  donner:'<path d="M17 2h13l-2 15 12 5v6H14z" fill="#b98a52"/><path d="M3 33h11l4 5 5-7 6 9 4-7h12v4H35l-6 9-6-9-5 7-6-7H3z" fill="#f4c752"/>',
  nova:'<circle cx="24" cy="24" r="19" stroke="#8fdcf0" stroke-width="4" fill="none"/><circle cx="24" cy="24" r="11" stroke="#e4fbff" stroke-width="2.500" fill="none"/><path d="M24 1l3 9h-6zM24 47l3-9h-6zM1 24l9-3v6zM47 24l-9-3v6z" fill="#e4fbff"/>',
  bumerang:'<path d="M6 40L22 8q3-4 6 0l15 32q-7 5-10 0L25 22 16 41q-5 4-10-1z" fill="#c98a4b"/><path d="M12 38L25 13l12 25" stroke="#f0c890" stroke-width="2.500" fill="none"/>',
  meteor:'<path d="M46 2L30 34 14 18z" fill="#ff8a4a"/><path d="M40 8L26 32 16 22z" fill="#ffe08a"/><circle cx="16" cy="32" r="13" fill="#7a4a3a"/><circle cx="12" cy="29" r="3.500" fill="#4a2a22"/><circle cx="20" cy="36" r="2.500" fill="#4a2a22"/>',
  loch:'<g fill="none" stroke-width="4" stroke-linecap="round"><path d="M24 4c14 0 20 10 18 20M44 28c-4 13-16 17-25 14M14 40C2 34 2 20 8 13" stroke="#c79bff"/><path d="M24 12c8 0 12 6 11 12M34 30c-4 6-12 6-16 3M13 27c-1-6 2-10 5-12" stroke="#7a4bd0"/></g><circle cx="24" cy="24" r="7" fill="#08040f" stroke="#e6c8ff" stroke-width="2"/>',
  strahl:'<path d="M12 36L46 2" stroke="#ffe97a" stroke-width="9" stroke-linecap="round"/><path d="M12 36L46 2" stroke="#fffdf0" stroke-width="3"/><circle cx="12" cy="36" r="9" fill="#f4c752"/><circle cx="12" cy="36" r="4.500" fill="#fffdf0"/>',
  wolf:'<path d="M6 4l11 10h14L42 4l-1 21-8 9-5 11h-8l-5-11-8-9z" fill="#9fecd8"/><path d="M24 14v31h4l5-11 8-9 1-21-11 10z" fill="#559f90"/><path d="M13 23l7 3-6 2zM35 23l-7 3 6 2zM21 38h6l-3 4z" fill="#12302a"/>',
  minen:'<path d="M24 3v42M3 24h42M9 9l30 30M39 9L9 39" stroke="#8b8f86" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="14" fill="#4a4a48"/><circle cx="20" cy="20" r="7" fill="#77766f"/><circle cx="24" cy="24" r="4.500" fill="#ff6a3d"/>',
  atem:'<path d="M2 16l14-8 4 6 8 2-2 8-10 3-12-3z" fill="#a83b2b"/><circle cx="15" cy="15" r="2" fill="#ffe08a"/><path d="M22 26c10-4 16-14 25-14-4 5-2 7 0 9-5 1-5 4-1 8-6 0-8 3-6 9-7-2-14-4-18-12z" fill="#ff8a3d"/><path d="M24 26c7-2 11-6 16-7-3 4-3 7-1 12-6-1-11-1-15-5z" fill="#ffe08a"/>',
  gewitter:'<path d="M12 24a9 9 0 0 1 1-18 12 12 0 0 1 22 2 8 8 0 0 1 1 16z" fill="#a9b8c4"/><path d="M18 22l-7 13h6l-3 12 13-17h-7l4-8zM33 23l-5 9h5l-2 9 9-13h-5l3-5z" fill="#ffe97a"/>',
  zeit:'<path d="M9 3h30v5H9zM9 40h30v5H9z" fill="#c98a4b"/><path d="M13 9h22c0 9-7 11-7 15s7 6 7 15H13c0-9 7-11 7-15s-7-6-7-15z" fill="#e6c8ff"/><path d="M17 38c1-6 5-7 7-9 2 2 6 3 7 9zM19 17h10l-5 6z" fill="#8a5bc0"/>',
  schatten:'<path d="M32 4q10 5 9 18l4 21H22l3-21Q23 9 32 4z" fill="#4a2f6e"/><path d="M17 5q10 5 9 17l5 22H3l5-22Q7 10 17 5z" fill="#9b6fd6"/><path d="M12 17l5 2-4 2zM22 17l-5 2 4 2z" fill="#fff"/>',
  flut:'<path d="M2 40C2 20 14 6 30 8c9 1 14 8 13 15-3-6-11-7-14-2-4 7 3 16 17 16v5H2z" fill="#4fb4cf"/><path d="M8 38C9 23 18 12 30 13c-9 3-12 15-3 25z" fill="#e4fbff"/>',
  kampf:'<path d="M8 6l20 22-4 4L6 12zM40 6L20 28l4 4 18-20z" fill="#dfe6dc"/><path d="M8 34l6-6 6 6-8 8zM40 34l-6-6-6 6 8 8z" fill="#ff6a3d"/>',
  frage:'<path d="M4 9c8-3 14-2 20 2 6-4 12-5 20-2v29c-8-3-14-2-20 2-6-4-12-5-20-2z" fill="#f1eddb"/><path d="M24 11v29" stroke="#7a5b3c" stroke-width="3"/><path d="M9 17h10M9 24h10M29 17h10M29 24h10" stroke="#7a5b3c" stroke-width="2.500"/>',
  boss:'<path d="M7 16L4 3l10 7L24 1l10 9 10-7-3 13z" fill="#f4c752"/><path d="M9 28c0-8 6-11 15-11s15 3 15 11c0 6-3 8-6 9l-1 8H16l-1-8c-3-1-6-3-6-9z" fill="#edf0df"/><circle cx="18" cy="29" r="4" fill="#d8402f"/><circle cx="30" cy="29" r="4" fill="#d8402f"/>',
  truhe:'<path d="M5 22C5 10 12 8 24 8s19 2 19 14z" fill="#a5683a"/><path d="M5 24h38v17H5z" fill="#83502b"/><path d="M20 20h8v10h-8z" fill="#f4c752"/>',
  schatz:'<path d="M12 8h24l9 12-21 24L3 20z" fill="#ff8d5c"/><path d="M12 8l5 12 7 24 7-24 5-12M3 20h42" stroke="#7d2c12" stroke-width="2.500" fill="none"/>'
};
const zeichen = n => `<svg viewBox="0 0 48 48" aria-hidden="true">${ZEICHEN[n]}</svg>`;

const SLOTPFAD = {
  waffe:'M41 4l3 3-22 26 4 4-4 4-5-5-8 8-5-5 8-8-5-5 4-4 4 4z', helm:'M8 28C8 12 15 5 24 5s16 7 16 23v12H29V28H19v12H8z', schultern:'M22 14v22l-10 2C4 34 4 18 14 11zM26 14v22l10 2c8-4 8-20-2-27z', brust:'M13 6l6 5h10l6-5 8 8-6 8v20H11V22l-6-8z',
  arme:'M14 44V26L8 17l4-3 5 6V6h5v13h2V4h5v15h2V7h5v13h2v-7h4v14l-6 9v8z', beine:'M12 4h24l3 40H27l-3-24-3 24H9z', fuesse:'M14 4h13v22l14 8v9H12z', amulett:'M9 4c0 14 6 20 12 23a9 9 0 1 0 6 0C33 24 39 18 39 4h-4c0 11-5 17-11 20C18 21 13 15 13 4z',
  ohrring:'M14 4c6 0 9 8 3 11v5l6 9-8 13-8-13 6-9v-5h4c2-2 1-7-3-7zM35 4c6 0 9 8 3 11v5l6 9-8 13-8-13 6-9v-5h4c2-2 1-7-3-7z', ring:'M18 4h12l5 7-6 6a14 14 0 1 1-10 0l-6-6zM24 21a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'
};
const slotBild = s => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${SLOTPFAD[s]}" fill="var(--f,#6d8276)" fill-rule="evenodd"/></svg>`;
const ICON = {};
for(const n in ZEICHEN){ ICON[n] = new Image(); ICON[n].src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 48 48">${ZEICHEN[n]}</svg>`); }
