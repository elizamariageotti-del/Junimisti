const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');
const JUN = require('./data/junimists');
const CIT = require('./data/citizens');
const FRAG = require('./data/fragmente');
const C = require('./config');

const { MAX, MIN, PORT, NR_RUNDE, NJ_MAX, K_OPT, MIN_FRAG, T_ALEGERE, T_VOT, T_VERDICT } = C;

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/api/junimisti', (q, r) => r.json(JUN));

const rooms = new Map();
const rnd = (n) => crypto.randomInt(n);
const pick = (a) => a[rnd(a.length)];
const PAR = ['#2b1b10', '#4a3020', '#7a4b2a', '#a0522d', '#b5803a', '#d9b36a'];
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const tok = () => crypto.randomBytes(12).toString('hex');
const clean = (n) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16);
const arr = (room) => [...room.jucatori.values()];
const autorNume = (id) => (JUN.find((x) => x.id === id) || { name: '?' }).name;

// Doar personalitățile cu cel puțin MIN_FRAG fragmente în baza de date pot fi junimiști.
const AUTORI = JUN.filter((x) => FRAG.filter((f) => f.a === x.id).length >= MIN_FRAG);
if (!AUTORI.length) {
  console.error(`Nicio personalitate nu are ${MIN_FRAG} fragmente în server/data/fragmente.js. Rulează: npm run verifica-date`);
  process.exit(1);
}

function cod() {
  const L = '0123456789'; let c; // numărul camerei, format din cifre
  do { c = Array.from({ length: 4 }, () => L[rnd(L.length)]).join(''); } while (rooms.has(c));
  return c;
}
function timer(room, s, fn) { clearTimeout(room.t); room.pana = Date.now() + s * 1000; room.t = setTimeout(fn, s * 1000); }

// Starea publică: fără roluri secrete, fără textul fragmentului.
function stare(room) {
  const c = room.curent, prez = c && (room.faza === 'prezentare' || room.faza === 'verdict');
  return {
    cod: room.cod, faza: room.faza, runda: room.runda, nrRunde: NR_RUNDE, min: MIN, max: MAX,
    ramas: room.pana ? Math.max(0, Math.round((room.pana - Date.now()) / 1000)) : 0,
    jucatori: arr(room).map((p) => ({ id: p.id, nume: p.nume, culoare: p.culoare, conectat: p.conectat, elim: p.elim, gen: p.gen, par: p.par, coafura: p.coafura, haina: p.haina, loc: p.loc,
      j: room.faza !== 'lobby' && p.identitate && p.identitate.rol === 'junimist' ? p.identitate.name : null })),
    // Scoreboard în timp real: câte „DA” și „NU” a primit fiecare junimist (cumulat pe toate prezentările).
    tabela: room.faza === 'lobby' ? [] : arr(room).filter((p) => p.identitate && p.identitate.rol === 'junimist')
      .map((p) => ({ id: p.id, nume: p.nume, j: p.identitate.name, da: p.da, nu: p.nu, elim: p.elim, prezinta: !!(prez && c.jid === p.id), prezentari: p.prezentari })),
    prezentator: c ? { id: c.jid, nume: c.nume } : null,
    voturi: c ? c.voturi.size : 0, votat: c && room.faza === 'prezentare' ? [...c.voturi.keys()] : [], votanti: c ? c.votanti.length : 0,
    rezultat: room.faza === 'verdict' ? room.rezultat : null,
    final: room.faza === 'final' ? room.final : null,
  };
}
const trimite = (room) => { room.ultim = Date.now(); io.to(room.cod).emit('stare', stare(room)); };

// Date private, trimise doar proprietarului.
function privat(room, p) {
  if (!p.socketId) return;
  const s = io.to(p.socketId), c = room.curent;
  if (p.identitate) s.emit('identitate', p.identitate);
  if (room.faza === 'alegere' && p.optiuni && !p.ales && !p.elim) s.emit('optiuni', p.optiuni);
  // Sursa (titlul operei) o vede doar prezentatorul: altfel cetățenii ar deduce autorul din titlu.
  if (room.faza === 'prezentare' && c && (c.jid === p.id || c.votanti.includes(p.id)))
    s.emit('fragment', { text: c.text, nivel: p.identitate.nivel, sursa: c.jid === p.id ? c.sursa : null, propriu: c.jid === p.id, votat: c.voturi.get(p.id) || null });
}

