// Etapele de după intrare: oglindă, ecuson, târg, scaun, caiet, vot, arestare.
const HAIR = ['#2b1b10', '#4a3020', '#7a4b2a', '#a0522d', '#b5803a', '#d9b36a'];
const COAT = ['#8b5a2b', '#6b8e4e', '#a33b2c', '#4a6a8a', '#c98a2b', '#7a4b7a', '#555555', '#d9c9a0', '#2f4a35', '#e8923a', '#b5651d', '#3e7c8c', '#9c2f5a', '#d4b106', '#1e1e1e', '#7f8c5a'];
const look = { gen: 'b', par: 0, coafura: 0, culoare: 0, haina: 0 };
let me = null, S = null, role = null, opts = null, fr = null, seat = null, nr = '', gazda = false;
scene.add(cam);

function person(a, name) {
  const g = new T.Group(), h = typeof a.par === 'number' ? HAIR[a.par] : a.par, c = COAT[a.culoare];
  box(0.5, 0.65, 0.28, c, 0, 1.05, 0, g); box(a.gen === 'f' ? 0.7 : 0.4, 0.72, a.gen === 'f' ? 0.45 : 0.24, a.gen === 'f' ? c : '#2a2420', 0, 0.36, 0, g);
  box(0.32, 0.34, 0.3, '#e0b48a', 0, 1.57, 0, g); box(0.36, 0.1, 0.34, h, 0, 1.76, 0, g);
  if (a.gen === 'f' || a.coafura === 1) box(0.38, a.coafura === 2 ? 0.2 : 0.5, 0.1, h, 0, 1.55, -0.18, g);
  if (a.coafura === 2) mesh(new T.SphereGeometry(0.13, 8, 6), h, 0, 1.82, -0.15, g);
  if (a.haina === 1) { box(0.5, 0.04, 0.5, '#111111', 0, 1.82, 0, g); box(0.3, 0.3, 0.3, '#111111', 0, 1.98, 0, g); }
  if (a.haina === 2) box(0.54, 0.4, 0.32, '#3a2a1c', 0, 0.9, 0, g);
  if (name) sign(name, 0.3, 0.12, 0, 1.2, 0.17, 0, g);
  return g;
}

// Oglinda: a doua cameră filmează personajul, iar imaginea apare răsturnată în ramă.
const rt = new T.WebGLRenderTarget(384, 640), mcam = new T.PerspectiveCamera(42, 0.6, 0.1, 6);
mcam.position.set(0, -38.8, 2.8);
const room = new T.Group(); room.position.y = -40; scene.add(room); box(4, 4, 0.1, 0xbfa47a, 0, 1.5, -1, room);
const rl = new T.PointLight(0xfff0d0, 0.5, 6); rl.position.set(1, 2, 2); room.add(rl);
let model = null;
const redraw = () => { if (model) room.remove(model); model = person(look); room.add(model); };
box(1.14, 1.84, 0.05, 0x5a3a20, 12.3, 1.45, -0.53);
const glass = new T.Mesh(new T.PlaneGeometry(1, 1.7), new T.MeshBasicMaterial({ map: rt.texture }));
glass.position.set(12.3, 1.45, -0.49); glass.scale.x = -1; glass.material.side = T.DoubleSide; scene.add(glass);
function mirrorRender() { if (model && cam.position.x > 10 && cam.position.x < 14) { ren.setRenderTarget(rt); ren.render(scene, mcam); ren.setRenderTarget(null); } requestAnimationFrame(mirrorRender); }
mirrorRender();

// Obiectele de pe raft
box(1.6, 0.06, 0.3, 0x4a2c18, 12.3, 0.5, -0.42);
[['Sex', 'gen'], ['Culoare păr', 'par'], ['Coafură', 'coafura'], ['Culoare haine', 'culoare'], ['Veșmânt', 'haina']].forEach(([t, k], i) => {
  use(sign(t, 0.3, 0.16, 11.66 + i * 0.32, 0.63, -0.35, 0), t, () => {
    if (k === 'gen') look.gen = look.gen === 'b' ? 'f' : 'b'; else look[k] = (look[k] + 1) % { par: 6, coafura: 3, culoare: 16, haina: 3 }[k];
    redraw(); sound(800, 0.08);
  });
});

