import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const contentDirectory = path.join(process.cwd(), 'content');
const curriculumPath = path.join(process.cwd(), 'curriculum.json');

export interface ContentMeta {
  title: string;
  section?: number;
  module?: string;
  course?: string;
  stage?: number;
  description?: string;
  duration?: string;
  prev?: string | null;
  next?: string | null;
  sections?: Array<{
    id: string;
    title: string;
    duration: string;
  }>;
  modules?: Array<{
    id: string;
    title: string;
    duration: string;
    description?: string;
  }>;
}

export interface ContentFile {
  slug: string;
  meta: ContentMeta;
  content: string;
}

export function getContentBySlug(slugParts: string[]): ContentFile | null {
  const slugPath = slugParts.join('/');
  
  // Try different file patterns
  const possiblePaths = [
    path.join(contentDirectory, `${slugPath}.mdx`),
    path.join(contentDirectory, `${slugPath}/index.mdx`),
    path.join(contentDirectory, slugPath, 'index.mdx'),
  ];

  for (const filePath of possiblePaths) {
    // Content is fully enumerated by generateStaticParams at build time.
    // Prevent Turbopack from tracing the repository root for this bounded lookup.
    if (fs.existsSync(/* turbopackIgnore: true */ filePath)) {
      const fileContents = fs.readFileSync(/* turbopackIgnore: true */ filePath, 'utf8');
      const { data, content } = matter(fileContents);
      
      return {
        slug: slugPath,
        meta: data as ContentMeta,
        content,
      };
    }
  }

  return null;
}

export function getAllContentSlugs(): string[][] {
  const slugs: string[][] = [];
  
  function walkDirectory(dir: string, currentPath: string[] = []) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        walkDirectory(filePath, [...currentPath, file]);
      } else if (file.endsWith('.mdx')) {
        const fileName = file.replace('.mdx', '');
        if (fileName === 'index') {
          slugs.push(currentPath);
        } else {
          slugs.push([...currentPath, fileName]);
        }
      }
    }
  }
  
  if (fs.existsSync(contentDirectory)) {
    walkDirectory(contentDirectory);
  }
  
  return slugs;
}

export function getModuleSections(coursePath: string, moduleId: string): ContentFile[] {
  const modulePath = path.join(contentDirectory, coursePath, moduleId);
  const sections: ContentFile[] = [];
  
  if (!fs.existsSync(modulePath)) {
    return sections;
  }
  
  const files = fs.readdirSync(modulePath);
  
  for (const file of files) {
    if (file.endsWith('.mdx') && file !== 'index.mdx') {
      const filePath = path.join(modulePath, file);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data, content } = matter(fileContents);
      
      sections.push({
        slug: file.replace('.mdx', ''),
        meta: data as ContentMeta,
        content,
      });
    }
  }
  
  // Sort by section number if available
  sections.sort((a, b) => (a.meta.section || 0) - (b.meta.section || 0));
  
  return sections;
}

// ─── Curriculum helpers ─────────────────────────────────────────────────────

export interface CurriculumSection {
  id: string;
  title: string;
  duration: string;
}

export interface CurriculumModule {
  id: string;
  title: string;
  module: string;
  description: string;
  duration: string;
  sections: CurriculumSection[];
}

export interface CurriculumCourse {
  id: string;
  title: string;
  stage: number;
  description: string;
  duration: string;
  modules: CurriculumModule[];
}

export interface Curriculum {
  courses: CurriculumCourse[];
}

let _curriculum: Curriculum | null = null;

function loadCurriculum(): Curriculum {
  if (_curriculum) return _curriculum;
  const raw = fs.readFileSync(curriculumPath, 'utf8');
  _curriculum = JSON.parse(raw) as Curriculum;
  return _curriculum;
}

export function getAllCourses(): CurriculumCourse[] {
  return loadCurriculum().courses;
}

export function getCourseById(courseId: string): CurriculumCourse | null {
  return loadCurriculum().courses.find(c => c.id === courseId) || null;
}

export function getAllCourseIds(): string[] {
  return loadCurriculum().courses.map(c => c.id);
}

// ─── Heading extraction (for in-section TOC) ─────────────────────────────────

export interface ExtractedHeading {
  id: string;
  text: string;
  level: number;
}

// Slugify mirroring github-slugger / rehype-slug behaviour for plain ASCII headings.
function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // strip punctuation
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractHeadings(markdown: string): ExtractedHeading[] {
  const lines = markdown.split('\n');
  const out: ExtractedHeading[] = [];
  const seen = new Map<string, number>();
  let inCodeBlock = false;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    const m = /^(#{2,4})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const level = m[1].length;
    if (level < 3 || level > 4) continue; // only show H3 + H4 in the TOC
    const text = m[2].replace(/\*+/g, '').trim();
    const base = slugify(text);
    if (!base) continue;
    // Ensure unique IDs (rehype-slug appends -1, -2, etc.)
    const count = seen.get(base) ?? 0;
    const id = count === 0 ? base : `${base}-${count}`;
    seen.set(base, count + 1);
    out.push({ id, text, level });
  }
  return out;
}

// ─── Course navigation helpers ─────────────────────────────────────────────

export function getAdjacentCourses(courseId: string): { prev: CurriculumCourse | null; next: CurriculumCourse | null } {
  const courses = loadCurriculum().courses.slice().sort((a, b) => a.stage - b.stage);
  const idx = courses.findIndex((c) => c.id === courseId);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: idx > 0 ? courses[idx - 1] : null,
    next: idx < courses.length - 1 ? courses[idx + 1] : null,
  };
}

export function getAllSectionKeysForCourse(courseId: string): string[] {
  const course = getCourseById(courseId);
  if (!course) return [];
  const keys: string[] = [];
  for (const m of course.modules) {
    for (const s of m.sections) {
      keys.push(`${courseId}/${m.id}/${s.id}`);
    }
  }
  return keys;
}

export function hasSummary(courseId: string): boolean {
  const filePath = path.join(contentDirectory, courseId, 'summary.mdx');
  return fs.existsSync(filePath);
}
