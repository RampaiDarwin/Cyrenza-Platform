import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Deterministic Office toolbar sizes from the existing brand SVG, not new art.
const source = fileURLToPath(new URL('../public/cyrenza-logo.svg', import.meta.url));
const directory = new URL('../public/office/', import.meta.url);
await mkdir(directory, { recursive: true });
for (const size of [16, 32, 64, 80]) {
  const padding = size === 16 ? 1 : 3;
  await sharp(source).resize(size - 2 * padding, size - 2 * padding).flatten({ background: '#ffffff' })
    .extend({ top: padding, bottom: padding, left: padding, right: padding, background: '#ffffff' })
    .png().toFile(fileURLToPath(new URL(`icon-${size}.png`, directory)));
}