function aloca(room) {
  const j = shuffle(arr(room)), n = j.length;
  // Număr proporțional: 24+ jucători => 8 junimiști. Limitat de personalitățile și fragmentele disponibile
  // (runda 2 are nevoie de K_OPT fragmente noi pentru fiecare junimist) și de existența a cel puțin unui cetățean.
  const capacitate = Math.floor(FRAG.length / (K_OPT + 1));
  const tinta = Math.max(1, Math.round((n * NJ_MAX) / 24));
  const nj = Math.max(1, Math.min(tinta, NJ_MAX, AUTORI.length, capacitate, n - 1));
  const pers = shuffle(AUTORI).slice(0, nj), nume = shuffle(CIT.names);
  const statut = { sarac: 'Populația săracă', rand: 'Oameni de rând', bogat: 'Populația înstărită' };
  j.forEach((p, i) => {
    if (i < nj) p.identitate = { rol: 'junimist', nivel: 'bogat', ...pers[i] };
    else {
      const nivel = pick(['sarac', 'rand', 'bogat']), m = pick(CIT[nivel]);
      p.identitate = { rol: 'cetatean', nume: nume[i % nume.length], ocupatie: m.occ, statut: statut[nivel], educatie: m.edu, nivel };
    }
  });
}

const liber = (room, fid) => !room.folosite.has(fid) && !arr(room).some((q) => q.ales === fid);
const junimistiActivi = (room) => arr(room).filter((p) => p.identitate && p.identitate.rol === 'junimist' && !p.elim);

// Împarte fragmentele: fiecare junimist primește K_OPT fragmente, DIFERITE de ale celorlalți junimiști din aceeași rundă:
// unul propriu (adevărul) și restul ale altor autori (minciuni), cât mai variate ca autor.
function imparte(room, js) {
  const pool = shuffle(FRAG.filter((f) => !room.folosite.has(f.id)));
  const luat = new Set(), rez = new Map(js.map((p) => [p.id, []]));
  const ia = (p, ok) => {
    const o = rez.get(p.id), autori = new Set(o.map((f) => f.a));
    const f = pool.find((x) => !luat.has(x.id) && !o.includes(x) && ok(x) && !autori.has(x.a)) || pool.find((x) => !luat.has(x.id) && !o.includes(x) && ok(x));
    if (f) { luat.add(f.id); o.push(f); }
    return !!f;
  };
  js.forEach((p) => ia(p, (x) => x.a === p.identitate.id));
  for (let t = 0; t < K_OPT; t++) js.forEach((p) => { if (rez.get(p.id).length < K_OPT) ia(p, (x) => x.a !== p.identitate.id); });
  // Rezervă (nu ar trebui să fie necesară): dacă lipsesc fragmente, se permit repetări între jucători.
  js.forEach((p) => {
    const o = rez.get(p.id);
    pool.forEach((x) => { if (o.length < K_OPT && !o.includes(x) && x.a !== p.identitate.id) o.push(x); });
  });
  return rez;
}

function incepeRunda(room) {
  room.runda++; room.faza = 'alegere'; room.curent = null; room.rezultat = null;
  const js = junimistiActivi(room);
  if (!js.length) return final(room);
  const opt = imparte(room, js);
  js.forEach((p) => {
    p.optiuni = shuffle(opt.get(p.id)).map((f) => ({ id: f.id, text: f.t, sursa: f.s, autor: autorNume(f.a) }));
    p.ales = null;
  });
  timer(room, T_ALEGERE, () => incepePrezentari(room));
  trimite(room); js.forEach((p) => privat(room, p));
}

function incepePrezentari(room) {
  if (room.faza !== 'alegere') return;
  const js = junimistiActivi(room);
  js.forEach((p) => {
    if (p.ales) return;
    const o = shuffle(p.optiuni).find((x) => liber(room, x.id));
    p.ales = o ? o.id : (shuffle(FRAG).find((x) => liber(room, x.id)) || FRAG[0]).id;
  });
  room.coada = shuffle(js);
  urmatorul(room);
}

