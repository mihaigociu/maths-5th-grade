---
title: Detectiv de cifre
---

## Ce cerem, de fapt

La problemele cu cifre necunoscute, condițiile spun **ce numere sunt bune**. Cerința spune **pe care îl vrem**: cel mai mic, cel mai mare sau pe toate. Sunt două întrebări separate, așa că lucrăm în doi pași:

1. Ce cifre pot fi folosite? (din condiții)
2. Cum le așez ca să obțin numărul cerut?

## Trei reguli care rezolvă aproape tot

**Prima cifră nu este 0.** <span class="ov">abcde</span> are cinci cifre, deci a ≠ 0.

**Produsul cifrelor.** Dacă produsul nu e 0, nicio cifră nu e 0. Cifra 1 nu schimbă produsul, deci o folosești ca să „umpli” locurile. De exemplu, la produsul 21 = 3 · 7, cifrele sunt 7, 3, 1, 1, 1.

**Cel mai mare / cel mai mic.** Locul din stânga contează cel mai mult (vezi lecția de comparare):

- pentru **cel mai mare**, pui cifrele cele mai mari **în față**: 73111;
- pentru **cel mai mic**, pui cifrele mici în față și pe cele mari **la coadă**: 11137.

## Exemple din caiet

**Produsul cifrelor 24, cinci cifre.** 24 = 8 · 3 = 6 · 4 = 2 · 3 · 4 = … Cel mai mare începe cu cea mai mare cifră posibilă, 8: **83111**. Cel mai mic are trei de 1 în față, iar la coadă 3 · 8 sau 4 · 6. Alegem 38, pentru că 38 < 46: **11138**.

**<span class="ov">71a8b</span> par, cu b = 3 · a.** Ultima cifră, b, e pară. Încercăm pe rând: a = 0 → b = 0 ✓; a = 1 → b = 3 (impar) ✗; a = 2 → b = 6 ✓; a = 3 → b = 9 ✗; a ≥ 4 → b ≥ 12, nu e cifră. Soluții: **71080** și **71286**.

**Răsturnatul lui <span class="ov">a23</span> este <span class="ov">3b5</span>.** Răsturnatul este <span class="ov">32a</span>. Comparăm cifră cu cifră <span class="ov">32a</span> cu <span class="ov">3b5</span>: b = 2 și a = 5.

**<span class="ov">a2017b</span>, cu a și b pare consecutive.** a ≠ 0, deci a poate fi 2, 4, 6 (cu 8, b ar fi 10). Soluții: **220174, 420176, 620178**.

## Capcana condițiilor uitate

*Cel mai mic număr impar <span class="ov">abcde</span> cu suma cifrelor 20.* Dacă cifrele pot să se repete, răspunsul e **10199**. Dacă problema cere **cifre diferite**, 10199 nu mai merge (are doi de 1 și doi de 9), iar răspunsul devine **10289**. Citește enunțul de două ori: un cuvânt schimbă tot!

> Pentru „toate numerele”, lucrează **sistematic**: ia pe rând fiecare valoare posibilă a unei litere, în ordine, și vezi ce iese. Așa ești sigur că n-ai sărit nimic.
