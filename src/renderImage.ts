import { readFile, stat, writeFile } from 'node:fs/promises';

import { Resvg } from '@resvg/resvg-js';

import { pngPath, svgPath } from './paths.js';

const MAX_IMAGE_BYTES = 1024 * 1024;

const svg = await readFile(svgPath);
const renderer = new Resvg(svg, {
  fitTo: { mode: 'width', value: 2500 },
  font: { loadSystemFonts: true }
});
await writeFile(pngPath, renderer.render().asPng());

const output = await stat(pngPath);
if (output.size > MAX_IMAGE_BYTES) {
  throw new Error(`Generated image is ${output.size} bytes and exceeds LINE's 1 MB limit`);
}

console.log(`Generated ${pngPath} (${output.size} bytes)`);
