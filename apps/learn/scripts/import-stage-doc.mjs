#!/usr/bin/env node

/**
 * import-stage-doc.mjs
 * 
 * Splits Google Docs stage exports (.md) into properly structured MDX files
 * for the Cyrenza Learn app.
 * 
 * Handles multiple heading formats across all stages:
 *   - Module markers: # Module X.Y  OR  ## **Module X.Y: Title**
 *   - Section markers: ## **Section N \u2014 Title  |  ### **Section N: Title
 *                       ## **X.Y.Z Title  (three-level numbered)
 *   - Sub-sections (NOT split): ## **Section N.N Title  (two-level, no separator)
 * 
 * Usage:
 *   node scripts/import-stage-doc.mjs                          # auto-detect in ~/Downloads
 *   node scripts/import-stage-doc.mjs ~/Downloads/file.md      # specific file(s)
 *   node scripts/import-stage-doc.mjs --dry-run                # preview only
 *   node scripts/import-stage-doc.mjs --overwrite              # overwrite existing
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const CURRICULUM_FILE = path.join(ROOT, 'curriculum.json');

// --- CLI Args ---

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const OVERWRITE = args.includes('--overwrite');
let filePaths = args.filter(a => !a.startsWith('--'));

// Auto-detect stage docs in ~/Downloads
// When multiple files exist for the same stage (e.g. "Stage 2.md" and "Stage 2-2.md"),
// prefer the one with "-2" suffix (full content) over the plain version (outline).
if (filePaths.length === 0) {
  const dl = path.join(os.homedir(), 'Downloads');
  try {
    const all = fs.readdirSync(dl)
      .filter(f => /Cy.*Stage.*\.md$/i.test(f))
      .sort();

    // Group by stage number, keep largest file per stage
    const byStage = new Map();
    for (const f of all) {
      const stageMatch = f.match(/Stage\s*(\d+)/i);
      if (!stageMatch) continue;
      const stage = stageMatch[1];
      const fp = path.join(dl, f);
      const size = fs.statSync(fp).size;
      const existing = byStage.get(stage);
      if (!existing || size > existing.size) {
        byStage.set(stage, { file: fp, size });
      }
    }
    filePaths = [...byStage.values()]
      .map(v => v.file)
      .sort();
  } catch { /* ignore */ }
}

if (filePaths.length === 0) {
  console.error('No stage doc files found.');
  console.error('   Place them in ~/Downloads or pass file paths as arguments.');
  process.exit(1);
}

// --- Load Curriculum ---

const curriculum = JSON.parse(fs.readFileSync(CURRICULUM_FILE, 'utf8'));

// ===================================================================
// SECTION HEADING REGEX (must be defined before main loop)
// ===================================================================

/**
 * Regex matching top-level section headings.
 * 
 * Matches:
 *   ## **Section N \u2014 Title    (em-dash separator)
 *   ### **Section N: Title    (colon separator)
 *   ### **Section 1.2.1 \u2014 T   (multi-level with separator)
 * 
 * Does NOT match:
 *   ## **Section 1.1 Title    (two-level sub-section without separator)
 *   ## **Module 3.1: Title    (module heading, not section)
 *   ### **1.1.1 Title         (three-level numbered — handled per-module below)
 * 
 * The three-level numbered pattern (X.Y.Z) is built per-module in
 * buildModuleSectionRegex() so that only headings matching the current
 * module prefix (e.g. 3.2.Z for module 3.2) are treated as section breaks.
 */
const SECTION_HEADING_RE = new RegExp(
  '^#{2,3}\\s+\\*{0,2}(?:' +
    'Section\\s+[\\d.]+\\s*[\u2014:\u2013\\-]' +
  ')'
);

/**
 * Build a module-specific section regex.
 * 
 * Strategy: detect what heading format the module content uses.
 * - If it has "Section N —" headings that fully cover all sections → use only that
 * - If it has both "Section N" AND module-prefix headings that fill gaps → use both
 * - Otherwise → use three-level numbered pattern anchored to module (Stage 3)
 * 
 * This prevents collisions where e.g. module 2.2's sub-section "2.2.1"
 * would otherwise match the module-prefix pattern, while correctly
 * handling module 3.3 which mixes "Section N:" and "3.3.N" formats.
 */
