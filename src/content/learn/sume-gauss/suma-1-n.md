---
title: Suma 1 + 2 + … + n
---

## Povestea

Se spune că, pe la 9 ani, Carl Friedrich Gauss a primit la școală o temă lungă: să adune toate numerele de la 1 la 100. A terminat în câteva secunde. Nu a adunat pe rând: a observat o regulă.

## Definiția

Suma primelor n numere naturale nenule se numește **sumă Gauss**:

> **S<sub>n</sub> = 1 + 2 + 3 + … + n = n · (n + 1) : 2**

## De ce merge: scrii suma de două ori

> S = 1 + 2 + 3 + … + (n − 1) + n
> S = n + (n − 1) + (n − 2) + … + 2 + 1

Aduni pe coloane: 1 + n, 2 + (n − 1), 3 + (n − 2)… Fiecare coloană dă **n + 1**. Sunt **n** coloane, deci

> 2 · S = n · (n + 1), adică S = n · (n + 1) : 2

Nu uita să **împarți la 2**: ai adunat suma de două ori.

## Exemple din caiet

- S<sub>10</sub> = 10 · 11 : 2 = **55**
- S<sub>100</sub> = 100 · 101 : 2 = **5050**
- S<sub>30</sub> = 30 · 31 : 2 = 15 · 31 = **465**
- S<sub>14</sub> = 14 · 15 : 2 = 7 · 15 = **105**
- S<sub>125</sub> = 125 · 126 : 2 = 125 · 63 = **7875**
- S<sub>2000</sub> = 2000 · 2001 : 2 = 1000 · 2001 = **2 001 000**

## Truc de calcul

Dintre n și n + 1, unul este mereu **par**. Împarte-l întâi pe acela la 2, apoi înmulțește. Numerele rămân mici: 125 · 63 este mai ușor de calculat decât 15 750 : 2.