// Ecusonul: se scrie de la tastatură direct pe hârtie
const inp = document.createElement('input'); inp.maxLength = 16; inp.style.cssText = 'position:fixed;opacity:0;top:0;left:0;width:1px'; document.body.appendChild(inp);
const badge = sign('Ecuson\n. . . . .', 0.55, 0.28, 13.3, 1.3, -0.5, 0), pana = sign('Prinde\nîn piept', 0.3, 0.2, 13.3, 1, -0.5, 0);
inp.oninput = () => badge.set('Ecuson\n' + inp.value);
use(badge, 'Scrie numele', () => inp.focus());
use(pana, 'Prinde ecusonul în piept', () => {
  const nume = inp.value.trim();
  if (!nume) return say('Ecusonul e încă gol.');
  inp.blur(); busy = true;
  socket.emit('intra', { nume, cod: nr, ...look }, async (r) => {
    if (!r.ok) { busy = false; return say(r.eroare); }
    const a = badge.position.clone();
    await tween(1.2, (k) => { badge.position.lerpVectors(a, new T.Vector3(cam.position.x, 1.25, cam.position.z - 0.25), ease(k)); badge.scale.setScalar(1 - 0.6 * k); });
    badge.visible = false; await walk([12, 1], [8, 1]);
    await tween(1, (k) => { $('ochi').style.opacity = k; });
    cam.position.set(40, 1.65, 8); yaw = 0; pitch = -0.1;
    await tween(1, (k) => { $('ochi').style.opacity = 1 - k; });
    busy = false; say('Ești în târg. Atinge un scaun liber.');
  });
});
window.inRoom = (cod) => { nr = cod; redraw(); say('Privește-te în oglindă, apoi scrie-ți numele pe ecuson.'); };

// Târgul, scena, scaunele, închisoarea
box(30, 0.1, 30, 0x9a8b72, 40, -0.06, 0); box(8, 0.3, 3, 0x6b4428, 40, 0.15, -7);
for (let i = -3; i <= 3; i++) box(3, 4 + (i & 1), 3, 0xcbb894, 40 + i * 4, 2, -13);
const chair = (x, z, y) => { const g = new T.Group(); g.position.set(x, y, z); scene.add(g); box(0.5, 0.08, 0.5, '#5a3a20', 0, 0.5, 0, g); box(0.5, 0.6, 0.08, '#5a3a20', 0, 0.8, 0.22, g); return g; };
const seats = [], stageX = (i) => 37 + i * 0.85;
for (let i = 0; i < 25; i++) {
  const x = 37 + (i % 5) * 1.5, z = -2 + Math.floor(i / 5) * 1.5; seats.push([x, z]);
  chair(x, z, 0).children.forEach((m) => use(m, 'Așază-te', () => {
    if (seat !== null || !me) return;
    socket.emit('aseaza', i, async (r) => {
      if (!r.ok) return say('Scaunul e ocupat.');
      seat = i; busy = true; await walk([x, z]); await tween(0.8, (k) => { cam.position.y = 1.65 - 0.45 * ease(k); });
      yaw = 0; busy = false; say('Așteaptă să înceapă adunarea.');
    });
  }));
}
for (let i = 0; i < 8; i++) chair(stageX(i), -7, 0.3);
for (let x = 50; x <= 53; x += 0.25) box(0.05, 2.6, 0.05, '#222222', x, 1.3, 0);
sign('Închisoarea', 1.6, 0.4, 51.5, 3, 0, 0);

// Ceilalți jucători (vizibili pentru toți)
const others = new Map();
function place() {
  let j = 0;
  S.jucatori.forEach((p) => {
    const scena = p.j ? j++ : -1;
    let g = others.get(p.id);
    if (!g) { g = person({ gen: p.gen, par: p.par, culoare: p.culoare, coafura: p.coafura, haina: p.haina }, p.j ? p.nume + '\n' + p.j : p.nume); g.userData.j = p.j; scene.add(g); others.set(p.id, g); }
    else if (g.userData.j !== p.j) { scene.remove(g); others.delete(p.id); return; }
    if (g.userData.dus) return;
    if (p.elim) g.position.set(51.5, 0, -1); else if (scena >= 0) g.position.set(stageX(scena), 0.3, -7);
    else if (p.loc !== null) g.position.set(seats[p.loc][0], 0, seats[p.loc][1]); else g.position.set(34, 0, 6);
    g.rotation.y = scena >= 0 ? 0 : Math.PI; g.visible = p.id !== me;
  });
}

