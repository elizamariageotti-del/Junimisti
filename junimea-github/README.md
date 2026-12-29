# JUNIMEA – Procesul Cuvintelor

Joc multiplayer în browser despre societatea literară Junimea. Un ecran mare (tabla 3D, stil Minecraft) și telefoane ca telecomenzi. Node.js + Express + Socket.io + three.js.

Regulile complete: [REGULI.md](REGULI.md).

## Pornire
```bash
npm install
npm start              # http://localhost:3000
npm run dev            # cu MIN_PLAYERS=2 (pentru teste)
```
- Prezentatorul deschide `http://localhost:3000/tabla.html` (butonul „Creează camera”).
- Jucătorii deschid `http://<adresa-serverului>:3000`, introduc codul camerei și numele.
- Pentru jocul în rețea locală, folosește IP-ul calculatorului gazdă.

## Structura proiectului
```
server/
  index.js            logica jocului și Socket.io
  config.js           numere și durate configurabile
  data/
    junimists.js      personalitățile (biografii, opere)
    fragmente.js      fragmentele reale folosite în joc
    citizens.js       nume, ocupații, nivel de educație
public/
  index.html          ecranul jucătorilor (telefon)
  tabla.html          tabla prezentatorului
  css/style.css
  js/main.js          client jucător
  js/tabla.js         scena 3D + scoreboard live
  js/culori.js
scripts/verifica-date.js
```

## Fragmente reale
Fragmentele sunt în `server/data/fragmente.js`:
```js
{ id: 'em01', a: 'eminescu', s: 'Luceafărul', t: 'A fost *odată* ca-n *povești*, / ...' }
```
- `a` = id-ul din `junimists.js`, `s` = opera, `t` = textul, cu `*cuvintele-cheie*` între asteriscuri.
- O personalitate poate fi junimist doar cu **cel puțin 4** fragmente. Fragmentele altor autori sunt folosite ca furturi.
- Pentru ca fiecare junimist să vadă 4 fragmente diferite de ale celorlalți și runda 2 să aibă fragmente noi, numărul de junimiști dintr-o partidă este limitat de numărul de fragmente (aprox. total / 5). Mai multe fragmente = mai mulți junimiști.

Verifică datele: `npm run verifica-date`.

### Starea actuală a datelor
| Autor | Fragmente | Junimist? |
|---|---|---|
| Eminescu | 11 | da |
| Creangă | 4 | da |
| Caragiale | 4 | da |
| Alecsandri | 2 | nu (mai trebuie 2) |
| Slavici | 1 | nu (mai trebuie 3) |
| Maiorescu, Negruzzi, Carp, Rosetti, Pogor, Xenopol, Panu | 0 | nu |

Textele existente trebuie verificate într-o ediție de încredere înainte de publicare.

## Deploy
Orice găzduire Node.js (Render, Railway, Fly.io etc.): `npm install` + `npm start`. Variabile: `PORT`, `MIN_PLAYERS`.

## Lumea 3D (first-person)
Deschide `/lume.html`. Scrisoarea creează camera (gazda conduce jocul și atinge clopoțelul de pe balcon ca să avanseze). Invitația te duce la cheie, oglindă, ecuson, târg și caiet. Codul camerei are 4 cifre.
