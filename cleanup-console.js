#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs';
import { glob } from 'glob';

const files = glob.sync('src/**/*.{ts,tsx}');

files.forEach(file => {
  let content = readFileSync(file, 'utf8');
  
  // Remove console.log statements but keep console.error for debugging
  content = content.replace(/console\.(log|info|debug|warn)\([^)]*\);?/g, '');
  
  // Clean up empty lines left behind
  content = content.replace(/^\s*$/gm, '').replace(/\n\n\n+/g, '\n\n');
  
  writeFileSync(file, content);
  console.log(`Cleaned: ${file}`);
});

console.log('Console cleanup complete!');
