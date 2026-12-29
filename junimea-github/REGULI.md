# Regulile jocului: JUNIMEA – Procesul Cuvintelor

## Idee
Într-o lume în care cuvintele pot fi furate, numai adevărul te poate salva. Junimiștii prezintă fragmente literare, iar cetățenii decid dacă fragmentul e al lor sau furat.

## Cine joacă
- **Prezentatorul** (gazda) deschide `/tabla.html` pe un ecran mare. Nu joacă, controlează ritmul.
- **Jucătorii** (2–25) intră de pe telefon, la `/`, cu codul camerei din 4 litere.

## Roluri (secrete)
- **Junimiști**: primesc identitatea unei personalități reale (ex. Eminescu, Creangă, Caragiale). Numărul crește cu numărul de jucători (maxim 8; 24+ jucători = 8 junimiști). Cel puțin un jucător rămâne cetățean.
- **Cetățeni**: primesc un nume, o ocupație și un nivel de educație (țăran, meșteșugar, boier etc.).

Pe tablă, junimiștii apar cu numele personalității lângă numele jucătorului, deci toți știu cine sunt junimiștii. Secretul este altul: **nimeni nu știe dacă fragmentul prezentat este al lui sau furat**.

## Desfășurarea (2 runde)
1. **Alegerea (45 s)**. Fiecare junimist primește în secret **4 fragmente reale**, **diferite de ale tuturor celorlalți junimiști**. Unul este din opera lui, celelalte sunt ale altor autori. Alege unul.
   - Alege fragmentul propriu → spune **adevărul**.
   - Alege fragmentul altui autor → **minte** (a furat).
   - Dacă nu alege la timp, se alege automat un fragment.
2. **Prezentarea (40 s)**. Pe rând, un junimist urcă pe scenă. **Ceilalți junimiști se retrag într-o parte**, doar prezentatorul rămâne în mijloc. El citește fragmentul cu voce tare, cât mai convingător.
3. **Votul**. Fiecare cetățean votează în secret:
   - **DA** = a publicat propria operă
   - **NU** = a furat opera altui autor

   Votul se încheie când au votat toți cetățenii sau expiră timpul.
4. **Scoreboard live**. Pe tablă se vede în timp real câte **DA** și câte **NU** a primit fiecare junimist (cumulat pe cele două runde). Cine a votat ce rămâne secret.
5. **Verdictul (20 s)**.
   - **NU > DA** → junimistul este **trimis la închisoare** și nu mai prezintă.
   - **DA ≥ NU** (inclusiv egalitate) → rămâne liber.
   - Se dezvăluie autorul real al fragmentului și sursa (opera).
6. După ce toți junimiștii activi au prezentat, începe runda următoare, cu fragmente noi. Un fragment folosit nu mai apare.

## Cum citești textul (accesul la carte)
Mecanica reprezintă accesul la educație în secolul al XIX-lea, nu inteligența.
- **Populația înstărită**: cuvintele-cheie sunt subliniate.
- **Oameni de rând**: text normal.
- **Populația săracă**: cuvintele-cheie sunt neclare (blurate).

Cetățenii nu văd titlul operei în timpul votului (altfel ar deduce autorul). Îl vede doar prezentatorul-junimist; la verdict îl vede toată lumea.

## Puncte și câștigători
- Cetățeanul care votează **corect** primește **1 punct** (DA la adevăr, NU la minciună).
- **Câștigă** junimiștii care rămân **liberi** după ultima rundă și cetățeanul cu cele mai multe puncte (clasamentul final afișează primii 10).

## Setări (server/config.js)
| Setare | Valoare | Rol |
|---|---|---|
| `MAX` | 25 | jucători maximi |
| `MIN` | 2 (`MIN_PLAYERS`) | jucători conectați minimi |
| `K_OPT` | 4 | fragmente oferite fiecărui junimist |
| `MIN_FRAG` | 4 | fragmente necesare ca o personalitate să poată fi junimist |
| `T_ALEGERE` / `T_VOT` / `T_VERDICT` | 45 / 40 / 20 s | durate |
