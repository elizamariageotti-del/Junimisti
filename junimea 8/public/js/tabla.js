const socket = io();
const app = document.getElementById('tabla');
let st = null, ses = null, t0 = Date.now();
try { ses = JSON.parse(sessionStorage.getItem('jh') || 'null'); } catch (e) { ses = null; }
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
const btn = (x, fn, c) => { const b = el('button', 'btn ' + (c || ''), x); b.onclick = fn; return b; };
const bara = el('div', 'bara'), vp = el('div', 'scena'), banner = el('div', 'banner');
app.append(bara, vp, banner);

/* ---------- Motor 3D stil Minecraft: texturi pixel, umbre, ton cinematic, cer cu shader ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
vp.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xf0dcb8, 75, 160);
const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
cam.position.set(3, 25, 28); cam.lookAt(3, 0, -2);
function resize() { const w = vp.clientWidth, h = vp.clientHeight; if (w) { renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } }
addEventListener('resize', resize);

const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 16, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x3f78d0) }, bot: { value: new THREE.Color(0xf6d9a8) } },
  vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(0.0, 0.6, h)), 1.0); }',
}));
sky.renderOrder = -1; scene.add(sky);
scene.add(new THREE.HemisphereLight(0xbcd6ff, 0x4f6b3a, 0.75));
const sun = new THREE.DirectionalLight(0xffe2b0, 1.5); sun.position.set(-28, 26, 18); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 45, bottom: -45, near: 1, far: 130 }); sun.shadow.bias = -0.0004; scene.add(sun);

const cache = {};
function tex(hex, v, rep) {
  const k = hex + '|' + v; let t = cache[k];
  if (!t) {
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), col = new THREE.Color(hex);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const f = 1 + (Math.random() - 0.5) * 2 * v; x.fillStyle = `rgb(${Math.min(255, col.r * 255 * f) | 0},${Math.min(255, col.g * 255 * f) | 0},${Math.min(255, col.b * 255 * f) | 0})`; x.fillRect(i, j, 1, 1); }
    t = cache[k] = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  if (rep) { t = t.clone(); t.needsUpdate = true; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const mats = {};
const mat = (c, v) => mats[c + '|' + v] || (mats[c + '|' + v] = new THREE.MeshStandardMaterial({ map: tex(c, v), roughness: 0.95, metalness: 0 }));
const box = (w, h, d, c, x, y, z, par, v) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, v === undefined ? 0.12 : v)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (par || scene).add(m); return m; };
const plain = (w, h, d, mt, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
const glowBlock = (x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.6), new THREE.MeshBasicMaterial({ color: 0xffd27a })); m.position.set(x, y, z); scene.add(m); };
function halo(x, y, z, s) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,200,110,.95)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.scale.set(s, s, 1); sp.position.set(x, y, z); scene.add(sp);
}
function eticheta(l1, l2, sc) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const x = c.getContext('2d'); x.font = 'bold 46px monospace'; x.textAlign = 'center'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#000';
  x.strokeText(l1, 256, 62); x.fillStyle = '#ffffff'; x.fillText(l1, 256, 62);
  if (l2) { x.font = 'bold 36px monospace'; x.strokeText(l2, 256, 126); x.fillStyle = '#ffb347'; x.fillText(l2, 256, 126); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
  s.scale.set(6 * (sc || 1), 1.9 * (sc || 1), 1); return s;
}

// Teren: iarbă Minecraft, piață din pietre, flori
const gm = new THREE.MeshStandardMaterial({ map: tex(0x58a23c, 0.2, [90, 64]), roughness: 1 });
const ground = new THREE.Mesh(new THREE.BoxGeometry(90, 0.4, 64), gm); ground.position.y = -0.2; ground.receiveShadow = true; scene.add(ground);
const pm = new THREE.MeshStandardMaterial({ map: tex(0x8c8c8c, 0.22, [34, 24]), roughness: 1 });
const plaza = new THREE.Mesh(new THREE.BoxGeometry(34, 0.12, 24), pm); plaza.position.set(-2, 0.05, 1); plaza.receiveShadow = true; scene.add(plaza);
for (let i = 0; i < 60; i++) { const x = -42 + Math.random() * 84, z = -28 + Math.random() * 56; if (x > -19 && x < 15 && z > -11 && z < 13) continue; box(0.3, 0.5, 0.3, [0xd33a3a, 0xf2d230, 0xffffff][i % 3], x, 0.25, z, null, 0.05); }
// Scenă și pupitru
box(18, 0.6, 5.5, 0x9c7a47, -6, 0.3, -10); box(2.4, 1.5, 1.3, 0x6b4a28, -6, 1.35, -11.8);
const seat = (i) => [-18 + (i % 7) * 3.2, -2 + Math.floor(i / 7) * 3.3];
for (let i = 0; i < 28; i++) { const s = seat(i); box(1.2, 0.9, 1.1, 0x9c7a47, s[0], 0.45, s[1] + 0.2); }
// Fântână din blocuri de piatră
box(7, 0.9, 7, 0x8a8a8a, 10, 0.45, 7, null, 0.2);
const wat = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 5.6), new THREE.MeshStandardMaterial({ color: 0x2f73c4, transparent: true, opacity: 0.8, roughness: 0.1, metalness: 0.2 })); wat.position.set(10, 0.92, 7); scene.add(wat);
box(1, 2.6, 1, 0x9a9a9a, 10, 1.6, 7, null, 0.2); box(2.8, 0.5, 2.8, 0x8a8a8a, 10, 2.9, 7, null, 0.2);
// Tarabe cu acoperiș de lână
[[8, -12, 0xb03030], [13.5, -12, 0x3a7a3a], [8, 15, 0xd8892b]].forEach(([x, z, c]) => {
  box(3.4, 1.2, 1.5, 0x9c7a47, x, 0.6, z); box(0.3, 2.8, 0.3, 0x5a4528, x - 1.6, 1.4, z - 0.7); box(0.3, 2.8, 0.3, 0x5a4528, x + 1.6, 1.4, z - 0.7);
  for (let k = 0; k < 4; k++) box(1, 0.3, 2.4, k % 2 ? 0xe8e8e8 : c, x - 1.5 + k, 2.9, z - 0.2, null, 0.06);
  box(0.5, 0.4, 0.5, 0xd8892b, x - 0.8, 1.4, z); box(0.5, 0.4, 0.5, 0xb03030, x + 0.5, 1.4, z);
});
// Case Minecraft cu acoperiș în trepte
[[-22, -19, 8], [-8, -19, 7], [-34, -19, 8], [22, -19, 8]].forEach(([x, z, w], k) => {
  box(w, 5.5, 4, k % 2 ? 0xa88555 : 0x9c7a47, x, 2.75, z);
  [[w + 0.8, 0], [w - 1.2, 1], [w - 3.2, 2]].forEach(([rw, i]) => box(Math.max(rw, 1), 0.9, 4.6 - i * 0.8, 0x6b3a22, x, 6 + i * 0.9, z));
  for (let i = -1; i <= 1; i += 2) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 0.1), new THREE.MeshBasicMaterial({ color: 0xffc060 })); m.position.set(x + i * w * 0.25, 3, z + 2.05); scene.add(m); }
});
const tav = eticheta('TAVERNĂ', '', 0.9); tav.position.set(-8, 9.8, -17); scene.add(tav);
// Felinare cu lumină și halou
[[-14, 8], [6, 9], [-24, 6], [24, 12]].forEach(([x, z]) => {
  box(0.3, 4, 0.3, 0x5a4528, x, 2, z); glowBlock(x, 4.3, z); halo(x, 4.3, z, 5);
  const l = new THREE.PointLight(0xffa040, 0.7, 15); l.position.set(x, 4.4, z); scene.add(l);
});
// Copaci Minecraft
[[-30, 6], [-27, 14], [30, 14], [-36, -6], [34, -8]].forEach(([x, z]) => {
  box(1, 4, 1, 0x5a4528, x, 2, z, null, 0.18); box(5, 2, 5, 0x3f8f3a, x, 4.8, z, null, 0.2); box(3, 2, 3, 0x4aa044, x, 6.6, z, null, 0.2);
});
// Nori
const nori = [];
for (let i = 0; i < 7; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(8 + Math.random() * 6, 1.6, 4 + Math.random() * 3), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); n.position.set(-60 + i * 20, 45 + (i % 3) * 3, -20 + (i % 4) * 14); scene.add(n); nori.push(n); }

// Închisoare din cărămidă de piatră, cu geam cu gratii
box(8, 8, 10, 0x7a7a7a, 21, 4, 1, null, 0.22); box(8.8, 0.9, 10.8, 0x4a4a4a, 21, 8.4, 1, null, 0.2);
box(0.3, 3.8, 2.4, 0x4a3320, 16.9, 1.9, -2.5);
box(0.2, 3.8, 6.8, 0x0c0d10, 16.95, 4.7, 2.7, null, 0.02); box(0.5, 0.35, 7.2, 0x555555, 16.7, 2.7, 2.7); box(0.5, 0.35, 7.2, 0x555555, 16.7, 6.7, 2.7);
for (let k = 0; k < 9; k++) box(0.14, 3.8, 0.14, 0x2a2a2a, 16.2, 4.7, -0.4 + k * 0.8, null, 0.05);
const pT = eticheta('ÎNCHISOARE', '', 1); pT.position.set(15.2, 9.8, 1); scene.add(pT);

/* ---------- Personaje stil Minecraft ---------- */
function fata(par) {
  const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d');
  x.fillStyle = '#e0b48a'; x.fillRect(0, 0, 8, 8); x.fillStyle = par; x.fillRect(0, 0, 8, 2);
  x.fillStyle = '#ffffff'; x.fillRect(1, 4, 2, 1); x.fillRect(5, 4, 2, 1); x.fillStyle = '#2b3a8a'; x.fillRect(2, 4, 1, 1); x.fillRect(5, 4, 1, 1);
  x.fillStyle = '#9a4a3a'; x.fillRect(3, 6, 2, 1);
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.encoding = THREE.sRGBEncoding; return t;
}
function fig(p) {
  const g = new THREE.Group(), cl = new THREE.Color(p.haine), hain = cl.getHex(), dark = cl.clone().multiplyScalar(0.55).getHex(), skin = 0xe0b48a;
  const par = new THREE.Color(p.par).getHex(), mk = (w, h, d, c, x, y, z, ch) => box(w, h, d, c, x, y, z, ch || g, 0.08);
  const legs = [-0.32, 0.32].map((x) => { const l = new THREE.Group(); l.position.set(x, 1.0, 0); mk(0.5, 1.0, 0.5, dark, 0, -0.5, 0, l); g.add(l); return l; });
  mk(1.3, 1.2, 0.7, hain, 0, 1.6, 0);
  if (p.gen === 'f') mk(1.5, 0.7, 0.9, hain, 0, 1.15, 0);
  const arms = [-0.9, 0.9].map((x) => { const a = new THREE.Group(); a.position.set(x, 2.15, 0); mk(0.4, 1.1, 0.4, hain, 0, -0.5, 0, a); mk(0.4, 0.3, 0.4, skin, 0, -1.15, 0, a); g.add(a); return a; });
  const head = new THREE.Group(); head.position.y = 2.7; g.add(head);
  const hm = mat(par, 0.1), sm = mat(skin, 0.08);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [sm, sm, hm, sm, new THREE.MeshStandardMaterial({ map: fata(p.par), roughness: 1 }), hm]);
  hd.position.y = 0.5; hd.castShadow = true; head.add(hd);
  if (p.gen === 'f') { mk(1.1, 1.3, 0.25, par, 0, 0.3, -0.5, head); mk(0.2, 1.1, 0.9, par, -0.55, 0.4, 0, head); mk(0.2, 1.1, 0.9, par, 0.55, 0.4, 0, head); mk(1.1, 0.25, 1.1, par, 0, 1.0, 0, head); }
  if (p.hat) { mk(1.25, 0.4, 1.25, 0x15203f, 0, 1.3, 0, head); mk(1.25, 0.1, 0.5, 0x0a1020, 0, 1.05, 0.7, head); }
  g.userData = { legs, arms }; return g;
}
const pols = [[15.4, -4.3], [15.4, -0.7]].map(([x, z]) => {
  const g = fig({ gen: 'b', par: '#111111', haine: '#1f2f5a', hat: true }); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; scene.add(g);
  const e = eticheta('POLIȚIST', '', 0.7); e.position.set(0, 5, 0); g.add(e); return { g, t: [x, 0, z], home: [x, 0, z] };
});