// Caietul și creionul
const cv = document.createElement('canvas'); cv.width = 768; cv.height = 1024; const g2 = cv.getContext('2d');
const tex = new T.CanvasTexture(cv), book = new T.Mesh(new T.PlaneGeometry(0.42, 0.56), new T.MeshBasicMaterial({ map: tex, depthTest: false }));
book.position.set(0, -0.02, -0.55); book.renderOrder = 9; book.visible = false; cam.add(book);
const icon = sign('Caiet', 0.1, 0.06, 0, -0.3, -0.55, 0, cam); icon.visible = false;
let zones = [], y = 0, mark = null;
function write(t, size) {
  g2.font = size + 'px "Segoe Script", cursive'; let x = 60;
  String(t).split(/(\*[^*]+\*|\s+)/).filter(Boolean).forEach((w) => {
    const kw = w[0] === '*', s = kw ? w.slice(1, -1) : w, wd = g2.measureText(s).width;
    if (x + wd > 710 && s.trim()) { x = 60; y += size * 1.3; }
    g2.filter = kw && role.nivel === 'sarac' ? 'blur(6px)' : 'none'; g2.fillStyle = '#2a1c10'; g2.fillText(s, x, y);
    if (kw && role.nivel === 'bogat') g2.fillRect(x, y + 5, wd, 2);
    x += wd;
  });
  g2.filter = 'none'; y += size * 1.5;
}
function option(label, key, size, fn) {
  const top = y - size; write('☐ ' + label, size); zones.push({ top, bottom: y - size, key, fn });
  if (mark === key) { g2.fillStyle = '#444'; g2.font = '50px serif'; g2.fillText('✗', 55, top + size); }
}
function page() {
  if (!role) return;
  g2.fillStyle = '#e8dcb8'; g2.fillRect(0, 0, 768, 1024); zones = []; y = 70;
  const f = S.faza, jun = role.rol === 'junimist';
  write(role.name || role.nume, 40); write(jun ? 'Junimist' : 'Cetățean: ' + role.statut, 28);
  if (f === 'identitate') { write(jun ? role.bio : role.ocupatie + ', ' + role.educatie, 28); write(jun ? 'Alege un text: al tău sau al altuia.' : 'Ascultă și hotărăște cine minte.', 28); }
  if (f === 'alegere' && opts) opts.forEach((o) => option(o.text + ' (' + o.autor + ')', o.id, 21, () => socket.emit('alege', o.id, (r) => { if (!r.ok) { mark = null; say(r.eroare || 'Nu se poate.'); page(); } })));
  if (f === 'prezentare' && fr) {
    write('Prezintă ' + S.prezentator.nume, 30); write(fr.text, 30);
    if (!fr.propriu && !jun) [['adevar', 'Spune adevărul'], ['furat', 'A furat textul']].forEach(([v, l]) => option(l, v, 32, () => socket.emit('voteaza', v)));
  }
  if (f === 'verdict') { const r = S.rezultat; write(r.junimist + (r.minciuna ? ' a mințit.' : ' a spus adevărul.'), 34); write('Autor: ' + r.autor, 28); write('DA ' + r.adevar + ' / NU ' + r.furat, 28); write(r.eliminat ? 'La închisoare!' : 'Rămâne liber.', 34); }
  if (f === 'final') S.final.clasament.forEach((c) => write(c.nume + ': ' + c.scor, 28));
  tex.needsUpdate = true;
}
const open = (v) => { book.visible = v; icon.visible = !v && !!role; if (v) { page(); sound(300, 0.2); } };
use(icon, 'Deschide caietul', () => open(true));
use(book, 'Bifează cu creionul; atinge marginea de sus ca să închizi', () => {
  const uv = ray.intersectObject(book)[0].uv, py = (1 - uv.y) * 1024;
  if (py < 60) return open(false);
  const z = zones.find((q) => py >= q.top && py <= q.bottom);
  if (!z || mark) return;
  mark = z.key; sound(2400, 0.4, 'sawtooth');
  tween(0.6, (k) => { g2.strokeStyle = '#444'; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(55, z.top + 5); g2.lineTo(55 + 40 * k, z.top + 5 + 40 * k); g2.stroke(); tex.needsUpdate = true; }).then(() => { page(); z.fn(); });
});

