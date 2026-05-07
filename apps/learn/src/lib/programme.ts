import { getAllCourses, getAllSectionKeysForCourse, type CurriculumCourse } from './content';

export interface Programme {
  id: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  courseIds: string[];
}

export const PROGRAMMES: Programme[] = [
  {
    id: 'cy-basic-ai-enablement',
    title: 'Cy Basic AI Enablement',
    tagline: 'For professionals who put their name to the work AI helps them produce',
    description:
      'Most professionals are using AI tools without the understanding that makes them safe to use seriously. The result is work that looks confident on the surface and fails in ways that take months to surface — invented citations, plausible analyses built on absent data, conclusions the source material does not actually support.',
    longDescription:
      'This programme exists to fix that. It builds the conceptual foundation, the collaboration disciplines, the economic judgment, the personal setup, and the long-game responsibility a working professional needs to produce AI-augmented work that holds up under scrutiny — in front of a client, a partner, a regulator, or yourself. The aim is not familiarity with tools. It is the kind of practitioner who does not just use AI but leads it.',
    courseIds: [
      'foundations-of-ai',
      'working-with-ai',
      'architecture-of-intelligence',
      'your-ai-setup',
      'professional-future',
    ],
  },
];

export function getAllProgrammes(): Programme[] {
  return PROGRAMMES;
}

export function getProgrammeById(id: string): Programme | null {
  return PROGRAMMES.find((p) => p.id === id) ?? null;
}

export function getProgrammeForCourse(courseId: string): Programme | null {
  return PROGRAMMES.find((p) => p.courseIds.includes(courseId)) ?? null;
}

export interface ProgrammeStats {
  courses: number;
  modules: number;
  sections: number;
  sectionKeys: string[];
  duration: string;
}

export function getProgrammeStats(programme: Programme): ProgrammeStats {
  const allCourses = getAllCourses();
  const courses: CurriculumCourse[] = programme.courseIds
    .map((id) => allCourses.find((c) => c.id === id))
    .filter((c): c is CurriculumCourse => Boolean(c));

  const modules = courses.reduce((acc, c) => acc + c.modules.length, 0);
  const sectionKeys = courses.flatMap((c) => getAllSectionKeysForCourse(c.id));
  const totalHours = courses.reduce((acc, c) => acc + parseDurationHours(c.duration), 0);
  const duration = totalHours > 0 ? `~${Math.round(totalHours)} hours` : '';

  return {
    courses: courses.length,
    modules,
    sections: sectionKeys.length,
    sectionKeys,
    duration,
  };
}

export function getProgrammeCourses(programme: Programme): CurriculumCourse[] {
  const allCourses = getAllCourses();
  return programme.courseIds
    .map((id) => allCourses.find((c) => c.id === id))
    .filter((c): c is CurriculumCourse => Boolean(c));
}

// Parses strings like "3-4 hours", "5-7 hours" → midpoint (3.5, 6).
function parseDurationHours(d: string): number {
  const m = /(\d+)\s*-\s*(\d+)\s*hours?/i.exec(d);
  if (m) return (parseInt(m[1], 10) + parseInt(m[2], 10)) / 2;
  const single = /(\d+)\s*hours?/i.exec(d);
  if (single) return parseInt(single[1], 10);
  return 0;
}
