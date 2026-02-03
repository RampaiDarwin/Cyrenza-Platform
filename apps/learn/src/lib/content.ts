import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const contentDirectory = path.join(process.cwd(), 'content');

export interface ContentMeta {
  title: string;
  section?: number;
  module?: string;
  course?: string;
  description?: string;
  duration?: string;
  prev?: string | null;
  next?: string | null;
  sections?: Array<{
    id: string;
    title: string;
    duration: string;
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
    if (fs.existsSync(filePath)) {
      const fileContents = fs.readFileSync(filePath, 'utf8');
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
