// Verifică baza de fragmente: acoperire pe autori, câmpuri lipsă, id-uri duplicate, asteriscuri.
// Rulează: npm run verifica-date
const JUN = require('../server/data/junimists');
const FRAG = require('../server/data/fragmente');
const { MIN_FRAG, K_OPT, NJ_MAX } = require('../server/config');

let erori = 0;
const err = (m) => { erori++; console.error('EROARE: ' + m); };
const ids = new Set(), junIds = new Set(JUN.map((j) => j.id));

FRAG.forEach((f) => {
  if (ids.has(f.id)) err(`id duplicat: ${f.id}`); ids.add(f.id);
  if (!junIds.has(f.a)) err(`${f.id}: autor necunoscut "${f.a}"`);
  if (!f.s) err(`${f.id}: lipsește sursa (s)`);
  if (!f.t) err(`${f.id}: lipsește textul (t)`);
  else if ((f.t.match(/\*/g) || []).length % 2) err(`${f.id}: asteriscuri neperechi`);
  else if (!/\*[^*]+\*/.test(f.t)) err(`${f.id}: niciun *cuvânt-cheie* marcat`);
});

console.log('Autor'.padEnd(14) + 'Fragmente'.padEnd(11) + 'Poate fi junimist');
const ok = [];
JUN.forEach((j) => {
  const n = FRAG.filter((f) => f.a === j.id).length, bun = n >= MIN_FRAG;
  if (bun) ok.push(j.id);
  console.log(j.id.padEnd(14) + String(n).padEnd(11) + (bun ? 'da' : `nu (mai trebuie ${MIN_FRAG - n})`));
});
const cap = Math.floor(FRAG.length / (K_OPT + 1));
console.log(`\nTotal fragmente: ${FRAG.length}. Junimiști maximi într-o partidă: ${Math.min(NJ_MAX, ok.length, cap)} ` +
  `(autori eligibili: ${ok.length}, capacitate fragmente: ${cap}).`);
if (erori) { console.error(`\n${erori} eroare(i).`); process.exit(1); }
