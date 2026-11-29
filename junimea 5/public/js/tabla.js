const socket = io();
const app = document.getElementById('tabla');
let st = null, ses = null, t0 = Date.now();
try { ses = JSON.parse(sessionStorage.getItem('jh') || 'null'); } catch (e) { ses = null; }
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
const btn = (x, fn, c) => { const b = el('button', 'btn ' + (c || ''), x); b.onclick = fn; return b; };
const bara = el('div', 'bara'), vp = el('div', 'scena'), banner = el('div', 'banner');
app.append(bara, vp, banner);

/* ---------- Scena 3D pixelată ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
vp.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ec3e6);
scene.fog = new THREE.Fog(0x9ec3e6, 80, 150);
const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
cam.position.set(3, 25, 28); cam.lookAt(3, 0, -2);
function resize() { const w = vp.clientWidth, h = vp.clientHeight; if (w) { renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } }
addEventListener('resize', resize);
scene.add(new THREE.AmbientLight(0xffffff, 1.0));
const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(-10, 25, 12); scene.add(sun);
const M = (c) => new THREE.MeshLambertMaterial({ color: c });
const box = (w, h, d, c, x, y, z, par) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); (par || scene).add(m); return m; };
const cyl = (rt, rb, h, c, x, y, z, n) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, n || 12), M(c)); m.position.set(x, y, z); scene.add(m); return m; };
const glow = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); scene.add(m); };

function eticheta(l1, l2, sc) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const x = c.getContext('2d'); x.font = 'bold 46px monospace'; x.textAlign = 'center'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#000';
  x.strokeText(l1, 256, 62); x.fillStyle = '#ffffff'; x.fillText(l1, 256, 62);
  if (l2) { x.font = 'bold 36px monospace'; x.strokeText(l2, 256, 126); x.fillStyle = '#ffb347'; x.fillText(l2, 256, 126); }
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
  s.scale.set(6 * (sc || 1), 1.9 * (sc || 1), 1); return s;
}

// Iarbă, piață pavată, tufe
box(90, 0.2, 64, 0x3f6b3a, 0, -0.1, 0);
box(34, 0.22, 24, 0x6b6255, -2, 0, 1);
for (let i = 0; i < 70; i++) box(0.25, 0.5 + Math.random() * 0.4, 0.25, 0x4f8a44, -40 + Math.random() * 80, 0.3, -28 + Math.random() * 56);
// Scenă și pupitru
box(18, 0.6, 5.5, 0x5a4228, -6, 0.3, -10); box(2.4, 1.5, 1.3, 0x3b2a1a, -6, 1.35, -11.8);
const seat = (i) => [-18 + (i % 7) * 3.2, -2 + Math.floor(i / 7) * 3.3];
for (let i = 0; i < 28; i++) { const s = seat(i); box(1.2, 0.9, 1.1, 0x4b3622, s[0], 0.45, s[1] + 0.2); }
// Fântână
cyl(3.2, 3.4, 0.9, 0x8a8a8a, 10, 0.45, 7); cyl(2.7, 2.7, 0.2, 0x3a7fc0, 10, 0.9, 7);
cyl(0.45, 0.55, 2.4, 0x9a9a9a, 10, 1.6, 7, 8); cyl(1.3, 0.9, 0.4, 0x8a8a8a, 10, 2.8, 7, 10); cyl(1.0, 1.0, 0.1, 0x3a7fc0, 10, 3.05, 7, 10);
// Tarabe
[[8, -12, 0xa33b2c], [13.5, -12, 0x2f6a4a], [8, 15, 0xc98a2b]].forEach(([x, z, c]) => {
  box(3.4, 1.2, 1.5, 0x7a5632, x, 0.6, z); box(0.2, 2.8, 0.2, 0x3b2a1a, x - 1.6, 1.4, z - 0.7); box(0.2, 2.8, 0.2, 0x3b2a1a, x + 1.6, 1.4, z - 0.7);
  box(4, 0.3, 2.4, c, x, 2.9, z - 0.2); box(0.5, 0.4, 0.5, 0xd9c9a0, x - 0.8, 1.4, z); box(0.5, 0.4, 0.5, 0xb5651d, x + 0.5, 1.4, z);
});
// Case, tavernă, felinare, copaci
[[-22, -19, 8, 0x7a5a3a], [-8, -19, 7, 0x8a6a4a], [-34, -19, 8, 0x6a4a3a], [22, -19, 8, 0x7a5a3a]].forEach(([x, z, w, c], k) => {
  box(w, 5.5, 4, c, x, 2.75, z); const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 2.6, 4), M(0x3b2a1a)); r.rotation.y = Math.PI / 4; r.position.set(x, 6.8, z); scene.add(r);
  for (let i = -1; i <= 1; i += 2) glow(1, 1.2, 0.1, 0xffc060, x + i * w * 0.25, 3, z + 2.05);
});
const tav = eticheta('TAVERNĂ', '', 0.9); tav.position.set(-8, 8.8, -17); scene.add(tav);
[[-14, 8], [6, 9], [-24, 6], [24, 12]].forEach(([x, z]) => {
  box(0.25, 4, 0.25, 0x2a1d12, x, 2, z); glow(0.6, 0.7, 0.6, 0xffb040, x, 4.3, z);
  const l = new THREE.PointLight(0xffa040, 0.6, 14); l.position.set(x, 4.4, z); scene.add(l);
});
[[-30, 6], [-27, 14], [30, 14], [-36, -6]].forEach(([x, z]) => { box(0.8, 2, 0.8, 0x4a3020, x, 1, z); const c = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 6), M(0x2f5a35)); c.position.set(x, 4.2, z); scene.add(c); });

// Închisoare: clădire cu ușă, geam cu gratii și polițiști
box(8, 8, 10, 0x6e6a66, 21, 4, 1); box(8.8, 0.9, 10.8, 0x3d3a38, 21, 8.4, 1);
box(0.3, 3.8, 2.4, 0x2a1d12, 16.9, 1.9, -2.5);
box(0.2, 3.8, 6.8, 0x14161a, 16.95, 4.7, 2.7); box(0.5, 0.35, 7.2, 0x555555, 16.7, 2.7, 2.7); box(0.5, 0.35, 7.2, 0x555555, 16.7, 6.7, 2.7);
for (let k = 0; k < 9; k++) box(0.14, 3.8, 0.14, 0x222222, 16.2, 4.7, -0.4 + k * 0.8);
const pT = eticheta('ÎNCHISOARE', '', 1); pT.position.set(15.2, 9.5, 1); scene.add(pT);

/* ---------- Personaje 3D cu față și membre ---------- */
function fig(p) {
  const g = new THREE.Group(), hain = new THREE.Color(p.haine), dark = hain.clone().multiplyScalar(0.6), skin = 0xe0b48a;
  const mk = (w, h, d, c, x, y, z, par) => box(w, h, d, c, x, y, z, par || g);
  const legs = [-0.32, 0.32].map((x) => { const l = new THREE.Group(); l.position.set(x, 1.0, 0); mk(0.5, 1.0, 0.5, dark, 0, -0.5, 0, l); g.add(l); return l; });
  mk(1.3, 1.2, 0.7, hain, 0, 1.6, 0);
  if (p.gen === 'f') mk(1.5, 0.7, 0.9, hain, 0, 1.15, 0);
  const arms = [-0.9, 0.9].map((x) => { const a = new THREE.Group(); a.position.set(x, 2.15, 0); mk(0.4, 1.1, 0.4, hain, 0, -0.5, 0, a); mk(0.4, 0.3, 0.4, skin, 0, -1.15, 0, a); g.add(a); return a; });
  const head = new THREE.Group(); head.position.y = 2.7; g.add(head);
  mk(1, 1, 1, skin, 0, 0.5, 0, head);
  mk(0.18, 0.18, 0.1, 0x111111, -0.25, 0.6, 0.51, head); mk(0.18, 0.18, 0.1, 0x111111, 0.25, 0.6, 0.51, head); mk(0.4, 0.1, 0.1, 0x7a2a2a, 0, 0.25, 0.51, head);
  mk(1.1, 0.3, 1.1, p.par, 0, 1.05, 0, head);
  if (p.gen === 'f') { mk(1.1, 1.2, 0.25, p.par, 0, 0.35, -0.5, head); mk(0.2, 1.0, 0.9, p.par, -0.55, 0.4, 0, head); mk(0.2, 1.0, 0.9, p.par, 0.55, 0.4, 0, head); }
  else mk(1.1, 0.4, 0.25, p.par, 0, 0.85, -0.45, head);
  if (p.hat) mk(1.25, 0.4, 1.25, 0x15203f, 0, 1.35, 0, head);
  g.userData = { legs, arms };
  return g;
}
[-4.3, -0.7].forEach((z) => {
  const g = fig({ gen: 'b', par: 0x111111, haine: 0x1f2f5a, hat: true }); g.position.set(15.4, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g);
  const e = eticheta('POLIȚIST', '', 0.7); e.position.set(0, 5, 0); g.add(e);
});