function buildModuleSectionRegex(stage, num, content) {
  // Check if content uses "Section N —/:" format
  const hasSectionFormat = /^#{2,3}\s+\*{0,2}Section\s+\d+\s*[\u2014:\u2013\-]/m.test(content);

  if (hasSectionFormat) {
    // Collect section numbers from "Section N" headings
    const sectionNums = new Set();
    const sectionRe = /^#{2,3}\s+\*{0,2}Section\s+(\d+)\s*[\u2014:\u2013\-]/gm;
    let m;
    while ((m = sectionRe.exec(content))) {
      sectionNums.add(parseInt(m[1]));
    }

    // Check if module-prefix headings fill gaps in section numbering
    const prefixStr = stage + '.' + num + '.';
    const prefixRe = new RegExp(
      '^#{2,3}\\s+\\*{0,2}' + stage + '\\.' + num + '\\.(\\d+)\\s+', 'gm'
    );
    const gapFillers = [];
    while ((m = prefixRe.exec(content))) {
      const n = parseInt(m[1]);
      if (!sectionNums.has(n)) gapFillers.push(n);
    }

    if (gapFillers.length > 0) {
      // Mixed format (e.g. module 3.3): combine both patterns
      const modPrefix = stage + '\\.' + num + '\\.';
      return new RegExp(
        '^#{2,3}\\s+\\*{0,2}(?:' +
          'Section\\s+[\\d.]+\\s*[\u2014:\u2013\\-]' +
          '|' +
          modPrefix + '\\d+\\s+' +
        ')'
      );
    }

    // Pure "Section N" format (e.g. module 2.2) — no module-prefix matching
    return new RegExp(
      '^#{2,3}\\s+\\*{0,2}Section\\s+[\\d.]+\\s*[\u2014:\u2013\\-]'
    );
  }

  // Pure numbered format (e.g. module 3.2 if no "Section N" headings)
  const prefix = stage + '\\.' + num + '\\.';
  return new RegExp(
    '^#{2,3}\\s+\\*{0,2}' + prefix + '\\d+\\s+'
  );
}

// --- Stats ---

const stats = { written: 0, skipped: 0, errors: 0 };

console.log('\n' + '='.repeat(60));
console.log('  Cyrenza Learn -- Stage Doc Importer');
console.log('  Mode: ' + (DRY_RUN ? 'DRY RUN' : OVERWRITE ? 'OVERWRITE' : 'Normal (skip existing)'));
console.log('  Files: ' + filePaths.length);
console.log('='.repeat(60));

for (const fp of filePaths) {
  processStageDoc(fp);
}

console.log('\n' + '='.repeat(60));
console.log('  ' + stats.written + ' files written');
console.log('  ' + stats.skipped + ' files skipped (already exist)');
if (stats.errors > 0) console.log('  ' + stats.errors + ' errors');
console.log('='.repeat(60) + '\n');


// ===================================================================
// CORE PROCESSING
// ===================================================================

function processStageDoc(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const filename = path.basename(filePath);

  // Detect stage number
  const stageNum = detectStage(content, filename);
  if (!stageNum) {
    console.error('\nCannot detect stage from: ' + filename);
    stats.errors++;
    return;
  }

  // Find matching course in curriculum
  const course = curriculum.courses.find(c => c.stage === stageNum);
  if (!course) {
    console.error('\nNo course defined for stage ' + stageNum + ' in curriculum.json');
    stats.errors++;
    return;
  }

  console.log('\nStage ' + stageNum + ': ' + course.title);
  console.log('   Course ID: ' + course.id);
  console.log('   Source: ' + filename);

  // Split content into modules
  const { preamble, modules } = splitIntoModules(content);

  console.log('   Found ' + modules.length + ' modules in source doc');

  // Write course index page
  writeCourseIndex(course, preamble);

  // Process each module
  for (const mod of modules) {
    const moduleId = 'module-' + mod.stage + '-' + mod.num;
    const currMod = course.modules.find(m => m.id === moduleId);

    if (!currMod) {
      console.warn('   WARNING: ' + moduleId + ' not found in curriculum.json, skipping');
      continue;
    }

    console.log('\n   Module ' + mod.stage + '.' + mod.num + ': ' + currMod.title);

    // Build module-specific section regex
    const moduleRegex = buildModuleSectionRegex(mod.stage, mod.num, mod.content);

    // Get module intro text (content before first section)
    const intro = getModuleIntro(mod.content, moduleRegex);

    // Split module content into sections (module-aware regex)
    const sections = splitSections(mod.content, mod.stage, mod.num);

    // Write module index
    writeModuleIndex(course, currMod, intro);

    // Report section count
    const expected = currMod.sections.length;
    const found = sections.length;
    if (found !== expected) {
      console.warn('      WARNING: Found ' + found + ' sections, expected ' + expected);
    }

    // Write each section file (cap at expected count from curriculum)
    const count = Math.min(found, expected);
    for (let i = 0; i < count; i++) {
      writeSectionFile(
        course, currMod, currMod.sections[i],
        i, currMod.sections, sections[i].content
      );
    }
  }
}

function detectStage(content, filename) {
  const fnMatch = filename.match(/Stage\s*(\d+)/i);
  if (fnMatch) return parseInt(fnMatch[1]);
  const cMatch = content.match(/Stage\s+(\d+)/i);
  if (cMatch) return parseInt(cMatch[1]);
  return null;
}


