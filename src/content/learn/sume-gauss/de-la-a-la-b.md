---
title: Sume care nu încep de la 1
---

## Ideea: toată scara minus bucata în plus

Pentru 10 + 11 + 12 + … + 49 adaugi în față numerele care lipsesc, 1 + 2 + … + 9, ca să ai o sumă Gauss. Apoi le scazi la loc:

> 10 + 11 + … + 49 = (1 + 2 + … + 49) − (1 + 2 + … + 9)
> = S<sub>49</sub> − S<sub>9</sub>
> = 49 · 50 : 2 − 9 · 10 : 2
> = 49 · 25 − 45
> = 1225 − 45 = **1180**

## Capcana

Scazi suma **până la numărul de dinaintea primului termen**. La 10 + … + 49 scazi S<sub>9</sub>, **nu** S<sub>10</sub>: 10 face parte din sumă și trebuie să rămână.

> a + (a + 1) + … + b = S<sub>b</sub> − S<sub>a−1</sub>

## Exemple din caiet

- 2 + 3 + … + 29 = S<sub>29</sub> − 1 = 29 · 15 − 1 = 435 − 1 = **434**
- 8 + 9 + … + 39 = S<sub>39</sub> − S<sub>7</sub> = 39 · 20 − 7 · 4 = 780 − 28 = **752**
- 7 + 8 + … + 69 = S<sub>69</sub> − S<sub>6</sub> = 69 · 35 − 21 = 2415 − 21 = **2394**
- 101 + 102 + … + 199 = S<sub>199</sub> − S<sub>100</sub> = 199 · 100 − 50 · 101 = 19 900 − 5050 = **14 850**

La 7 + … + 69, în caiet scrie „− 28”, dar S<sub>6</sub> = 6 · 7 : 2 = 21. Rezultatul 2394 din caiet este corect, deci a fost doar o scăpare la scris.

## A doua metodă: primul + ultimul

Împerechezi primul termen cu ultimul, al doilea cu penultimul… Fiecare pereche dă aceeași sumă. Pentru 10 + … + 49 sunt 49 − 10 + 1 = 40 de termeni:

> S = (10 + 49) · 40 : 2 = 59 · 20 = **1180**

Folosește o metodă ca să calculezi și pe cealaltă ca să verifici.