const pl = new Map();
function actualizeaza() {
  const ids = new Set(st.jucatori.map((p) => p.id));
  pl.forEach((o, id) => { if (!ids.has(id)) { scene.remove(o.g); pl.delete(id); } });
  const nj = st.jucatori.filter((p) => p.j).length; let sj = 0;
  st.jucatori.forEach((p, i) => {
    let o = pl.get(p.id);
    if (!o) { o = { g: fig({ gen: p.gen, par: p.par, haine: CULORI[p.culoare] }), t: null, mod: '', eti: '', slot: 0 }; const s = seat(i); o.g.position.set(s[0], 0, 17); scene.add(o.g); pl.set(p.id, o); }
    const key = p.nume + '|' + (p.j || '');
    if (o.eti !== key) { if (o.sp) o.g.remove(o.sp); o.sp = eticheta(p.nume, p.j ? '(' + p.j + ')' : ''); o.sp.position.set(0, 4.9, 0); o.g.add(o.sp); o.eti = key; }
    const pr = st.prezentator && st.prezentator.id === p.id && (st.faza === 'prezentare' || st.faza === 'verdict');
    const slot = p.j ? sj++ : 0;
    if (p.elim) { if (o.mod !== 'inch' && o.mod !== 'celula') { o.slot = [...pl.values()].filter((x) => x.mod === 'inch' || x.mod === 'celula').length; o.mod = 'inch'; } if (o.mod === 'inch') o.t = [15, 0, -2.5]; }
    else if (pr) { o.mod = 'lib'; o.t = [-6, 0.6, -10.4]; }
    else if (p.j) { o.mod = 'lib'; o.t = [nj === 1 ? -6 : -13 + slot * (14 / (nj - 1)), 0.6, -8.4]; }
    else { o.mod = 'sit'; const s = seat(i); o.t = [s[0], 0, s[1] + 0.2]; }
  });
}
let last = performance.now();
function anim(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  pl.forEach((o) => {
    const g = o.g, t = o.t, u = g.userData;
    if (!t) return;
    const dx = t[0] - g.position.x, dz = t[2] - g.position.z, d = Math.hypot(dx, dz), mv = d > 0.08;
    g.position.y += (t[1] - g.position.y) * 0.15;
    if (mv) { const s = Math.min(d, 6 * dt); g.position.x += (dx / d) * s; g.position.z += (dz / d) * s; g.rotation.y = Math.atan2(dx, dz); }
    const w = mv ? Math.sin(now / 110) * 0.7 : 0;
    u.legs[0].rotation.x = w; u.legs[1].rotation.x = -w; u.arms[0].rotation.x = -w; u.arms[1].rotation.x = w;
    if (!mv) {
      if (o.mod === 'sit') { u.legs[0].rotation.x = u.legs[1].rotation.x = -1.5; g.rotation.y = Math.PI; }
      else if (o.mod === 'lib') g.rotation.y = 0;
      else if (o.mod === 'inch') { // intră în închisoare și apare la geam
        o.mod = 'celula'; o.t = null; g.position.set(16.5, 2.9, -0.1 + o.slot * 0.82); g.scale.setScalar(0.8); g.rotation.y = -Math.PI / 2;
        u.legs.forEach((l) => { l.rotation.x = 0; }); u.arms.forEach((a) => { a.rotation.x = 0; });
        u.arms[0].rotation.x = u.arms[1].rotation.x = -2.6; // mâinile pe gratii
      }
    }
  });
  renderer.render(scene, cam); requestAnimationFrame(anim);
}