function urmatorul(room) {
  const p = room.coada.shift();
  if (!p) return room.runda < NR_RUNDE ? incepeRunda(room) : final(room);
  const f = FRAG.find((x) => x.id === p.ales);
  room.folosite.add(f.id); p.prezentari++;
  const votanti = arr(room).filter((x) => x.identitate.rol === 'cetatean' && !x.elim).map((x) => x.id);
  room.curent = { jid: p.id, nume: p.identitate.name, text: f.t, sursa: f.s, autor: f.a, minciuna: f.a !== p.identitate.id, voturi: new Map(), votanti };
  room.faza = 'prezentare'; room.rezultat = null;
  timer(room, T_VOT, () => verdict(room));
  trimite(room); arr(room).forEach((x) => privat(room, x));
}

function verdict(room) {
  const c = room.curent;
  if (!c || room.faza !== 'prezentare') return;
  let adev = 0, furat = 0;
  c.voturi.forEach((v) => (v === 'adevar' ? adev++ : furat++));
  const decizie = furat > adev ? 'furat' : adev > furat ? 'adevar' : 'egal';
  const elim = decizie === 'furat';          // egalitatea NU trimite la închisoare
  if (elim) room.jucatori.get(c.jid).elim = true;
  room.istoric.push({ minciuna: c.minciuna, decizie });
  c.voturi.forEach((v, id) => { if ((v === 'adevar') === !c.minciuna) room.jucatori.get(id).scor++; });
  room.rezultat = { adevar: adev, furat, autor: autorNume(c.autor), sursa: c.sursa, minciuna: c.minciuna, eliminat: elim, decizie, junimist: c.nume };
  room.faza = 'verdict';
  timer(room, T_VERDICT, () => urmatorul(room));
  trimite(room);
}

function final(room) {
  clearTimeout(room.t); room.pana = 0; room.faza = 'final'; room.curent = null;
  const js = arr(room).filter((p) => p.identitate && p.identitate.rol === 'junimist');
  room.final = {
    ramasi: js.filter((p) => !p.elim).length, eliminati: js.filter((p) => p.elim).length,
    liberi: js.filter((p) => !p.elim).map((p) => `${p.identitate.name} (${p.nume})`),
    inchisi: js.filter((p) => p.elim).map((p) => `${p.identitate.name} (${p.nume})`),
    adevaruri: room.istoric.filter((h) => !h.minciuna && h.decizie === 'adevar').length,
    minciuni: room.istoric.filter((h) => h.minciuna && h.decizie === 'furat').length,
    clasament: arr(room).filter((p) => p.identitate.rol === 'cetatean').sort((a, b) => b.scor - a.scor).slice(0, 10).map((p) => ({ nume: p.nume, scor: p.scor })),
  };
  trimite(room);
}

