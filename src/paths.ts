import { fileURLToPath } from 'node:url';
import path from 'node:path';

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));

export const projectDirectory = path.resolve(sourceDirectory, '..');
export const configPath = path.join(projectDirectory, 'config', 'rich-menu.json');
export const svgPath = path.join(projectDirectory, 'assets', 'rich-menu.svg');
export const pngPath = path.join(projectDirectory, 'assets', 'rich-menu.png');
export const statePath = path.join(projectDirectory, '.rich-menu-state.json');