/* ---------- Conexiune și interfață ---------- */
socket.on('connect', () => {
  const nou = () => socket.emit('creeaza', null, () => {});
  if (ses) socket.emit('reia', ses, (r) => { if (!r.ok) { sessionStorage.removeItem('jh'); ses = null; nou(); } });
  else nou();
});
socket.on('sesiune', (s) => { ses = { cod: s.cod, token: s.token }; sessionStorage.setItem('jh', JSON.stringify(ses)); });
socket.on('stare', (s) => { st = s; t0 = Date.now(); rand(); });
setInterval(() => {
  const c = document.getElementById('cronT');
  if (c && st && st.ramas) c.textContent = 'Timp rămas: ' + Math.max(0, st.ramas - Math.round((Date.now() - t0) / 1000)) + 's';
}, 500);

function rand() {
  resize(); actualizeaza();
  bara.textContent = '';
  bara.append(el('span', '', 'COD CAMERĂ: ' + st.cod), el('span', '', `JUCĂTORI: ${st.jucatori.length}/${st.max}`), el('span', '', st.runda ? 'RUNDA ' + st.runda : 'LOBBY'));
  banner.textContent = '';
  const f = st.faza;
  if (f === 'lobby') {
    const on = st.jucatori.filter((p) => p.conectat).length, err = el('p', 'err');
    const b = btn('ÎNCEPE JOCUL', () => socket.emit('porneste', null, (r) => { err.textContent = r && r.eroare ? r.eroare : ''; }));
    b.disabled = on < st.min;
    banner.append(el('p', '', `Jucătorii intră pe ${location.origin} cu codul ${st.cod}.`), b, err);
  } else if (f === 'identitate') {
    banner.append(el('p', '', 'Rolurile au fost date. Junimiștii au urcat în fața pupitrului.'), btn('ÎNCEPE RUNDA 1', () => socket.emit('urmator')));
  } else if (f === 'alegere') {
    const c = el('p', 'cron'); c.id = 'cronT';
    banner.append(el('p', '', `Runda ${st.runda}: junimiștii aleg în secret fragmentul.`), c);
  } else if (f === 'prezentare') {
    const c = el('p', 'cron'); c.id = 'cronT';
    banner.append(el('p', 'mare', 'Prezintă: ' + st.prezentator.nume), el('p', '', `Au votat ${st.voturi} din ${st.votanti} cetățeni.`), c);
  } else if (f === 'verdict') {
    const r = st.rezultat, v = el('div', 'voturi');
    v.append(el('span', '', 'DA (propria operă): ' + r.adevar), el('span', '', 'NU (a furat): ' + r.furat));
    banner.append(v, el('p', '', `Autor real: ${r.autor}. ${r.junimist} ${r.minciuna ? 'A MINȚIT.' : 'A SPUS ADEVĂRUL.'}`));
    if (r.eliminat) banner.append(el('p', 'vinovat', 'VINOVAT – TRIMIS LA ÎNCHISOARE'));
    else banner.append(el('p', '', r.decizie === 'egal' ? 'Egalitate: verdict nedecis, rămâne în joc.' : 'Majoritatea l-a crezut: rămâne în joc.'));
    banner.append(btn('CONTINUĂ', () => socket.emit('urmator')));
  } else if (f === 'final') {
    const x = st.final;
    banner.append(el('p', 'vinovat', 'ADEVĂRUL A IEȘIT LA LUMINĂ.'),
      el('p', '', `Junimiști rămași: ${x.ramasi} | eliminați: ${x.eliminati}`),
      el('p', '', `Adevăruri recunoscute: ${x.adevaruri} | minciuni descoperite: ${x.minciuni}`),
      el('p', '', 'Clasament: ' + x.clasament.map((c, i) => `${i + 1}. ${c.nume} (${c.scor})`).join('  ')),
      btn('ÎNAPOI LA MENIU', () => { sessionStorage.removeItem('jh'); location.href = 'index.html'; }));
  }
}
resize(); requestAnimationFrame(anim);
