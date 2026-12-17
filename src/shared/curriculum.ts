/**
 * Chapters and their lessons, in teaching order. New chapters start as
 * `lessons: []` and show up on the home page as "coming soon".
 */

export interface Lesson {
  id: string;
  title: string;
  /** One line on the cards. */
  blurb: string;
  /** What to do, shown above the interactive part. */
  lead: string;
  accent: string;
  /** How hard: 1 = start here, 3 = for the brave. */
  stars: 1 | 2 | 3;
}

export interface Chapter {
  id: string;
  title: string;
  blurb: string;
  accent: string;
  lessons: Lesson[];
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'numere-naturale',
    title: 'Numere naturale',
    blurb: 'Cum scriem, citim, descompunem, comparăm și rotunjim numerele. Plus probleme de detectiv cu cifre ascunse.',
    accent: '#3d44c8',
    lessons: [
      {
        id: 'clase',
        title: 'Citirea și scrierea numerelor',
        blurb: 'Clase și ordine: unități, mii, milioane, miliarde. Fiecare cifră are o valoare după locul în care stă.',
        lead: 'Scrie un număr sau alege unul din caiet. Tabelul îl împarte în clase, iar dedesubt apare cum se citește. Atinge o cifră ca să vezi cât valorează.',
        accent: '#9c36b5',
        stars: 1,
      },
      {
        id: 'forma-generala',
        title: 'Forma generală a unui număr',
        blurb: '{abc} = 100·a + 10·b + c. Descompunerea în baza 10, cu cuburi, bare și pătrățele. Și răsturnatul.',
        lead: 'Schimbă cifrele cu săgețile. Fiecare cifră devine un grup de blocuri: sute, zeci, unități. Formula de dedesubt se completează singură.',
        accent: '#1864ab',
        stars: 1,
      },
      {
        id: 'axa',
        title: 'Șirul numerelor naturale și axa',
        blurb: 'ℕ și ℕ*, predecesor și succesor, numere consecutive. Pune puncte pe axă.',
        lead: 'Trage punctul pe axă: vezi vecinii lui, predecesorul și succesorul. Apoi încearcă exercițiile: pune punctele la locul lor sau citește coordonata.',
        accent: '#2b8a3e',
        stars: 1,
      },
      {
        id: 'comparare-rotunjire',
        title: 'Comparare, ordonare, rotunjire',
        blurb: 'Care e mai mare? Pune-le în ordine. Rotunjește la zeci, sute sau mii și vezi de ce.',
        lead: 'Mișcă numărul și alege la ce rotunjești. Numărul stă între doi „vecini rotunzi”: se duce la cel mai apropiat.',
        accent: '#d9480f',
        stars: 2,
      },
      {
        id: 'detectiv',
        title: 'Detectiv de cifre',
        blurb: 'Probleme cu cifre ascunse: cel mai mare {abcde} cu produsul cifrelor 24, toate numerele {71a8b}…',
        lead: 'Completează cifrele. Fiecare condiție se face verde când e îndeplinită. Când crezi că ai răspunsul, apasă „Verifică”. Site-ul știe toate soluțiile.',
        accent: '#c2255c',
        stars: 3,
      },
    ],
  },
  {
    id: 'adunare-scadere',
    title: 'Adunarea și scăderea',
    blurb: 'Proprietățile adunării, scăderea și proba ei, paranteze și semne, cifre ascunse și pătrate magice.',
    accent: '#2b8a3e',
    lessons: [
      {
        id: 'proprietati',
        title: 'Proprietățile adunării',
        blurb: 'Comutativitate, asociativitate, elementul neutru. Și cum le folosești ca să aduni repede: 24 + 126 = 150.',
        lead: 'Atinge două numere ca să le aduni. Le poți lua în orice ordine. Caută perechile care dau numere rotunde: așa calculezi cel mai ușor.',
        accent: '#2b8a3e',
        stars: 1,
      },
      {
        id: 'scaderea',
        title: 'Scăderea și proba ei',
        blurb: 'Descăzut − scăzător = diferență. Proba: descăzut = scăzător + diferență. Află numărul care lipsește.',
        lead: 'Bara de sus este descăzutul. Se rupe în două bucăți: scăzătorul și diferența. Mișcă glisoarele și urmărește cum se schimbă bucățile.',
        accent: '#0c8599',
        stars: 1,
      },
      {
        id: 'paranteze',
        title: 'Paranteze și semne',
        blurb: 'Întâi parantezele, apoi de la stânga la dreapta. Minusul din fața parantezei schimbă semnele.',
        lead: 'Atinge operația pe care o faci acum. Dacă nu e la rând, site-ul îți spune de ce. Apoi încearcă să desfaci parantezele.',
        accent: '#e8590c',
        stars: 2,
      },
      {
        id: 'cifre-ascunse',
        title: 'Cifre ascunse și pătrate magice',
        blurb: '{3a6b} + {48bb} = {7b68}: află a și b, coloană cu coloană. Plus un pătrat magic cu suma 21.',
        lead: 'Alege cifrele literelor. Fiecare coloană a adunării se face verde când se potrivește. Începe mereu cu coloana unităților, din dreapta.',
        accent: '#c2255c',
        stars: 3,
      },
    ],
  },
  {
    id: 'sume-gauss',
    title: 'Sume Gauss',
    blurb: '1 + 2 + 3 + … + 100 în câteva secunde, ca micul Gauss. Apoi sume care nu încep de la 1 și sume din 2 în 2, din 4 în 4.',
    accent: '#e8590c',
    lessons: [
      {
        id: 'suma-1-n',
        title: 'Suma 1 + 2 + … + n',
        blurb: 'De ce 1 + 2 + … + n = n · (n + 1) : 2? Două scări identice fac un dreptunghi.',
        lead: 'Mișcă glisorul ca să schimbi n. Apoi pune a doua scară, întoarsă, peste prima: împreună fac un dreptunghi. Suma e jumătate din el.',
        accent: '#e8590c',
        stars: 1,
      },
      {
        id: 'de-la-a-la-b',
        title: 'Sume care nu încep de la 1',
        blurb: '10 + 11 + … + 49 = S₄₉ − S₉. Iei toată scara și tai ce e în plus.',
        lead: 'Alege primul și ultimul termen. Scara completă pornește de la 1; bucata tăiată este ce scazi. Atenție: tai până la primul termen, fără el.',
        accent: '#1864ab',
        stars: 2,
      },
      {
        id: 'sume-cu-pas',
        title: 'Sume cu pas',
        blurb: '1 + 3 + 5 + … + 99, 3 + 7 + 11 + … + 103. Câți termeni sunt? (u − p) : pas + 1.',
        lead: 'Alege o sumă din caiet sau fă-ți una. Numără salturile pe axă: termenii sunt cu unu mai mulți decât salturile. Apoi împerechează primul cu ultimul.',
        accent: '#5f3dc4',
        stars: 3,
      },
    ],
  },
  {
    id: 'puteri',
    title: 'Puteri',
    blurb: 'Înmulțiri repetate scrise scurt: 2³ = 2 · 2 · 2. Reguli de calcul cu puteri.',
    accent: '#0c8599',
    lessons: [],
  },
  {
    id: 'falsa-ipoteza',
    title: 'Metoda falsei ipoteze',
    blurb: 'Găini și iepuri: presupunem ceva greșit și corectăm pas cu pas.',
    accent: '#5f3dc4',
    lessons: [],
  },
];

export const SCHOOL_URL = 'https://scoalateofil.ro';
export const PHYSICS_URL = 'https://mihaigociu.github.io/physics-simulations/';
export const TRIG_URL = 'https://mihaigociu.github.io/trigonometry/';

export function findLesson(chapterId: string, lessonId: string) {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  const index = chapter?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  if (!chapter || index < 0) throw new Error(`Unknown lesson ${chapterId}/${lessonId}`);
  return { chapter, lesson: chapter.lessons[index]!, index, next: chapter.lessons[index + 1] };
}

/** `getStaticPaths` for lesson pages. */
export function lessonPaths() {
  return CHAPTERS.flatMap((c) => c.lessons.map((l) => ({ params: { chapter: c.id, lesson: l.id } })));
}
