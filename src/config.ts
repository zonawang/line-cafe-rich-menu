import { readFile } from 'node:fs/promises';

import { configPath } from './paths.js';
import type { RichMenuConfig } from './types.js';

export async function loadRichMenuConfig(): Promise<RichMenuConfig> {
  const parsed = JSON.parse(await readFile(configPath, 'utf8')) as RichMenuConfig;
  validateRichMenuConfig(parsed);
  return parsed;
}

export function validateRichMenuConfig(config: RichMenuConfig): void {
  if (config.size.width !== 2500 || ![843, 1686].includes(config.size.height)) {
    throw new Error('Rich Menu size must be 2500x843 or 2500x1686');
  }
  if (!config.name.trim() || config.name.length > 300) throw new Error('Invalid Rich Menu name');
  if (!config.chatBarText.trim() || config.chatBarText.length > 14) {
    throw new Error('chatBarText must contain 1 to 14 characters');
  }
  if (!config.areas.length || config.areas.length > 20) throw new Error('Rich Menu must contain 1 to 20 areas');

  for (const area of config.areas) {
    const { x, y, width, height } = area.bounds;
    if (x < 0 || y < 0 || width <= 0 || height <= 0) throw new Error('Invalid Rich Menu area bounds');
    if (x + width > config.size.width || y + height > config.size.height) {
      throw new Error('Rich Menu area extends outside the image');
    }
    if (area.action.type !== 'message' || !area.action.text.trim()) {
      throw new Error('Every area must have a non-empty message action');
    }
  }
}

