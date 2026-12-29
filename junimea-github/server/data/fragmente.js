// Fragmente REALE din operele junimiștilor (texte din domeniul public).
// Structura unui fragment:
//   { id, a: id-ul junimistului autor (vezi junimists.js), s: opera sursă, t: text cu *cuvinte-cheie* între asteriscuri }
// - Versurile sunt separate prin " / ".
// - O personalitate poate fi aleasă ca junimist doar dacă are cel puțin MIN_FRAG (4) fragmente aici.
//   Fragmentele celorlalți autori sunt folosite ca „furturi” (minciuni) în opțiunile junimiștilor.
// - IMPORTANT: textele au fost redate după opere cunoscute; verifică fiecare fragment într-o ediție de încredere
//   înainte de publicare. Rulează `npm run verifica-date` pentru a vedea acoperirea și eventuale erori.
module.exports = [
  // ---- Mihai Eminescu ----
  { id: 'em01', a: 'eminescu', s: 'Luceafărul', t: 'A fost *odată* ca-n *povești*, / A fost ca niciodată, / Din rude mari *împărătești*, / O prea frumoasă *fată*.' },
  { id: 'em02', a: 'eminescu', s: 'Luceafărul', t: 'Cobori în jos, *luceafăr* blând, / Alunecând pe-o *rază*, / Pătrunde-n casă și în *gând* / Și viața-mi *luminează*!' },
  { id: 'em03', a: 'eminescu', s: 'Sara pe deal', t: 'Sara pe *deal* buciumul sună cu jale, / Turmele-l urc, *stele* le scapără-n cale, / *Apele* plâng, clar izvorând în fântâne;' },
  { id: 'em04', a: 'eminescu', s: 'Dorința', t: 'Vino-n *codru* la izvorul / Care tremură pe prund, / Unde prispa cea de *brazde* / Crengi plecate o *ascund*.' },
  { id: 'em05', a: 'eminescu', s: 'Somnoroase păsărele', t: 'Somnoroase *păsărele* / Pe la *cuiburi* se adună, / Se ascund în *rămurele* — / Noapte *bună*!' },
  { id: 'em06', a: 'eminescu', s: 'Mai am un singur dor', t: 'Mai am un singur *dor*: / În liniștea *serii* / Să mă lăsați să *mor* / La marginea *mării*;' },
  { id: 'em07', a: 'eminescu', s: 'Ce-ți doresc eu ție, dulce Românie', t: 'Ce-ți doresc eu ție, dulce *Românie*, / Țara mea de *glorii*, țara mea de *dor*?' },
  { id: 'em08', a: 'eminescu', s: 'Glossa', t: 'Vreme trece, vreme vine, / Toate-s *vechi* și *nouă* toate; / Ce e *rău* și ce e *bine* / Tu te-ntreabă și *socoate*;' },
  { id: 'em09', a: 'eminescu', s: 'Revedere', t: '*Codrule*, codrule, / Ce mai faci, *drăguțule*? / Că de când nu ne-am *văzut* / Mult de lume m-am *temut*.' },
  { id: 'em10', a: 'eminescu', s: 'Lacul', t: '*Lacul* codrilor albastru / *Nuferi* galbeni îl încarcă;' },
  { id: 'em11', a: 'eminescu', s: 'Floare albastră', t: '— Iar te-ai cufundat în *stele* / Și în *nori* și-n ceruri *nalte*?' },

  // ---- Ion Creangă ----
  { id: 'cr01', a: 'creanga', s: 'Povestea lui Harap-Alb', t: 'Amu *cică* era *odată* într-o *țară* un *crai*, care avea trei *feciori*.' },
  { id: 'cr02', a: 'creanga', s: 'Amintiri din copilărie', t: 'Nu știu *alții* cum sunt, dar eu, când mă *gândesc* la locul *nașterii* mele, la casa *părintească* din *Humulești*' },
  { id: 'cr03', a: 'creanga', s: 'Capra cu trei iezi', t: 'Era *odată* o *capră* care avea trei *iezi*.' },
  { id: 'cr04', a: 'creanga', s: 'Povestea lui Harap-Alb (final)', t: 'Și a ținut *veselia* ani întregi, și acum mai *ține* încă; cine se duce acolo *bea* și *mănâncă*.' },

  // ---- Ion Luca Caragiale ----
  { id: 'ca01', a: 'caragiale', s: 'O scrisoare pierdută', t: '*Industria* română e *admirabilă*, e *sublimă*, putem zice, dar lipsește cu *desăvârșire*.' },
  { id: 'ca02', a: 'caragiale', s: 'O scrisoare pierdută', t: 'Din *două* una, dați-mi *voie*: ori să se *revizuiască*, primesc! dar să nu se *schimbe* nimica;' },
  { id: 'ca03', a: 'caragiale', s: 'O scrisoare pierdută', t: 'ori să nu se *revizuiască*, primesc! dar atunci să se *schimbe* pe ici pe colo, și anume în punctele... *esențiale*.' },
  { id: 'ca04', a: 'caragiale', s: 'O scrisoare pierdută', t: '*Familie* mare, *renumerațiune* mică.' },

  // ---- Vasile Alecsandri (încă insuficiente ca să fie junimist: adaugă cel puțin 2 fragmente verificate) ----
  { id: 'al01', a: 'alecsandri', s: 'Hora Unirii', t: 'Hai să dăm *mână* cu mână / Cei cu inima *română*, / Să-nvârtim hora *frăției* / Pe pământul *României*.' },
  { id: 'al02', a: 'alecsandri', s: 'Hora Unirii', t: 'Unde-i *unul* nu-i putere / La *nevoi* și la durere, / Unde-s *doi* puterea crește / Și *dușmanul* nu sporește.' },

  // ---- Ioan Slavici (încă insuficient ca să fie junimist: adaugă cel puțin 3 fragmente verificate) ----
  { id: 'sl01', a: 'slavici', s: 'Moara cu noroc', t: 'Omul să fie *mulțumit* cu *sărăcia* sa, căci, dacă e vorba, nu *bogăția*, ci *liniștea* colibei tale te face *fericit*.' },

  // ---- Restul junimiștilor (maiorescu, negruzzi, carp, rosetti, pogor, xenopol, panu): adaugă fragmente verificate ----
];
