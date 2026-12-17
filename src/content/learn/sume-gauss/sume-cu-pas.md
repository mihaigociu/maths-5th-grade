---
title: Sume cu pas
---

## Câți termeni are suma?

În 3 + 7 + 11 + … + 103, numerele cresc din 4 în 4. Spunem că **pasul** este 4. Ca să afli câți termeni sunt:

> **nr. termeni = (ultimul − primul) : pas + 1**

(103 − 3) : 4 = 25 este numărul de **salturi** de la primul la ultimul. Termenii sunt cu **unul mai mulți** decât salturile, ca stâlpii unui gard: un gard cu 25 de bucăți de plasă are 26 de stâlpi. Deci (103 − 3) : 4 + 1 = **26** termeni.

## Suma: primul + ultimul

Scrii suma de două ori, a doua oară invers, ca la Gauss:

> S = 3 + 7 + 11 + … + 99 + 103
> S = 103 + 99 + 95 + … + 7 + 3

Fiecare coloană dă 3 + 103 = 106. Sunt 26 de coloane:

> 2 · S = 26 · 106, deci S = 26 · 106 : 2 = 26 · 53 = **1378**

Pe scurt:

> **S = nr. termeni · (primul + ultimul) : 2**

## Exemple din caiet

- 1 + 3 + 5 + … + 99: (99 − 1) : 2 + 1 = 50 de termeni, S = 50 · 100 : 2 = **2500**.
- 1 + 5 + 9 + … + 101: (101 − 1) : 4 + 1 = 26 de termeni, A = 26 · 102 : 2 = 26 · 51 = **1326**.

## Diferențe de sume

**(2 + 4 + … + 100) − (1 + 3 + … + 99).** Fiecare paranteză are 50 de termeni. Desfaci parantezele și împerechezi:

> (2 − 1) + (4 − 3) + … + (100 − 99) = 1 + 1 + … + 1 = **50**

**(3 + 7 + … + 103) − (1 + 5 + … + 101).** Amândouă au câte 26 de termeni:

> S − A = 26 · 53 − 26 · 51 = 26 · (53 − 51) = 26 · 2 = **52**

Sau direct: fiecare termen din prima sumă e cu 2 mai mare decât perechea lui din a doua, deci diferența este 26 · 2 = 52.

> Înainte să calculezi, verifică dacă ultimul termen chiar se potrivește cu pasul. În 1 + 4 + 7 + … + 100, (100 − 1) : 3 = 33 se împarte exact, deci sunt 34 de termeni ✓.
