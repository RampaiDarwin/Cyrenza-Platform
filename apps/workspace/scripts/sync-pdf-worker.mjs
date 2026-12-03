import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The worker must match react-pdf's own pdfjs-dist dependency exactly.
const workspaceRequire = createRequire(import.meta.url);
const reactPdfRequire = createRequire(workspaceRequire.resolve('react-pdf'));
const bundledWorker = reactPdfRequire.resolve('pdfjs-dist/build/pdf.worker.min.mjs');
const destination = join(dirname(dirname(fileURLToPath(import.meta.url))), 'public/pdf.worker.min.mjs');
const source = readFileSync(bundledWorker);
let installed = null;
try { installed = readFileSync(destination); } catch { /* first setup */ }
if (!installed?.equals(source)) {
  writeFileSync(destination, source);
  process.stdout.write('Synchronized PDF preview worker with react-pdf.\n');
}
