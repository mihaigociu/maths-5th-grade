# Matematică în joacă · clasa a V-a

Lecții interactive de matematică pentru clasa a V-a. Este site-ul soră al
[Fizica în joacă](https://mihaigociu.github.io/physics-simulations/) și al
[Trigonometrie în joacă](https://mihaigociu.github.io/trigonometry/): același
stack (Astro 7 + Svelte 5, static) și același aspect. Deocamdată e doar în română.

Teoria și exercițiile urmează caietul de la clasă. Capitolele se adaugă pe rând:

| Capitol | Lecții | Ce face elevul |
|---|---|---|
| 1. Numere naturale | Citirea și scrierea | tabelul claselor (S Z U), numărul în cuvinte, valoarea cifrei; dictare și „unde e cifra?” |
| | Forma generală | {abc} = 100a + 10b + c cu blocuri în baza 10, răsturnatul, ab + ba = 11(a + b); exerciții |
| | Șirul numerelor și axa | ℕ / ℕ*, predecesor, succesor, consecutive; pune A(2), B(4)… pe axă; citește coordonata cu u.m. ≠ 1 |
| | Comparare, rotunjire | rotunjire pe axă (la zeci, sute, mii), compară <, =, >, ordonează |
| | Detectiv de cifre | problemele din caiet ({abcde} cu produsul cifrelor 21, {71a8b}…) cu verificare: „corect, dar există unul mai mare” |
| 2. Puteri · 3. Sume Gauss · 4. Falsa ipoteză | în curând | |

Fiecare lecție are partea interactivă, teoria (Markdown) și un test de 6 întrebări cu probleme bonus.

## Dezvoltare

Necesită Node 22 sau mai nou.

```bash
npm install
npm run dev      # http://localhost:4321/maths-5th-grade/
```

| Comandă | Ce face |
|---|---|
| `npm test` | teste unitare (Vitest): numere în cuvinte, descompunere, rotunjire, toate problemele din caiet rezolvate și comparate cu răspunsurile, testele |
| `npm run test:e2e` | teste în browser (Playwright, desktop + telefon) pe build; rulează întâi `npm run build` |
| `npm run check` | verificare de tipuri Astro, Svelte, TS |
| `npm run build` | site static în `dist/` |

## Structură

```
src/
  math/      TS pur: numbers.ts (cifre, clase, cuvinte, forma generală, rotunjire), puzzles.ts (problemele cu cifre + rezolvitor)
  labs/      câte un folder pe lecție (componenta Svelte)
  ui/        bucăți comune: Quiz, Segmented, Slider, rich.ts ({abc} → bară deasupra)
  content/   learn/<capitol>/<lecție>.md și quiz/<capitol>/<lecție>.yaml
  shared/    curriculum.ts: capitolele și lecțiile, în ordine
  pages/     /, /<capitol>/, /<capitol>/<lecție>/, /<capitol>/<lecție>/quiz/
```

**Adaugi un capitol:** completează `lessons` în `src/shared/curriculum.ts`, pune teoria și testul
în `src/content/{learn,quiz}/<capitol>/`, componenta în `src/labs/<lecție>/` și o linie în
`src/pages/[chapter]/[lesson]/index.astro`. Testele verifică singure că nu lipsește nimic.

Culorile sunt fixe pe tot site-ul: unități portocaliu, zeci verde, sute albastru, mii mov.
În texte, `{abc}` se desenează ca număr cu bară deasupra.

## Publicare

Fiecare push pe `main` rulează `.github/workflows/website.yml` (check, teste, build, GitHub Pages).
Configurare o singură dată pe GitHub: **Settings → Pages → Source: GitHub Actions**.
Adresa va fi <https://mihaigociu.github.io/maths-5th-grade/>.