// ===================================================================
// MODULE SPLITTING
// ===================================================================

function splitIntoModules(content) {
  const lines = content.split('\n');
  const moduleRe = /^#{1,2}\s+\*{0,2}Module\s+(\d+)\.(\d+)/;

  const preamble = [];
  const modules = [];
  let current = null;
  let buf = [];

  for (const line of lines) {
    const m = line.match(moduleRe);

    if (m && !line.toLowerCase().includes('summary')) {
      const stage = parseInt(m[1]);
      const num = parseInt(m[2]);

      if (current && current.stage === stage && current.num === num) {
        // Same module detected again (e.g., # Module 3.1 then ## **Module 3.1: Title)
        // Keep accumulating into the same module
        buf.push(line);
      } else {
        // Different module -- save previous and start new
        if (current) {
          current.content = buf.join('\n').trim();
          modules.push(current);
        }
        current = {
          stage,
          num,
          heading: line.trim(),
          content: ''
        };
        buf = [];
      }
    } else if (current) {
      buf.push(line);
    } else {
      preamble.push(line);
    }
  }

  // Save last module
  if (current) {
    current.content = buf.join('\n').trim();
    modules.push(current);
  }

  // Strip summary sections from module content.
  // Summary headings (e.g. "# **Module 3.2 ... Summary**") are excluded
  // from triggering new modules by the `includes('summary')` check above,
  // so they remain attached to the module's content. Strip everything
  // from such a heading to the end of the module content.
  for (const mod of modules) {
    const lines = mod.content.split('\n');
    const summaryIdx = lines.findIndex(l =>
      /^#{1,3}\s+\*{0,2}Module\s+\d+\.\d+.*Summary/i.test(l)
    );
    if (summaryIdx > 0) {
      mod.content = lines.slice(0, summaryIdx).join('\n').trim();
    }
  }

  // Dedup: when preamble outline headings create duplicate module entries,
  // keep only the LAST entry for each (stage, num) which has the real content.
  const seen = new Map();
  const deduped = [];
  for (let i = modules.length - 1; i >= 0; i--) {
    const key = modules[i].stage + '.' + modules[i].num;
    if (!seen.has(key)) {
      seen.set(key, true);
      deduped.unshift(modules[i]);
    }
  }

  return { preamble: preamble.join('\n').trim(), modules: deduped };
}


// ===================================================================
// MODULE INTRO EXTRACTION
// ===================================================================

function getModuleIntro(content, regex) {
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) {
      return lines.slice(0, i).join('\n').trim();
    }
  }
  return '';
}


// ===================================================================
// SECTION SPLITTING (unified for all stages)
// ===================================================================

function splitSections(content, stage, num) {
  const regex = buildModuleSectionRegex(stage, num, content);
  return splitContentByHeading(content, regex);
}

function splitContentByHeading(content, regex) {
  const lines = content.split('\n');
  const sections = [];
  let buf = [];
  let inSection = false;

  for (const line of lines) {
    if (regex.test(line)) {
      // Flush previous section
      if (inSection && buf.length) {
        sections.push({ content: buf.join('\n').trim() });
      }
      buf = [line];
      inSection = true;
    } else if (inSection) {
      buf.push(line);
    }
    // Lines before first section are intro, handled by getModuleIntro
  }

  if (inSection && buf.length) {
    sections.push({ content: buf.join('\n').trim() });
  }

  return sections;
}


// ===================================================================
// FILE WRITERS
// ===================================================================