// NPC-ul aduce caietul
const npc = person({ gen: 'b', par: '#444444', culoare: 14, coafura: 0, haina: 1 }); npc.position.set(34, 0, -4); scene.add(npc);
const gift = box(0.3, 0.04, 0.4, '#6a2118', 0, 1.1, 0.35, npc); gift.visible = false;
async function move(o, x, z, sec) { const a = o.position.clone(); o.rotation.y = Math.atan2(x - a.x, z - a.z); await tween(sec, (k) => o.position.set(a.x + (x - a.x) * k, a.y, a.z + (z - a.z) * k)); }
use(gift, 'Ia caietul', () => { gift.visible = false; open(true); });
socket.on('identitate', async (d) => {
  const nou = !role; role = d; if (!nou) return;
  if (d.rol === 'junimist' && S) { const i = S.jucatori.filter((p) => p.j).findIndex((p) => p.id === me); busy = true; await walk([stageX(i), -5], [stageX(i), -7]); cam.position.y = 1.5; yaw = Math.PI; busy = false; }
  await move(npc, cam.position.x + 0.3, cam.position.z + (d.rol === 'junimist' ? 1.3 : -1.3), 3); gift.visible = true; say('Ia caietul.');
});

// Arestarea: doi polițiști îl escortează pe cel condamnat
async function arrest(id) {
  const mine = id === me, g = others.get(id); if (!g) return; g.userData.dus = true;
  const cops = [-0.8, 0.8].map((d) => { const c = person({ gen: 'b', par: '#111111', culoare: 3, coafura: 0, haina: 1 }); c.position.set(46 + d, 0, 3); scene.add(c); return c; });
  const x = mine ? cam.position.x : g.position.x, z = mine ? cam.position.z : g.position.z;
  book.visible = false; await Promise.all(cops.map((c, i) => move(c, x + (i ? 0.8 : -0.8), z, 3)));
  busy = mine;
  await Promise.all([...cops.map((c, i) => move(c, 51.5 + (i ? 0.8 : -0.8), 0.8, 7)), mine ? walk([51.5, 0.8], [51.5, -1]) : move(g, 51.5, -1, 7)]);
  cops.forEach((c) => scene.remove(c)); g.userData.dus = false; busy = false;
}

// Starea de la server; gazda conduce cu clopoțelul de pe balcon
const bell = mesh(new T.ConeGeometry(0.14, 0.22, 10), '#c9a227', -1.6, 1.2, -5.5);
use(bell, 'Sună clopoțelul (conduci jocul)', () => { if (!gazda) return; sound(1200, 1); if (S.faza === 'lobby') socket.emit('porneste', null, (r) => { if (!r.ok) say(r.eroare); }); else socket.emit('urmator'); });
socket.on('sesiune', (s) => { gazda = s.host; if (!s.host) me = s.id; });
socket.on('optiuni', (o) => { opts = o; page(); });
socket.on('fragment', (f) => { fr = f; page(); });
socket.on('stare', (s) => {
  const old = S && S.faza + (S.prezentator && S.prezentator.id), now = s.faza + (s.prezentator && s.prezentator.id);
  S = s; if (gazda) return;
  if (old !== now) { mark = null; if (s.faza !== 'prezentare') fr = null; }
  place(); page();
  if (old !== now && role) { say('Caietul are o pagină nouă.'); if (!gift.visible) icon.visible = !book.visible; if (s.faza === 'verdict' && s.rezultat.eliminat) arrest(s.prezentator.id); }
});