const pl = new Map();
function actualizeaza() {
  const ids = new Set(st.jucatori.map((p) => p.id));
  pl.forEach((o, id) => { if (!ids.has(id)) { scene.remove(o.g); pl.delete(id); } });
  const activi = st.jucatori.filter((p) => p.j && !p.elim), nj = activi.length; let sj = 0, sd = 0;
  // Cât timp prezintă cineva, ceilalți junimiști se dau într-o parte; doar prezentatorul rămâne în mijlocul scenei.
  const prezId = st.prezentator && (st.faza === 'prezentare' || st.faza === 'verdict') ? st.prezentator.id : null;
  st.jucatori.forEach((p, i) => {
    let o = pl.get(p.id);
    if (!o) { o = { g: fig({ gen: p.gen, par: p.par, haine: CULORI[p.culoare] }), t: null, mod: '', eti: '', slot: 0, fase: 0, vot: false }; const s = seat(i); o.g.position.set(s[0], 0, 17); scene.add(o.g); pl.set(p.id, o); }
    const key = p.nume + '|' + (p.j || '');
    if (o.eti !== key) { if (o.sp) o.g.remove(o.sp); o.sp = eticheta(p.nume, p.j ? '(' + p.j + ')' : ''); o.sp.position.set(0, 4.9, 0); o.g.add(o.sp); o.eti = key; }
    o.vot = st.faza === 'prezentare' && (st.votat || []).includes(p.id);
    const pr = prezId === p.id;
    if (p.elim) { if (o.mod !== 'arest' && o.mod !== 'celula') { o.slot = [...pl.values()].filter((x) => x.mod === 'arest' || x.mod === 'celula').length; o.mod = 'arest'; o.fase = 0; } }
    else if (pr) { o.mod = 'lib'; o.t = [-6, 0.6, -9.6]; }
    else if (p.j && prezId) { o.mod = 'lat'; o.t = [-19.5, 0, -12 + sd++ * 1.5]; }
    else if (p.j) { const slot = sj++; o.mod = 'lib'; o.t = [nj === 1 ? -6 : -13 + slot * (14 / (nj - 1)), 0.6, -8.4]; }
    else { o.mod = 'sit'; const s = seat(i); o.t = [s[0], 0, s[1] + 0.2]; }
  });
}
function mover(o, dt, now) {
  const g = o.g, t = o.t; if (!t) return false;
  const dx = t[0] - g.position.x, dz = t[2] - g.position.z, d = Math.hypot(dx, dz), mv = d > 0.08, u = g.userData;
  g.position.y += (t[1] - g.position.y) * 0.15;
  if (mv) { const s = Math.min(d, 6 * dt); g.position.x += (dx / d) * s; g.position.z += (dz / d) * s; g.rotation.y = Math.atan2(dx, dz); }
  const w = mv ? Math.sin(now / 110) * 0.7 : 0;
  u.legs[0].rotation.x = w; u.legs[1].rotation.x = -w; u.arms[0].rotation.x = -w; u.arms[1].rotation.x = w;
  return mv;
}
function arestare(o, mv) { // polițiștii vin, îl iau și îl duc la închisoare
  const g = o.g, P = pols, u = g.userData;
  if (o.fase === 0) {
    P[0].t = [g.position.x - 1.4, 0, g.position.z + 1.4]; P[1].t = [g.position.x + 1.4, 0, g.position.z + 1.4]; o.t = [g.position.x, g.position.y, g.position.z];
    if (P.every((p) => Math.hypot(p.g.position.x - p.t[0], p.g.position.z - p.t[2]) < 0.5)) o.fase = 1;
  } else if (o.fase === 1) {
    o.t = [15.6, 0, -2.5]; P[0].t = [g.position.x + 0.3, 0, g.position.z - 1.4]; P[1].t = [g.position.x + 0.3, 0, g.position.z + 1.4];
    if (!mv && Math.hypot(g.position.x - 15.6, g.position.z + 2.5) < 0.3) o.fase = 2;
  } else if (o.fase === 2) {
    o.mod = 'celula'; o.t = null; g.position.set(16.5, 2.9, -0.1 + o.slot * 0.82); g.scale.setScalar(0.8); g.rotation.y = -Math.PI / 2;
    u.legs.forEach((l) => { l.rotation.x = 0; }); u.arms[0].rotation.x = u.arms[1].rotation.x = -2.6;
    P.forEach((p) => { p.t = p.home; });
  }
}
let last = performance.now();
function anim(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  pl.forEach((o) => {
    const mv = mover(o, dt, now), g = o.g, u = g.userData;
    if (o.mod === 'arest') return arestare(o, mv);
    if (mv || !o.t) return;
    if (o.mod === 'sit') {
      g.rotation.y = Math.PI;
      if (o.vot) { u.legs[0].rotation.x = u.legs[1].rotation.x = 0; u.arms[1].rotation.x = -3.1 + Math.sin(now / 90) * 0.35; g.position.y = Math.abs(Math.sin(now / 130)) * 0.4; } // se ridică și ridică pumnul
      else u.legs[0].rotation.x = u.legs[1].rotation.x = -1.5;
    } else if (o.mod === 'lib') g.rotation.y = 0;
    else if (o.mod === 'lat') g.rotation.y = Math.PI / 2;
  });
  pols.forEach((p) => { if (!mover(p, dt, now)) p.g.rotation.y = -Math.PI / 2; });
  nori.forEach((n) => { n.position.x += dt * 0.8; if (n.position.x > 80) n.position.x = -80; });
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

/* ---------- Scoreboard live: câte „DA” și „NU” are fiecare junimist ---------- */
const scor = el('div', 'scor'); vp.appendChild(scor);
function scoreboard() {
  const t = st.tabela || [];
  scor.textContent = '';
  scor.style.display = t.length ? 'block' : 'none';
  if (!t.length) return;
  scor.append(el('h4', '', 'VOTURI PE JUNIMIȘTI'));
  const tb = el('table'), h = el('tr');
  ['Junimist', 'DA', 'NU'].forEach((x) => h.appendChild(el('th', '', x))); tb.appendChild(h);
  t.forEach((r) => {
    const tr = el('tr', (r.prezinta ? 'pe ' : '') + (r.elim ? 'inchis' : '')), tot = r.da + r.nu, c1 = el('td');
    c1.append(el('span', '', r.j), el('small', '', r.elim ? 'ÎNCHIS' : r.prezinta ? 'PREZINTĂ' : r.prezentari ? 'a prezentat' : 'așteaptă'));
    const bar = el('div', 'bara2'), da = el('i', 'da'), nu = el('i', 'nu');
    da.style.width = tot ? (r.da * 100) / tot + '%' : '0'; nu.style.width = tot ? (r.nu * 100) / tot + '%' : '0'; bar.append(da, nu); c1.appendChild(bar);
    tr.append(c1, el('td', 'cda', String(r.da)), el('td', 'cnu', String(r.nu))); tb.appendChild(tr);
  });
  scor.appendChild(tb);
}

function rand() {
  resize(); actualizeaza(); scoreboard();
  bara.textContent = '';
  bara.append(el('span', '', 'COD CAMERĂ: ' + st.cod), el('span', '', `JUCĂTORI: ${st.jucatori.length}/${st.max}`), el('span', '', st.runda ? 'RUNDA ' + st.runda : 'LOBBY'));
  banner.textContent = '';
  const f = st.faza;
  if (f === 'lobby') {
    const on = st.jucatori.filter((p) => p.conectat).length, err = el('p', 'err');
    const b = btn('ÎNCEPE JOCUL', () => socket.emit('porneste', null, (r) => { err.textContent = r && r.eroare ? r.eroare : ''; }));
    b.disabled = on < st.min;
    banner.append(el('p', '', `Jucătorii intră pe ${location.origin} cu codul ${st.cod}.`),
      el('p', 'mic', 'Junimiștii prezintă un fragment: al lor sau furat. Cetățenii votează în secret DA (propria operă) sau NU (a furat). Majoritatea NU = închisoare; egalitatea = liber.'), b, err);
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
    banner.append(v, el('p', '', `Autor real: ${r.autor}${r.sursa ? ' (' + r.sursa + ')' : ''}. ${r.junimist} ${r.minciuna ? 'A MINȚIT.' : 'A SPUS ADEVĂRUL.'}`));
    if (r.eliminat) banner.append(el('p', 'vinovat', 'VINOVAT – TRIMIS LA ÎNCHISOARE'));
    else banner.append(el('p', '', r.decizie === 'egal' ? 'Egalitate: verdict nedecis, rămâne în joc.' : 'Majoritatea l-a crezut: rămâne în joc.'));
    banner.append(btn('CONTINUĂ', () => socket.emit('urmator')));
  } else if (f === 'final') {
    const x = st.final;
    banner.append(el('p', 'vinovat', 'ADEVĂRUL A IEȘIT LA LUMINĂ.'),
      el('p', '', `Junimiști rămași: ${x.ramasi} | eliminați: ${x.eliminati}`),
      el('p', '', `Adevăruri recunoscute: ${x.adevaruri} | minciuni descoperite: ${x.minciuni}`),
      el('p', '', 'Liberi (câștigă): ' + (x.liberi.join(', ') || '—')), el('p', '', 'La închisoare: ' + (x.inchisi.join(', ') || '—')),
      el('p', '', 'Clasament: ' + x.clasament.map((c, i) => `${i + 1}. ${c.nume} (${c.scor})`).join('  ')),
      btn('ÎNAPOI LA MENIU', () => { sessionStorage.removeItem('jh'); location.href = 'index.html'; }));
  }
}
resize(); requestAnimationFrame(anim);