function writeCourseIndex(course, preambleContent) {
  const fp = path.join(CONTENT_DIR, course.id, 'index.mdx');

  if (fs.existsSync(fp) && !OVERWRITE) {
    console.log('   SKIP ' + course.id + '/index.mdx (exists)');
    stats.skipped++;
    return;
  }

  const modulesYaml = course.modules.map(m =>
    '  - id: "' + m.id + '"\n    title: "' + esc(m.title) + '"\n    duration: "' + m.duration + '"\n    description: "' + esc(m.description) + '"'
  ).join('\n');

  // Clean preamble
  let body = preambleContent
    .replace(/^#\s+\*{0,2}[^#\n]+\*{0,2}\s*$/m, '')
    .replace(/^##\s+\*{0,2}Stage Objective\*{0,2}\s*$/m, '')
    .replace(/^\*{2}Stage Objective\*{0,2}\s*/m, '')
    .replace(/^\*{2}Core Question:\*{0,2}\s*.+$/m, '')
    .replace(/^##\s+\*{0,2}Module\s+\d+\.\d+:.+$/gm, '')
    .replace(/^\*\s+\*{0,2}Section\s+\d+:.+$/gm, '')
    .trim();

  body = cleanContent(body) || course.description;

  const mdx = '---\ntitle: "' + esc(course.title) + '"\ndescription: "' + esc(course.description) + '"\nduration: "' + course.duration + '"\nmodules:\n' + modulesYaml + '\n---\n\n' + body + '\n';

  writeFile(fp, mdx, course.id + '/index.mdx');
}

function writeModuleIndex(course, mod, introContent) {
  const fp = path.join(CONTENT_DIR, course.id, mod.id, 'index.mdx');

  if (fs.existsSync(fp) && !OVERWRITE) {
    console.log('      SKIP ' + mod.id + '/index.mdx (exists)');
    stats.skipped++;
    return;
  }

  const sectionsYaml = mod.sections.map(s =>
    '  - id: "' + s.id + '"\n    title: "' + esc(s.title) + '"\n    duration: "' + s.duration + '"'
  ).join('\n');

  // Clean intro
  let body = (introContent || '')
    .replace(/^##\s+\*{0,2}Module\s+\d+\.\d+\s*[\u2014:\u2013].+\*{0,2}\s*\n*/m, '')
    .replace(/^\*{2}Module Goal:\*{0,2}\s*/m, '')
    .replace(/^###\s+\*{0,2}In This Module,.+\*{0,2}\s*$/m, '')
    .trim();

  body = cleanContent(body) || mod.description;

  const mdx = '---\ntitle: "' + esc(mod.title) + '"\nmodule: "' + mod.module + '"\nduration: "' + mod.duration + '"\ndescription: "' + esc(mod.description) + '"\nsections:\n' + sectionsYaml + '\n---\n\n' + body + '\n';

  writeFile(fp, mdx, course.id + '/' + mod.id + '/index.mdx');
}

function writeSectionFile(course, mod, section, idx, allSections, rawContent) {
  const fp = path.join(CONTENT_DIR, course.id, mod.id, section.id + '.mdx');

  if (fs.existsSync(fp) && !OVERWRITE) {
    console.log('      SKIP ' + mod.id + '/' + section.id + '.mdx (exists)');
    stats.skipped++;
    return;
  }

  // Build prev/next navigation
  const prev = idx > 0
    ? '/campus/' + course.id + '/' + mod.id + '/' + allSections[idx - 1].id
    : '/campus/' + course.id + '/' + mod.id;

  const next = idx < allSections.length - 1
    ? '/campus/' + course.id + '/' + mod.id + '/' + allSections[idx + 1].id
    : null;

  // Clean section content
  let body = cleanSectionContent(rawContent);

  let fm = '---\ntitle: "' + esc(section.title) + '"\nsection: ' + (idx + 1) + '\nmodule: "' + mod.module + '"\nduration: "' + section.duration + '"\nprev: "' + prev + '"';

  if (next) fm += '\nnext: "' + next + '"';
  fm += '\n---';

  const mdx = fm + '\n\n' + body + '\n';

  writeFile(fp, mdx, course.id + '/' + mod.id + '/' + section.id + '.mdx');
}


// ===================================================================
// CONTENT CLEANING
// ===================================================================

function cleanContent(content) {
  if (!content) return '';
  return content
    .replace(/\\_/g, '_')
    .replace(/\\\[/g, '[')
    .replace(/\\\]/g, ']')
    .replace(/\\\*/g, '*')
    // Strip **bold** wrapping from heading lines (causes double-weight rendering in MDX)
    .replace(/^(#{1,6})\s+\*{2}(.+?)\*{2}\s*$/gm, '$1 $2')
    // Escape curly braces for MDX (they'd be interpreted as JSX expressions)
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanSectionContent(content) {
  if (!content) return '';

  let c = content
    // Remove the first line if it's a section heading (any format)
    // Uses greedy .+ and $ to consume the entire heading line
    .replace(/^#{2,3}\s+\*{0,2}Section\s+[\d.]+\s*[\u2014\u2013\-]\s*.+$/m, '')
    .replace(/^#{2,3}\s+\*{0,2}Section\s+[\d.]+:\s*.+$/m, '')
    .replace(/^#{2,3}\s+\*{0,2}\d+\.\d+\.\d+\s+.+$/m, '')
    // Remove horizontal rule separators
    .replace(/^---\s*$/gm, '')
    // Clean up excessive blank lines
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return cleanContent(c);
}

function esc(s) {
  return (s || '').replace(/"/g, '\\"');
}


// ===================================================================
// FILE SYSTEM
// ===================================================================

function writeFile(fp, content, label) {
  if (DRY_RUN) {
    console.log('      [DRY] ' + label);
    stats.written++;
    return;
  }

  const dir = path.dirname(fp);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(fp, content, 'utf8');
  console.log('      OK ' + label);
  stats.written++;
}
