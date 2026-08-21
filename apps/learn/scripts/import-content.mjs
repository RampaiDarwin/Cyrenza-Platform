#!/usr/bin/env node

/**
 * Cyrenza Learn — Google Docs → MDX Converter
 * 
 * PURPOSE:
 * Takes raw Markdown files exported from Google Docs and converts them
 * into properly structured MDX files with correct frontmatter, navigation
 * links, and folder placement.
 * 
 * WORKFLOW:
 * 1. Export your Google Doc: File → Download → Markdown (.md)
 * 2. Drop the .md file into the matching raw-content folder:
 *      raw-content/<course-id>/<module-id>/<section-id>.md
 *    Example:
 *      raw-content/foundations-of-ai/module-1-1/section-3.md
 *      raw-content/ai-in-business/module-2-1/section-1.md
 * 3. Run: node scripts/import-content.mjs
 * 4. Done. MDX files appear in content/ with full frontmatter.
 * 
 * NAMING CONVENTION:
 *   <section-id>.md  →  matches the "id" in curriculum.json
 *   Examples: section-1.md, section-2.md, bonus.md, summary.md
 *   
 *   For module index pages (optional):
 *   index.md  →  becomes the module overview page
 *   
 *   For course index pages (optional):
 *   raw-content/<course-id>/index.md  →  course overview
 * 
 * FLAGS:
 *   --dry-run     Show what would be created without writing files
 *   --overwrite   Overwrite existing MDX files (default: skip existing)
 *   --course X    Only process a specific course ID
 *   --module X    Only process a specific module ID (requires --course)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'raw-content');
const CONTENT_DIR = path.join(ROOT, 'content');
const CURRICULUM_FILE = path.join(ROOT, 'curriculum.json');

// Parse CLI flags
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const OVERWRITE = args.includes('--overwrite');
const courseFilter = args.includes('--course') ? args[args.indexOf('--course') + 1] : null;
const moduleFilter = args.includes('--module') ? args[args.indexOf('--module') + 1] : null;

// Colors for terminal output
const c = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

function loadCurriculum() {
  if (!fs.existsSync(CURRICULUM_FILE)) {
    console.error(c.red('✗ curriculum.json not found at ' + CURRICULUM_FILE));
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(CURRICULUM_FILE, 'utf8'));
}

/**
 * Clean up Google Docs markdown export artifacts:
 * - Remove excessive blank lines
 * - Fix heading formatting
 * - Clean up weird escaping
 */
