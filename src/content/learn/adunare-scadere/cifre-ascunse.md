---
title: Cifre ascunse și pătrate magice
---

## Adunări cu litere: lucrează pe coloane

Problemă din caiet: <span class="ov">3a6b</span> + <span class="ov">48bb</span> = <span class="ov">7b68</span>. Aflați a și b.

Adunarea în coloană merge de la dreapta la stânga, așa că și noi începem cu **coloana unităților**:

1. **Unitățile:** b + b se termină în 8. Deci b + b = 8 (b = 4) sau b + b = 18 (b = 9).
2. **Zecile:** 6 + b + ce ții trebuie să se termine în 6.
   - cu b = 4: 6 + 4 + 0 = 10, se termină în 0 ✗;
   - cu b = 9: 6 + 9 + 1 = 16 ✓ (scrii 6, ții 1).
3. **Sutele:** a + 8 + 1 trebuie să se termine în b = 9, deci a + 9 = 9 și **a = 0**.
4. **Miile:** 3 + 4 = 7 ✓

Verificare: 3069 + 4899 = 7968 ✓. Deci **a = 0, b = 9**.

## Aceeași problemă, cu forma generală

În caiet, problema e rezolvată și cu descompunerea în baza 10:

> 3000 + 100a + 60 + b + 4000 + 800 + 10b + b = 7000 + 100b + 60 + 8

Strângi literele de o parte și numerele de cealaltă și ajungi la **792 = 88b − 100a**. Dacă a = 0: 88b = 792, deci b = 9 ✓. Dacă a = 1: 88b = 892, care nu se împarte exact la 88 ✗. Pentru a mai mare, 88b ar trebui să fie cel puțin 992, mai mult decât 88 · 9 = 792 ✗.

Ambele metode dau același rezultat. Metoda pe coloane e de obicei mai rapidă.

## La scădere: împrumutul

La <span class="ov">8a2</span> − <span class="ov">3b</span> = <span class="ov">7b5</span>: 2 − b nu se poate, deci **împrumuți** o zece: 12 − b = 5, b = 7. Pe coloana zecilor ai acum a − 1.

## Pătratul magic

Într-un pătrat magic, suma pe fiecare **linie**, **coloană** și **diagonală** este aceeași. În caiet suma este 21:

| a | 3 | 8 |
|:-:|:-:|:-:|
| 5 | b | c |
| d | 11 | e |

Cheia: cauți o linie cu **un singur gol**.

- Linia 1: a + 3 + 8 = 21, deci a = 21 − 11 = **10**.
- Coloana 2: 3 + b + 11 = 21, deci b = 21 − 14 = **7**.
- Coloana 1: 10 + 5 + d = 21, deci d = 21 − 15 = **6**.
- Linia 3: 6 + 11 + e = 21, deci e = 21 − 17 = **4**.
- Linia 2: 5 + 7 + c = 21, deci c = 21 − 12 = **9**.

Verifică și diagonalele: 10 + 7 + 4 = 21 ✓ și 8 + 7 + 6 = 21 ✓.

> Fiecare număr găsit deschide o linie nouă cu un singur gol. Așa se rezolvă pătratul pas cu pas, fără să ghicești.