io.on('connection', (socket) => {
  let ctx = null;
  function legaJ(room, p) {
    clearTimeout(p.timer); p.socketId = socket.id; p.conectat = true; ctx = { room, p };
    socket.join(room.cod);
    socket.emit('sesiune', { cod: room.cod, token: p.token, id: p.id, host: false });
    trimite(room); privat(room, p);
  }
  function legaH(room) {
    ctx = { room, host: true }; socket.join(room.cod);
    socket.emit('sesiune', { cod: room.cod, token: room.hostToken, host: true });
    socket.emit('stare', stare(room));
  }

  socket.on('creeaza', (_, cb) => {
    const room = { cod: cod(), hostToken: tok(), faza: 'lobby', runda: 0, jucatori: new Map(), folosite: new Set(), istoric: [], coada: [], curent: null, rezultat: null, final: null, pana: 0, ultim: Date.now() };
    rooms.set(room.cod, room); legaH(room); if (cb) cb({ ok: true });
  });

  // Verifică ușa: camera există și mai primește jucători (fără să intre încă).
  socket.on('verifica', (nr, cb) => {
    if (typeof cb !== 'function') return;
    const r = rooms.get(String(nr));
    cb({ ok: !!r && r.faza === 'lobby' && r.jucatori.size < MAX });
  });

  socket.on('intra', (d, cb) => {
    d = d || {};
    const nume = clean(d.nume), room = rooms.get(String(d.cod || '').trim().toUpperCase());
    if (!nume) return cb({ ok: false, eroare: 'Introdu un nume.' });
    if (!room) return cb({ ok: false, eroare: 'Cod inexistent.' });
    if (room.faza !== 'lobby') return cb({ ok: false, eroare: 'Jocul a început deja.' });
    if (room.jucatori.size >= MAX) return cb({ ok: false, eroare: `Camera este plină (${MAX}/${MAX}).` });
    if (arr(room).some((p) => p.nume.toLowerCase() === nume.toLowerCase())) return cb({ ok: false, eroare: 'Numele este deja folosit.' });
    const p = { id: tok().slice(0, 8), token: tok(), nume, culoare: Math.max(0, Math.min(15, parseInt(d.culoare, 10) || 0)), gen: d.gen === 'f' ? 'f' : 'b', par: PAR[d.par] || pick(PAR), coafura: Number(d.coafura) || 0, haina: Number(d.haina) || 0, loc: null,
      conectat: false, socketId: null, identitate: null, optiuni: null, ales: null, elim: false, scor: 0, da: 0, nu: 0, prezentari: 0, timer: null };
    room.jucatori.set(p.id, p); legaJ(room, p); cb({ ok: true });
  });

  socket.on('reia', (d, cb) => {
    cb = cb || (() => {});
    const room = rooms.get(String((d && d.cod) || ''));
    if (!room) return cb({ ok: false });
    if (d.token === room.hostToken) { legaH(room); return cb({ ok: true }); }
    const p = arr(room).find((x) => x.token === d.token);
    if (!p) return cb({ ok: false });
    legaJ(room, p); cb({ ok: true });
  });

  socket.on('aseaza', (n, cb) => {
    if (typeof cb !== 'function') return;
    if (!ctx || ctx.host || !Number.isInteger(n) || n < 0 || n >= MAX || arr(ctx.room).some((q) => q.loc === n)) return cb({ ok: false });
    ctx.p.loc = n; cb({ ok: true }); trimite(ctx.room);
  });

  socket.on('porneste', (_, cb) => {
    cb = cb || (() => {});
    if (!ctx || !ctx.host || ctx.room.faza !== 'lobby') return;
    const room = ctx.room;
    if (arr(room).filter((p) => p.conectat).length < MIN) return cb({ ok: false, eroare: `Sunt necesari minim ${MIN} jucători conectați.` });
    aloca(room); room.faza = 'identitate'; room.pana = 0;
    trimite(room); arr(room).forEach((p) => privat(room, p)); cb({ ok: true });
  });

  socket.on('urmator', () => {
    if (!ctx || !ctx.host) return;
    const r = ctx.room;
    if (r.faza === 'identitate') incepeRunda(r); else if (r.faza === 'verdict') urmatorul(r);
  });

  socket.on('alege', (fid, cb) => {
    cb = cb || (() => {});
    if (!ctx || ctx.host) return;
    const { room, p } = ctx;
    if (room.faza !== 'alegere' || !p.optiuni || p.ales || p.elim) return cb({ ok: false });
    if (!p.optiuni.some((o) => o.id === fid)) return cb({ ok: false });
    if (!liber(room, fid)) return cb({ ok: false, eroare: 'Fragmentul a fost ales deja. Alege altul.' });
    p.ales = fid; cb({ ok: true });
    if (junimistiActivi(room).every((q) => q.ales)) incepePrezentari(room);
  });

  socket.on('voteaza', (v, cb) => {
    cb = cb || (() => {});
    if (!ctx || ctx.host) return;
    const { room, p } = ctx, c = room.curent;
    if (room.faza !== 'prezentare' || !c || p.elim || !c.votanti.includes(p.id) || c.voturi.has(p.id)) return cb({ ok: false });
    if (v !== 'adevar' && v !== 'furat') return cb({ ok: false });
    c.voturi.set(p.id, v); cb({ ok: true });
    const pj = room.jucatori.get(c.jid);
    if (v === 'adevar') pj.da++; else pj.nu++;   // scoreboard live
    if (c.voturi.size >= c.votanti.length) verdict(room); else trimite(room);
  });

  socket.on('disconnect', () => {
    if (!ctx || ctx.host) return;
    const { room, p } = ctx;
    if (p.socketId !== socket.id) return;
    p.conectat = false;
    if (room.faza === 'lobby') p.timer = setTimeout(() => { room.jucatori.delete(p.id); trimite(room); }, 30000);
    trimite(room);
  });
});

// Curățare: camerele inactive de peste 6 ore sunt șterse.
setInterval(() => { rooms.forEach((r, k) => { if (Date.now() - r.ultim > 6 * 3600 * 1000) { clearTimeout(r.t); rooms.delete(k); } }); }, 10 * 60 * 1000).unref();

server.listen(PORT, () => console.log(`JUNIMEA rulează pe http://localhost:${PORT} (minim ${MIN} jucători, ${AUTORI.length} junimiști posibili)`));
