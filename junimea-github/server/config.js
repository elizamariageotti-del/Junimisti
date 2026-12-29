// Configurația jocului. Toate valorile de mai jos pot fi schimbate aici.
module.exports = {
  MAX: 25,                                          // jucători maximi într-o cameră
  MIN: parseInt(process.env.MIN_PLAYERS || '2', 10), // jucători conectați minimi pentru start
  PORT: process.env.PORT || 3000,
  NR_RUNDE: 2,                                      // fiecare junimist prezintă o dată pe rundă
  NJ_MAX: 8,                                        // număr maxim de junimiști într-o partidă
  K_OPT: 4,                                         // fragmente oferite fiecărui junimist la alegere
  MIN_FRAG: 4,                                      // fragmente reale necesare ca o personalitate să poată fi junimist
  T_ALEGERE: 45, T_VOT: 40, T_VERDICT: 20,          // secunde
};