function cleanGoogleDocsMarkdown(raw) {
  let content = raw;
  
  // Remove BOM if present
  content = content.replace(/^\uFEFF/, '');
  
  // Remove any existing frontmatter (in case they copy-pasted from somewhere)
  content = content.replace(/^---[\s\S]*?---\n*/, '');
  
  // Fix Google Docs heading artifacts (sometimes adds extra spaces)
  content = content.replace(/^(#{1,6})\s+/gm, '$1 ');
  
  // Remove excessive blank lines (3+ → 2)
  content = content.replace(/\n{4,}/g, '\n\n\n');
  
  // Fix escaped characters Google Docs sometimes adds
  content = content.replace(/\\([*_~`])/g, '$1');
  
  // Remove trailing whitespace on lines
  content = content.replace(/[ \t]+$/gm, '');
  
  // Ensure file ends with single newline
  content = content.replace(/\n*$/, '\n');
  
  return content.trim();
}

/**
 * Build frontmatter YAML for a section file
 */
function buildSectionFrontmatter(course, module, section, sectionIndex, sections) {
  const basePath = `/campus/${course.id}/${module.id}`;
  
  // Calculate prev/next navigation
  let prev = null;
  let next = null;
  
  if (sectionIndex > 0) {
    prev = `${basePath}/${sections[sectionIndex - 1].id}`;
  }
  if (sectionIndex < sections.length - 1) {
    next = `${basePath}/${sections[sectionIndex + 1].id}`;
  }
  
  const lines = [
    '---',
    `title: "${section.title}"`,
    `section: ${JSON.stringify(section.id.startsWith('section-') ? parseInt(section.id.split('-')[1]) : section.id)}`,
    `module: "${module.module}"`,
    `duration: "${section.duration}"`,
    `prev: ${prev ? `"${prev}"` : 'null'}`,
    `next: ${next ? `"${next}"` : 'null'}`,
    '---',
  ];
  
  return lines.join('\n');
}

/**
 * Build frontmatter for a module index file
 */
function buildModuleIndexFrontmatter(course, module, moduleIndex, modules) {
  const basePath = `/campus/${course.id}`;
  
  let prev = null;
  let next = null;
  
  if (moduleIndex > 0) {
    prev = `${basePath}/${modules[moduleIndex - 1].id}`;
  }
  if (moduleIndex < modules.length - 1) {
    next = `${basePath}/${modules[moduleIndex + 1].id}`;
  }
  
  const sectionYaml = module.sections.map(s => 
    `  - id: "${s.id}"\n    title: "${s.title}"\n    duration: "${s.duration}"`
  ).join('\n');
  
  const lines = [
    '---',
    `title: "${module.title}"`,
    `module: "${module.module}"`,
    `course: "${course.title}"`,
    `description: "${module.description}"`,
    `duration: "${module.duration}"`,
    `sections:`,
    sectionYaml,
    `prev: ${prev ? `"${prev}"` : 'null'}`,
    `next: ${next ? `"${next}"` : 'null'}`,
    '---',
  ];
  
  return lines.join('\n');
}

/**
 * Build frontmatter for a course index file
 */
function buildCourseIndexFrontmatter(course) {
  const moduleYaml = course.modules.map(m =>
    `  - id: "${m.id}"\n    title: "${m.title}"\n    duration: "${m.duration}"\n    description: "${m.description}"`
  ).join('\n');
  
  const lines = [
    '---',
    `title: "${course.title}"`,
    `stage: ${course.stage}`,
    `description: "${course.description}"`,
    `duration: "${course.duration}"`,
    `modules:`,
    moduleYaml,
    '---',
  ];
  
  return lines.join('\n');
}

/**
 * Process a single raw file and write the MDX output
 */
function processFile(rawPath, outputPath, frontmatter, label) {
  if (!fs.existsSync(rawPath)) {
    return { status: 'missing', label, rawPath };
  }
  
  if (fs.existsSync(outputPath) && !OVERWRITE) {
    return { status: 'skipped', label, outputPath };
  }
  
  const rawContent = fs.readFileSync(rawPath, 'utf8');
  const cleanedContent = cleanGoogleDocsMarkdown(rawContent);
  const mdxContent = `${frontmatter}\n\n${cleanedContent}\n`;
  
  if (DRY_RUN) {
    return { status: 'would-create', label, outputPath };
  }
  
  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, mdxContent, 'utf8');
  return { status: 'created', label, outputPath };
}

// ─── Main ───────────────────────────────────────────────────────────

function main() {
  console.log('');
  console.log(c.bold('  Cyrenza Learn — Content Importer'));
  console.log(c.dim('  Google Docs → MDX Converter'));
  console.log('');
  
  if (DRY_RUN) console.log(c.yellow('  ⚡ DRY RUN — no files will be written\n'));
  if (OVERWRITE) console.log(c.yellow('  ⚠  OVERWRITE mode — existing files will be replaced\n'));
  
  const curriculum = loadCurriculum();
  
  // Ensure raw-content directory exists
  if (!fs.existsSync(RAW_DIR)) {
    fs.mkdirSync(RAW_DIR, { recursive: true });
    console.log(c.cyan(`  Created ${RAW_DIR}\n`));
  }
  
  const results = { created: 0, skipped: 0, missing: 0, wouldCreate: 0 };
  const missingFiles = [];
  
  for (const course of curriculum.courses) {
    if (courseFilter && course.id !== courseFilter) continue;
    
    console.log(c.bold(`  📚 ${course.title}`));
    console.log(c.dim(`     Stage ${course.stage} · ${course.duration} · ${course.modules.length} modules`));
    
    // Process course index
    const courseRaw = path.join(RAW_DIR, course.id, 'index.md');
    const courseOut = path.join(CONTENT_DIR, course.id, 'index.mdx');
    const courseFm = buildCourseIndexFrontmatter(course);
    const courseResult = processFile(courseRaw, courseOut, courseFm, `${course.id}/index`);
    logResult(courseResult);
    trackResult(courseResult, results, missingFiles);
    
    for (let mi = 0; mi < course.modules.length; mi++) {
      const courseModule = course.modules[mi];
      if (moduleFilter && courseModule.id !== moduleFilter) continue;
      
      console.log(c.dim(`     📖 ${courseModule.title}`));
      
      // Process module index
      const modRaw = path.join(RAW_DIR, course.id, courseModule.id, 'index.md');
      const modOut = path.join(CONTENT_DIR, course.id, courseModule.id, 'index.mdx');
      const modFm = buildModuleIndexFrontmatter(course, courseModule, mi, course.modules);
      const modResult = processFile(modRaw, modOut, modFm, `${courseModule.id}/index`);
      logResult(modResult);
      trackResult(modResult, results, missingFiles);
      
      // Process each section
      for (let si = 0; si < courseModule.sections.length; si++) {
        const section = courseModule.sections[si];
        const secRaw = path.join(RAW_DIR, course.id, courseModule.id, `${section.id}.md`);
        const secOut = path.join(CONTENT_DIR, course.id, courseModule.id, `${section.id}.mdx`);
        const secFm = buildSectionFrontmatter(course, courseModule, section, si, courseModule.sections);
        const secResult = processFile(secRaw, secOut, secFm, `${courseModule.id}/${section.id}`);
        logResult(secResult);
        trackResult(secResult, results, missingFiles);
      }
    }
    
    console.log('');
  }
  
  // Summary
  console.log(c.bold('  ─── Summary ───'));
  if (DRY_RUN) {
    console.log(c.cyan(`  Would create: ${results.wouldCreate} files`));
  } else {
    console.log(c.green(`  Created: ${results.created} files`));
  }
  console.log(c.yellow(`  Skipped (already exist): ${results.skipped} files`));
  console.log(c.red(`  Missing raw files: ${results.missing} files`));
  
  if (missingFiles.length > 0 && missingFiles.length <= 30) {
    console.log('');
    console.log(c.dim('  Missing raw files — drop these into raw-content/:'));
    for (const f of missingFiles) {
      console.log(c.dim(`    ${f}`));
    }
  }
  
  // Count total expected
  let totalExpected = 0;
  for (const course of curriculum.courses) {
    totalExpected++; // course index
    for (const courseModule of course.modules) {
      totalExpected++; // module index
      totalExpected += courseModule.sections.length; // sections
    }
  }
  console.log('');
  console.log(c.dim(`  Total files in curriculum: ${totalExpected}`));
  console.log('');
}

function logResult(result) {
  const indent = '        ';
  switch (result.status) {
    case 'created':
      console.log(`${indent}${c.green('✓')} ${result.label}`);
      break;
    case 'would-create':
      console.log(`${indent}${c.cyan('○')} ${result.label} ${c.dim('(would create)')}`);
      break;
    case 'skipped':
      console.log(`${indent}${c.yellow('–')} ${result.label} ${c.dim('(exists)')}`);
      break;
    case 'missing':
      // Don't log every missing file, it's too noisy
      break;
  }
}

function trackResult(result, results, missingFiles) {
  switch (result.status) {
    case 'created': results.created++; break;
    case 'would-create': results.wouldCreate++; break;
    case 'skipped': results.skipped++; break;
    case 'missing':
      results.missing++;
      missingFiles.push(result.rawPath.replace(RAW_DIR + '/', ''));
      break;
  }
}

main();
