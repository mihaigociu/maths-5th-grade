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
    id: 'puteri',
    title: 'Puteri',
    blurb: 'Înmulțiri repetate scrise scurt: 2³ = 2 · 2 · 2. Reguli de calcul cu puteri.',
    accent: '#0c8599',
    lessons: [],
  },
  {
    id: 'sume-gauss',
    title: 'Sume Gauss',
    blurb: '1 + 2 + 3 + … + 100 în câteva secunde, ca micul Gauss.',
    accent: '#e8590c',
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
